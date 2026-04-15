import httpx
import time
import logging
import json
from datetime import datetime, timezone
from sqlmodel import Session, select, desc
from database import engine, Match, OddsLog, create_db_and_tables

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger("Worker-Diagnostic")

# --- [CONFIG] ---
BASE_URL = "https://a.8uz3.com/v1"
AUTH_TOKEN = "tt_wpbiTYrmec8KpWlPXXdJBTMI9vKGL4x8.f48c42fe223424fc6cc426fc4b550a2b"

HEADERS = {
    "Host": "a.8uz3.com",
    "Accept": "application/json, text/plain, */*",
    "Authorization": AUTH_TOKEN,
    "Content-Type": "application/json",
    "Origin": "https://www.bet5688.com",
    "Referer": "https://www.bet5688.com/",
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Safari/537.36"
}

def fetch_and_process():
    with Session(engine) as session:
        try:
            print(f"\n{'='*70}")
            print(f"📡 [STEP 1] Fetching getList... Time: {datetime.now().strftime('%H:%M:%S')}")
            
            payload = {
                "languageType": "THA", "current": 1, "size": 200,
                "oddsType": 1, "orderBy": 1, "sportId": 1,
                "type": 1, "isLive": True, "t": int(time.time() * 1000)
            }

            with httpx.Client(headers=HEADERS, timeout=15.0) as client:
                response = client.post(f"{BASE_URL}/match/getList", json=payload)
                res_data = response.json()
                records = res_data.get("data", {}).get("records", [])
                
                print(f"✅ [STEP 2] API Response received. Records found in JSON: {len(records)}")

                if not records:
                    print(f"⚠️ [DEBUG] No records! Full Data: {res_data}")
                    return

                matches_saved = 0
                odds_saved = 0

                for idx, item in enumerate(records):
                    # --- DEBUG: พ่นสถานะคู่บอลทุกลูก ---
                    match_id = str(item.get("id"))
                    ss_status = item.get("ss")
                    home = item.get("ts", [{}])[0].get("na", "N/A")
                    away = item.get("ts", [{}, {}])[1].get("na", "N/A")
                    match_name = f"{home} vs {away}"

                    print(f"🔍 [STEP 3.{idx+1}] Checking: {match_name} | ID: {match_id} | Status(ss): {ss_status}")

                    # บันทึก Match (Upsert)
                    match_db = session.get(Match, match_id)
                    if not match_db:
                        match_db = Match(
                            id=match_id, home_name=home, away_name=away,
                            league_name=item.get("lg", {}).get("na", "Unknown"),
                            start_time=datetime.fromtimestamp(item.get("bt", 0)/1000, tz=timezone.utc),
                            status="live"
                        )
                        session.add(match_db)
                        matches_saved += 1
                        print(f"      💾 [DB] Match: NEW INSERT")
                    else:
                        match_db.status = "live"
                        session.add(match_db)
                        print(f"      💾 [DB] Match: UPDATE STATUS")

                    # ดึงราคาแฮนดิแคป (mty: 1000)
                    mg = item.get("mg", [])
                    hdp_market = next((m for m in mg if m.get("mty") == 1000), None)
                    
                    if hdp_market and hdp_market.get("mks"):
                        mks = hdp_market["mks"][0]
                        line = mks.get("li")
                        try:
                            odds_h = next(float(o["od"]) for o in mks["op"] if o["ty"] == 1)
                            odds_a = next(float(o["od"]) for o in mks["op"] if o["ty"] == 2)
                            
                            print(f"      🎯 [DATA] Odds: {line} | H:{odds_h} A:{odds_a}")

                            # บังคับบันทึก OddsLog ทุกรอบในรอบนี้เพื่อเทส DB
                            new_log = OddsLog(
                                match_id=match_id, li=line, od_h=odds_h, od_a=odds_a,
                                created_at=datetime.now(timezone.utc)
                            )
                            session.add(new_log)
                            odds_saved += 1
                        except Exception as e:
                            print(f"      ⚠️ [ERR] Odds extraction failed: {e}")
                    else:
                        # ถ้าไม่มี mty 1000 ให้พ่นตลาดที่มีออกมาดู
                        available_mty = [m.get("mty") for m in mg]
                        print(f"      ⚠️ [WARN] No mty 1000. Found Markets: {available_mty}")

                # [STEP 4] Commit
                if matches_saved > 0 or odds_saved > 0:
                    session.commit()
                    print(f"\n🚀 [STEP 4] SUCCESS! Committed {matches_saved} Matches and {odds_saved} Odds to DB.")
                else:
                    print(f"\n😴 [STEP 4] Cycle finished. Nothing new to save.")
                print(f"{'='*70}")

        except Exception as e:
            print(f"❌ [CRITICAL ERROR] {e}")
            session.rollback()

if __name__ == "__main__":
    create_db_and_tables()
    while True:
        fetch_and_process()
        time.sleep(20)