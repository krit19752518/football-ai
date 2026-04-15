"use client";
import React, { useState, useEffect } from 'react';
import { ChevronDown, ChevronUp, Star, Activity, Calendar, ListFilter, PlusCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// --- เปลี่ยน Mock Data ให้มีค่าคงที่ (Static) เพื่อป้องกัน Hydration Error ---
const STATIC_LEAGUES = [
  "พรีเมียร์ลีก อังกฤษ", "ลาลีกา สเปน", "กัลโช่ เซเรีย อา", "บุนเดสลีกา", "ลีกเอิง", 
  "ไทยลีก", "เจลีก", "แชมเปียนส์ลีก", "เอเรดิวิซี", "เมเจอร์ลีก"
];

const GENERATE_STATIC_MOCK = (count: number) => {
  return Array.from({ length: count }).map((_, i) => ({
    id: `L-${i}`,
    league: `${STATIC_LEAGUES[i % STATIC_LEAGUES.length]} ${Math.floor(i / 10) + 1}`,
    matches: [
      {
        id: `m-${i}-1`,
        time: "82'",
        status: i % 2 === 0 ? "สด" : "วันนี้",
        home: "ทีมเจ้าบ้าน A",
        away: "ทีมเยือน B",
        score: [2, 1],
        ft: { hdp: "-0.5/1", hOdds: 0.98, aOdds: 0.82, ou: "3.5", oOdds: 0.95, uOdds: 0.85, draw: 3.45, hWin: 1.55, aWin: 6.20 },
        fh: { hdp: "0.0", hOdds: 0.82, aOdds: 1.05, ou: "1.5", oOdds: 0.90, uOdds: 0.90, draw: 2.10, hWin: 2.05, aWin: 5.40 }
      },
      {
        id: `m-${i}-2`,
        time: "15'",
        status: i % 2 === 0 ? "สด" : "วันนี้",
        home: "ทีมเจ้าบ้าน C",
        away: "ทีมเยือน D",
        score: [0, 0],
        ft: { hdp: "-1.5", hOdds: 1.02, aOdds: 0.84, ou: "2.5", oOdds: 0.88, uOdds: 1.02, draw: 8.50, hWin: 1.25, aWin: 12.0 },
        fh: { hdp: "-0.5", hOdds: 0.90, aOdds: 0.98, ou: "1.0", oOdds: 0.95, uOdds: 0.95, draw: 2.80, hWin: 1.80, aWin: 7.50 }
      }
    ]
  }));
};

const ALL_DATA = GENERATE_STATIC_MOCK(30);

export default function ProfessionalDashboard() {
  const [activeTab, setActiveTab] = useState('live');
  const [visibleCount, setVisibleCount] = useState(10);
  const [allOpen, setAllOpen] = useState(true);
  const [mounted, setMounted] = useState(false);

  // แก้ปัญหา Hydration: รอให้ Client Mount ก่อนค่อยแสดงผลส่วนที่มีการสุ่มหรือเปลี่ยนสถานะ
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return <div className="min-h-screen bg-[#0F172A]" />;

  const loadMore = () => setVisibleCount(prev => prev + 10);

  return (
    <div className="min-h-screen bg-[#0F172A] text-slate-100 p-1 md:p-4 font-sans selection:bg-green-500/30">
      <div className="max-w-[1280px] mx-auto space-y-3">
        
        {/* 1. Lobby Tabs & Global Control */}
        <div className="bg-[#1E293B] rounded-xl border border-slate-700 shadow-2xl overflow-hidden">
          <div className="flex flex-col md:flex-row justify-between items-center p-4 gap-4">
            <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-700">
              <TabBtn active={activeTab === 'live'} onClick={() => setActiveTab('live')} icon={<Activity size={16}/>} label="เดิมพันสด" count={18} />
              <TabBtn active={activeTab === 'today'} onClick={() => setActiveTab('today')} icon={<Calendar size={16}/>} label="วันนี้" count={124} />
            </div>
            
            <button 
              onClick={() => setAllOpen(!allOpen)}
              className="text-[12px] font-bold bg-slate-800 px-5 py-2.5 rounded-lg border border-slate-700 hover:bg-slate-700 flex items-center gap-2 transition-all"
            >
              <ListFilter size={16} /> {allOpen ? "ซ่อนทุกลีก" : "แสดงทุกลีก"}
            </button>
          </div>
        </div>

        {/* 2. List Content */}
        <div className="space-y-2">
          {ALL_DATA.slice(0, visibleCount).map((league) => (
            <LeagueGroup key={league.id} league={league} forceOpen={allOpen} />
          ))}
        </div>

        {/* 3. Pagination */}
        {visibleCount < ALL_DATA.length && (
          <div className="py-10 flex justify-center">
            <button 
              onClick={loadMore}
              className="flex items-center gap-2 bg-green-600 hover:bg-green-500 text-white px-12 py-4 rounded-full font-black text-base shadow-xl transition-all active:scale-95"
            >
              <PlusCircle size={24} /> โหลดข้อมูลเพิ่มอีก 10 ลีก
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function LeagueGroup({ league, forceOpen }: any) {
  const [isOpen, setIsOpen] = useState(true);
  
  useEffect(() => { setIsOpen(forceOpen); }, [forceOpen]);

  return (
    <div className="rounded-xl border border-slate-700/50 overflow-hidden bg-[#1E293B] shadow-lg mb-2">
      <button onClick={() => setIsOpen(!isOpen)} className="w-full flex items-center justify-between p-3 bg-[#2D3748] hover:bg-[#364152] transition-colors">
        <div className="flex items-center gap-3">
          <Star size={18} className="text-yellow-500 fill-yellow-500" />
          <h2 className="text-[13px] md:text-[14px] font-black text-white uppercase italic tracking-tighter">{league.league}</h2>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-[11px] bg-slate-900/80 px-3 py-1 rounded text-slate-400 font-bold">{league.matches.length} คู่แข่งขัน</span>
          {isOpen ? <ChevronUp size={20} className="text-slate-400" /> : <ChevronDown size={20} className="text-slate-400" />}
        </div>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden bg-[#1a2234]">
            {/* Table Header - ตัวหนังสือใหญ่ขึ้น */}
            <div className="grid grid-cols-12 bg-slate-900/90 py-2.5 px-4 text-[12px] font-black text-slate-400 border-b border-slate-800 text-center uppercase tracking-wider">
              <div className="col-span-4 text-left pl-6">เวลา / ทีมแข่งขัน</div>
              <div className="col-span-3 grid grid-cols-2"><div>แฮนดิแคป</div><div>สูง / ต่ำ</div></div>
              <div className="col-span-2">1x2 (ชนะ/เสมอ)</div>
              <div className="col-span-3 bg-slate-800/40">ครึ่งแรก</div>
            </div>
            {league.matches.map((game: any) => <MatchRow key={game.id} game={game} />)}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MatchRow({ game }: { game: any }) {
  return (
    <div className="grid grid-cols-12 border-b border-slate-700/30 hover:bg-slate-800/40 transition-all items-stretch">
      {/* ทีมและเวลา - ปรับฟอนต์ใหญ่ */}
      <div className="col-span-4 p-4 flex flex-col justify-center border-r border-slate-800/80">
        <div className="text-[12px] text-red-500 font-black mb-2 flex items-center gap-2 italic">
          <div className="w-2 h-2 bg-red-600 rounded-full animate-pulse shadow-[0_0_10px_rgba(220,38,38,0.6)]" /> {game.status} {game.time}
        </div>
        <div className="space-y-1.5">
           <div className="flex justify-between items-center pr-6">
              <span className="font-bold text-[16px] text-white tracking-tight">{game.home}</span>
              <span className="font-mono text-2xl font-black text-yellow-400 tracking-tighter">{game.score[0]}</span>
           </div>
           <div className="flex justify-between items-center pr-6">
              <span className="font-bold text-[16px] text-slate-400 tracking-tight">{game.away}</span>
              <span className="font-mono text-2xl font-black text-yellow-400 tracking-tighter">{game.score[1]}</span>
           </div>
        </div>
      </div>

      {/* ราคา HDP & OU - ตัวเลข Odds ใหญ่ (18px) */}
      <div className="col-span-3 grid grid-cols-2 border-r border-slate-800/80">
        <div className="flex flex-col border-r border-slate-800/30">
          <div className="h-1/2 p-2 border-b border-slate-800/20 flex justify-between items-center px-4">
            <span className="text-[12px] text-slate-500 font-bold">{game.ft.hdp}</span>
            <span className="font-mono font-black text-[18px] text-green-400">{game.ft.hOdds.toFixed(2)}</span>
          </div>
          <div className="h-1/2 p-2 flex justify-between items-center px-4"><span/><span className="font-mono font-black text-[18px] text-red-400">{game.ft.aOdds.toFixed(2)}</span></div>
        </div>
        <div className="flex flex-col">
          <div className="h-1/2 p-2 border-b border-slate-800/20 flex justify-between items-center px-4">
            <span className="text-[11px] text-amber-500 font-black">ส {game.ft.ou}</span>
            <span className="font-mono font-black text-[18px] text-green-400">{game.ft.oOdds.toFixed(2)}</span>
          </div>
          <div className="h-1/2 p-2 flex justify-between items-center px-4">
            <span className="text-[11px] text-slate-500 font-bold">ต</span>
            <span className="font-mono font-black text-[18px] text-slate-100">{game.ft.uOdds.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* 1x2 - ชัดเจนขึ้น */}
      <div className="col-span-2 grid grid-rows-3 border-r border-slate-800/80 text-[15px] font-black text-center">
        <div className="border-b border-slate-800/20 flex items-center justify-center hover:bg-slate-700 transition-colors">{game.ft.hWin.toFixed(2)}</div>
        <div className="border-b border-slate-800/20 flex items-center justify-center bg-yellow-500/5 text-yellow-500">{game.ft.draw.toFixed(2)}</div>
        <div className="flex items-center justify-center hover:bg-slate-700 transition-colors">{game.ft.aWin.toFixed(2)}</div>
      </div>

      {/* ครึ่งแรก - ปรับสเกลให้อ่านง่าย */}
      <div className="col-span-3 grid grid-cols-3 bg-slate-900/40 text-[11px] font-bold">
        <div className="flex flex-col border-r border-slate-800/20">
           <div className="h-1/2 border-b border-slate-800/20 flex flex-col justify-center items-center">
             <span className="text-slate-500 scale-90">{game.fh.hdp}</span><span className="text-green-400 font-black text-sm">{game.fh.hOdds.toFixed(2)}</span>
           </div>
           <div className="h-1/2 flex items-center justify-center text-slate-300 font-black text-sm">{game.fh.aOdds.toFixed(2)}</div>
        </div>
        <div className="flex flex-col border-r border-slate-800/20">
           <div className="h-1/2 border-b border-slate-800/20 flex flex-col justify-center items-center">
             <span className="text-amber-500 scale-90">ส {game.fh.ou}</span><span className="text-red-400 font-black text-sm">{game.fh.oOdds.toFixed(2)}</span>
           </div>
           <div className="h-1/2 flex items-center justify-center text-slate-300 font-black text-sm">{game.fh.uOdds.toFixed(2)}</div>
        </div>
        <div className="grid grid-rows-3 text-center font-mono font-black py-1">
           <div className="border-b border-slate-800/20 flex items-center justify-center">{game.fh.hWin.toFixed(2)}</div>
           <div className="border-b border-slate-800/20 bg-yellow-500/10 text-yellow-500 flex items-center justify-center">{game.fh.draw.toFixed(2)}</div>
           <div className="flex items-center justify-center">{game.fh.aWin.toFixed(2)}</div>
        </div>
      </div>
    </div>
  );
}

function TabBtn({ active, onClick, icon, label, count }: any) {
  return (
    <button onClick={onClick} className={`flex items-center gap-2 px-8 py-3 rounded-lg font-black text-sm transition-all ${active ? 'bg-green-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}>
      {icon} {label} <span className={`text-[11px] px-2 py-0.5 rounded-full ${active ? 'bg-white/20 text-white' : 'bg-slate-800'}`}>{count}</span>
    </button>
  );
}