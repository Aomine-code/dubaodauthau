import React from "react";
import { motion } from "motion/react";
import { XCircle, Calendar } from "lucide-react";
import { Contractor } from "../types";

interface ContractorDetailModalProps {
  selectedContractorDetail: Contractor | null;
  setSelectedContractorDetail: (c: Contractor | null) => void;
  formatVND: (num: number) => string;
}

export function ContractorDetailModal(props: ContractorDetailModalProps) {
  const {
    selectedContractorDetail,
    setSelectedContractorDetail,
    formatVND,
  } = props;

  if (!selectedContractorDetail) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 15 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 15 }}
        className="glass rounded-2xl shadow-2xl max-w-2xl w-full max-h-[85vh] overflow-hidden flex flex-col border border-white/10 relative"
      >
        {/* Glow corner decorations */}
        <div className="absolute top-0 left-0 w-32 h-32 bg-cyan-500/10 blur-[40px] pointer-events-none" />

        {/* Header profile */}
        <div className="bg-slate-950/80 p-6 border-b border-white/5 flex justify-between items-start relative z-10">
          <div>
            <span className="text-[10px] bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-bold uppercase py-1 px-2.5 rounded-full font-mono tracking-wider">
              MST: {selectedContractorDetail.taxcode}
            </span>
            <h3 className="text-lg md:text-xl font-black mt-2.5 text-white pr-4">
              {selectedContractorDetail.orgfullname}
            </h3>
            <p className="text-xs text-slate-400 mt-1.5 font-medium">
              Trụ sở chính: {selectedContractorDetail.main_province} | Ngành chủ đạo: {selectedContractorDetail.primary_field}
            </p>
          </div>
          <button
            onClick={() => setSelectedContractorDetail(null)}
            className="text-slate-500 hover:text-white transition duration-200 cursor-pointer active:scale-90"
          >
            <XCircle className="w-7 h-7" />
          </button>
        </div>

        {/* Stats & History projects list */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-sm text-slate-300 relative z-10">
          {/* Stats block */}
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="bg-white/2 border border-white/5 p-3 rounded-xl">
              <span className="text-[10px] text-slate-400 uppercase tracking-widest block font-bold mb-1">Dự án thầu</span>
              <span className="text-lg font-black text-white font-mono">{selectedContractorDetail.total_exp}</span>
            </div>
            <div className="bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-xl">
              <span className="text-[10px] text-emerald-400 uppercase tracking-widest block font-bold mb-1">Số dự án trúng</span>
              <span className="text-lg font-black text-emerald-400 font-mono">{selectedContractorDetail.wins}</span>
            </div>
            <div className="bg-cyan-500/10 border border-cyan-500/20 p-3 rounded-xl">
              <span className="text-[10px] text-cyan-400 block font-bold uppercase tracking-widest mb-1">Mức hợp đồng TB</span>
              <span className="text-xs md:text-sm font-black text-cyan-300 font-mono">{formatVND(selectedContractorDetail.avg_bid_value)}</span>
            </div>
          </div>

          {/* Keywords Tagging */}
          <div>
            <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2.5">Thế mạnh cốt lõi (AI Keywords)</h4>
            <div className="flex gap-1.5 flex-wrap">
              {selectedContractorDetail.keywords.map(kw => (
                <span key={kw} className="bg-cyan-500/10 border border-cyan-400/20 text-cyan-400 font-bold px-3 py-1 rounded-lg text-xs font-mono">
                  #{kw}
                </span>
              ))}
            </div>
          </div>

          {/* Timeline list */}
          <div>
            <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-3.5">
              Dòng Lịch Sử Tham Gia Đấu Thầu (Timeline)
            </h4>

            <div className="space-y-4 border-l-2 border-white/5 pl-4 relative ml-2">
              {selectedContractorDetail.history.map(bid => (
                <div key={bid.id} className="relative">
                  {/* Timeline DOT indicator */}
                  <span className={`absolute -left-[23px] top-1.5 w-2.5 h-2.5 rounded-full ${bid.is_winner ? "bg-emerald-400 shadow-[0_0_8px_#10b981]" : "bg-slate-600 shadow-sm"}`} />

                  <div className="bg-slate-950/60 border border-white/5 p-3.5 rounded-xl">
                    <div className="flex items-center justify-between gap-2 border-b border-white/5 pb-1.5 mb-1.5">
                      <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                        {new Date(bid.opendate).toLocaleDateString("vi-VN", { year: "numeric", month: "long", day: "numeric" })}
                      </span>
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${bid.is_winner ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-slate-800 text-slate-400 border border-white/5"}`}>
                        {bid.is_winner ? "Trúng thầu" : "Tham gia"}
                      </span>
                    </div>

                    <h5 className="font-bold text-white text-sm tracking-tight">{bid.bid_name}</h5>

                    <div className="flex justify-between items-center text-xs text-slate-400 mt-2.5">
                      <span>Địa bàn: {bid.provincename}</span>
                      <span className="font-mono font-bold text-cyan-400">{formatVND(bid.bidwiningprice)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer action */}
        <div className="bg-slate-950/80 px-6 py-4 border-t border-white/10 flex justify-end relative z-10">
          <button
            onClick={() => setSelectedContractorDetail(null)}
            className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs px-5 py-2.5 rounded-xl transition duration-200 cursor-pointer"
          >
            Đóng hồ sơ
          </button>
        </div>
      </motion.div>
    </div>
  );
}
