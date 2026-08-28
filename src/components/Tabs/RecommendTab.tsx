import React, { useState } from "react";
import { motion } from "motion/react";
import { Sparkles, Activity, MapPin, ArrowUpDown } from "lucide-react";
import { RecommendItem, Contractor } from "../../types";

interface RecommendTabProps {
  recommendations: RecommendItem[];
  recommendLoading: boolean;
  runRecommendations: () => Promise<void>;
  contractors: Contractor[];
  setSelectedContractorDetail: (c: Contractor | null) => void;
  triggerNotification: (type: "success" | "error", text: string) => void;
}

export function RecommendTab(props: RecommendTabProps) {
  const {
    recommendations,
    recommendLoading,
    runRecommendations,
    contractors,
    setSelectedContractorDetail,
    triggerNotification,
  } = props;

  const [sortBy, setSortBy] = useState<"p_win" | "p_participation">("p_win");

  // Dynamically sort recommendations based on user preference
  const sortedRecommendations = [...recommendations].sort((a, b) => {
    if (sortBy === "p_win") {
      return b.p_win - a.p_win || b.p_participation - a.p_participation;
    } else {
      return b.p_participation - a.p_participation || b.p_win - a.p_win;
    }
  });

  return (
    <div className="bg-slate-900/40 border border-white/5 backdrop-blur-xl shadow-xl rounded-2xl p-6 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-white/5 pb-4">
        <div>
          <h2 className="text-base font-bold flex items-center gap-2 text-white">
            <Sparkles className="w-5 h-5 text-cyan-400" />
            <span>Bộ Đề Xuất Nhà Thầu Phù Hợp Nhất</span>
          </h2>
          <p className="text-xs text-slate-400">
            {sortBy === "p_win" 
              ? "Xếp hạng tối ưu hóa theo Xác suất trúng thầu P(win)" 
              : "Xếp hạng tối ưu hóa theo Xác suất tham dự thầu P(Tham gia)"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* Sorting Controller */}
          <div className="flex bg-slate-950/60 p-1 rounded-xl border border-white/5 text-xs text-slate-400 font-bold">
            <button
              onClick={() => setSortBy("p_win")}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                sortBy === "p_win" 
                  ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/25" 
                  : "hover:text-white border border-transparent"
              }`}
            >
              Cơ hội Trúng (P-win)
            </button>
            <button
              onClick={() => setSortBy("p_participation")}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                sortBy === "p_participation" 
                  ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/25" 
                  : "hover:text-white border border-transparent"
              }`}
            >
              Muốn Tham gia (P-Tham gia)
            </button>
          </div>

          <button
            onClick={runRecommendations}
            disabled={recommendLoading}
            className="bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-800 text-slate-950 text-xs font-bold px-4 py-2.5 rounded-xl transition duration-200 cursor-pointer disabled:cursor-not-allowed shadow-lg shadow-cyan-500/10 active:scale-95 shrink-0"
          >
            {recommendLoading ? "Đang quét..." : "Chạy quét lại"}
          </button>
        </div>
      </div>

      {sortedRecommendations.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center py-16 text-slate-500">
          <Activity className="w-12 h-12 text-slate-600 mb-3 animate-[pulse_2s_infinite]" />
          <p className="text-sm font-semibold text-slate-300">Chưa có kết quả phân tích thầu.</p>
          <p className="text-xs text-slate-500 mt-1">Bấm nút "Chạy quét lại" hoặc điều chỉnh thông số thầu ở cột trái.</p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {sortedRecommendations.map((item, idx) => (
            <motion.div
              key={item.taxcode}
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.04 }}
              className="border border-white/5 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 transition duration-300 bg-slate-950/40 hover:bg-slate-900/50 hover:border-cyan-500/25 group"
            >
              <div className="flex items-start gap-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${
                  idx === 0 
                  ? "bg-amber-400/20 text-amber-300 border border-amber-400/30 font-mono text-sm [text-shadow:0_0_8px_rgba(251,191,36,0.4)]" 
                  : idx === 1 
                  ? "bg-slate-300/20 text-slate-200 border border-slate-300/30 font-mono text-sm" 
                  : idx === 2 
                  ? "bg-[#b45309]/20 text-orange-300 border border-orange-500/30 font-mono text-sm" 
                  : "bg-slate-800/40 text-slate-400 border border-white/5 font-mono"
                }`}>
                  {idx + 1}
                </div>
                <div>
                  <h4 
                    className="font-bold text-white text-sm md:text-base cursor-pointer hover:text-cyan-400 transition" 
                    onClick={() => {
                      const c = contractors.find(cx => cx.taxcode === item.taxcode);
                      if (c) setSelectedContractorDetail(c);
                    }}
                  >
                    {item.contractor_name}
                  </h4>
                  <div className="flex items-center gap-3 text-slate-400 text-xs mt-1.5 font-medium">
                    <span className="flex items-center gap-0.5">
                      <MapPin className="w-3.5 h-3.5 text-cyan-400" /> {item.main_province}
                    </span>
                    <span className="bg-slate-900/80 px-2 py-0.5 rounded text-[10px] uppercase font-bold text-slate-300 border border-white/5">
                      {item.primary_field}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-6 mt-3 md:mt-0 justify-between md:justify-end">
                {/* Probabilities indicators with progress bars */}
                <div className="space-y-2 shrink-0 w-36">
                  <div>
                    <div className="flex justify-between text-[11px] font-sans text-slate-400">
                      <span className={sortBy === "p_participation" ? "text-cyan-400 font-bold" : ""}>P(Tham gia):</span>
                      <span className={`font-bold ${sortBy === "p_participation" ? "text-cyan-400 font-black" : "text-slate-300"}`}>
                        {(item.p_participation * 100).toFixed(0)}%
                      </span>
                    </div>
                    <div className="w-full bg-slate-950 h-1 rounded-full overflow-hidden mt-1">
                      <div className="bg-cyan-400 h-full shadow-[0_0_8px_#22d3ee]" style={{ width: `${item.p_participation * 100}%` }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] font-sans text-slate-400">
                      <span className={sortBy === "p_win" ? "text-emerald-400 font-bold" : ""}>P(Trúng):</span>
                      <span className={`font-bold ${sortBy === "p_win" ? "text-emerald-400 font-black" : "text-slate-300"}`}>
                        {(item.p_win * 100).toFixed(0)}%
                      </span>
                    </div>
                    <div className="w-full bg-slate-950 h-1 rounded-full overflow-hidden mt-1">
                      <div className="bg-emerald-500 h-full shadow-[0_0_8px_#10b981]" style={{ width: `${item.p_win * 100}%` }} />
                    </div>
                  </div>
                </div>

                {/* Invitation trigger */}
                <button
                  onClick={() => triggerNotification("success", `Đã soạn thảo và gửi thư mời dự thầu chính thức tới ${item.shortname || "nhà thầu"}!`)}
                  className="bg-cyan-500/10 hover:bg-cyan-500 text-cyan-400 hover:text-slate-950 border border-cyan-500/20 text-xs font-bold py-2.5 px-4 rounded-xl transition duration-300 cursor-pointer"
                >
                  Mời thầu
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
