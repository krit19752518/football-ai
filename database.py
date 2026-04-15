from sqlmodel import Field, Session, SQLModel, create_engine, select, Index
from datetime import datetime, timedelta
from typing import Optional

sqlite_file_name = "football_hunter.db"
sqlite_url = f"sqlite:///{sqlite_file_name}"

engine = create_engine(sqlite_url, echo=False)

class Match(SQLModel, table=True):
    id: str = Field(primary_key=True)
    home_name: str
    away_name: str
    start_time: datetime
    league_name: str
    status: str # 'live', 'finished', 'pending'

class OddsLog(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    match_id: str = Field(foreign_key="match.id", index=True)
    li: str  # Handicap Line
    od_h: float
    od_a: float
    created_at: datetime = Field(default_factory=datetime.utcnow, index=True)

    # Composite Index สำหรับเร่งความเร็วในการ Query ย้อนหลัง 15 นาที
    __table_args__ = (
        Index("idx_match_created", "match_id", "created_at"),
    )

def create_db_and_tables():
    SQLModel.metadata.create_all(engine)