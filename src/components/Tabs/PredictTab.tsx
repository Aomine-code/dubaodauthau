import React from "react";
import { motion } from "motion/react";
import { Eye, MapPin, Briefcase, TrendingUp, FileText, Activity } from "lucide-react";
import { Contractor, PredictionResult } from "../../types";

interface PredictTabProps {
  selectedTaxcode: string;
  setSelectedTaxcode: (code: string) => void;
  contractors: Contractor[];
  singlePrediction: PredictionResult | null;
  setSelectedContractorDetail: (c: Contractor | null) => void;
}

export function PredictTab(props: PredictTabProps) {
  const {
    selectedTaxcode,
    setSelectedTaxcode,
    contractors,
    singlePrediction,
    setSelectedContractorDetail,
  } = props;

  return (
    <div className="space-y-6">
      {/* Interactive Selector of profiles */}
      <div className="bg-slate-900/40 border border-white/5 backdrop-blur-xl shadow-xl rounded-2xl p-6 relative overflow-hidden">
        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5">
          Lựa chọn Nhà thầu phân tích
        </label>
        <div className="flex gap-3">
          <div className="relative flex-1">
            <select
              className="w-full p-3 bg-slate-950/60 border border-white/5 focus:bg-slate-900 outline-none rounded-xl text-slate-100 text-xs font-bold focus:border-cyan-500 transition duration-200 cursor-pointer"
              value={selectedTaxcode}
              onChange={e => setSelectedTaxcode(e.target.value)}
            >
              {contractors.map(c => (
                <option key={c.taxcode} value={c.taxcode} className="bg-slate-950 text-slate-100">
                  {c.shortname} ({c.taxcode}) - Tỉnh chính: {c.main_province}
                </option>
              ))}
            </select>
          </div>
          {/* View Stats detail quick triggers */}
          <button
            onClick={() => {
              const target = contractors.find(c => c.taxcode === selectedTaxcode);
              if (target) setSelectedContractorDetail(target);
            }}
            className="bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 text-xs font-bold px-4 rounded-xl flex items-center gap-1.5 transition border border-cyan-500/30 font-sans cursor-pointer active:scale-95"
          >
            <Eye className="w-4 h-4" />
            <span className="hidden md:inline">Hồ sơ lịch sử</span>
          </button>
        </div>
      </div>

      {/* Result Predictions Gauges */}
      {singlePrediction && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* 1. Gauge 1: Participation Probability */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-slate-900/40 border border-white/5 backdrop-blur-xl rounded-2xl p-6 shadow-xl flex flex-col items-center justify-center text-center relative"
          >
            <div className="absolute top-4 left-4 text-[9px] font-bold bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 px-2   py-1 rounded font-mono uppercase tracking-widest">
              P_PARTICIPATE
            </div>

            <h3 className="text-xs font-bold text-slate-400 tracking-wider uppercase mt-3 mb-2">
              Xác suất THAM GIA dự thầu
            </h3>

            {/* SVG Circular Gauge */}
            <div className="relative w-36 h-36 mt-3 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke="rgba(255,255,255,0.04)"
                  strokeWidth="8"
                />
                <motion.circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke="#22d3ee"
                  strokeWidth="8"
                  strokeDasharray="251.2"
                  initial={{ strokeDashoffset: 251.2 }}
                  animate={{ strokeDashoffset: 251.2 - (251.2 * singlePrediction.p_participation) }}
                  transition={{ duration: 1.2, ease: "easeOut" }}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute text-2xl font-black text-white font-mono tracking-tighter shadow-cyan-400/20 drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]">
                {(singlePrediction.p_participation * 100).toFixed(1)}%
              </div>
            </div>

            <p className="text-[11px] text-slate-400 mt-4 max-w-xs leading-relaxed">
              Khả năng quyết định nộp hồ sơ dựa trên mức độ chuyên môn và hoạt động tự nhiên của nhà thầu.
            </p>
          </motion.div>

          {/* 2. Gauge 2: Winning Probability */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-slate-900/40 border border-white/5 backdrop-blur-xl rounded-2xl p-6 shadow-xl flex flex-col items-center justify-center text-center relative"
          >
            <div className="absolute top-4 left-4 text-[9px] font-bold bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-2 py-1 rounded font-mono uppercase tracking-widest">
              P_SUCCESS
            </div>

            <h3 className="text-xs font-bold text-slate-400 tracking-wider uppercase mt-3 mb-2">
              Xác suất TRÚNG THẦU P(win)
            </h3>

            {/* SVG Circular Gauge in Emerald style */}
            <div className="relative w-36 h-36 mt-3 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke="rgba(255,255,255,0.04)"
                  strokeWidth="8"
                />
                <motion.circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="8"
                  strokeDasharray="251.2"
                  initial={{ strokeDashoffset: 251.2 }}
                  animate={{ strokeDashoffset: 251.2 - (251.2 * singlePrediction.p_win) }}
                  transition={{ duration: 1.2, ease: "easeOut" }}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute text-2xl font-black text-white font-mono tracking-tighter shadow-emerald-400/20 drop-shadow-[0_0_8px_rgba(16,185,129,0.5)]">
                {(singlePrediction.p_win * 100).toFixed(1)}%
              </div>
            </div>

            <p className="text-[11px] text-slate-400 mt-4 max-w-xs leading-relaxed">
              Xác suất thắng cuối cùng, tính đến winrate thầu quá khứ và sự tương thích về quy mô tín dụng của dự án.
            </p>
          </motion.div>
        </div>
      )}

      {/* Explainer / Diagnostics Factor Analysis Bar */}
      {singlePrediction && (
        <div className="bg-slate-900/40 border border-white/5 backdrop-blur-xl rounded-2xl p-6 shadow-xl space-y-4">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest border-b border-white/5 pb-3">
            Phân Tích Cột Điểm Đóng Góp Mô Hình
          </h3>

          <div className="space-y-3.5 text-xs md:text-sm">
            {/* Geographics Match */}
            <div className="flex justify-between items-start border-b border-white/5 pb-3.5">
              <div>
                <div className="font-semibold text-slate-200 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-cyan-400" />
                  <span className="text-[13px]">Vị trí địa lý</span>
                </div>
                <p className="text-[11px] text-slate-400 font-normal mt-0.5">
                  {singlePrediction.diagnostic.scoringFactors.provinceBoost === 1.8 && (
                    "🟢 Trùng tỉnh hoạt động chính (Ưu thế địa phương tối ưu)"
                  )}
                  {singlePrediction.diagnostic.scoringFactors.provinceBoost === 0.4 && (
                    "🟡 Trái tỉnh nhưng cùng Vùng vĩ mô Bắc/Trung/Nam (Giao thông thuận lợi, độ liên thông cao)"
                  )}
                  {singlePrediction.diagnostic.scoringFactors.provinceBoost === -0.15 && (
                    "🔵 Trái Vùng nhưng là Nhà thầu quy mô siêu lớn/Veteran (Sức mạnh chuỗi cung ứng giảm thiểu rào cản)"
                  )}
                  {singlePrediction.diagnostic.scoringFactors.provinceBoost === -1.5 && (
                    "🔴 Trái Vùng địa lý học và quy mô nhỏ (Sát hạch chi phí và bộ phận di chuyển vượt vùng khó thích ứng)"
                  )}
                  {![1.8, 0.4, -0.15, -1.5].includes(singlePrediction.diagnostic.scoringFactors.provinceBoost) && (
                    singlePrediction.diagnostic.isSameProvince
                      ? "🟢 Trùng khớp địa bàn hoạt động chính (Ưu thế địa phương)"
                      : "🔴 Trực thuộc tỉnh ngoài (Mất điểm tăng cường vùng miền)"
                  )}
                </p>
              </div>
              <span className={`font-mono text-xs font-black px-2.5 py-1 rounded ${
                singlePrediction.diagnostic.scoringFactors.provinceBoost === 1.8
                  ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                  : singlePrediction.diagnostic.scoringFactors.provinceBoost === 0.4
                  ? "bg-teal-500/10 text-teal-400 border border-teal-500/20"
                  : singlePrediction.diagnostic.scoringFactors.provinceBoost === -0.15
                  ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                  : "bg-red-500/10 text-red-400 border border-red-500/20"
              }`}>
                {singlePrediction.diagnostic.scoringFactors.provinceBoost >= 0 ? "+" : ""}{singlePrediction.diagnostic.scoringFactors.provinceBoost.toFixed(2)} logit
              </span>
            </div>

            {/* Field Match */}
            <div className="flex justify-between items-start border-b border-white/5 pb-3.5">
              <div>
                <div className="font-semibold text-slate-200 flex items-center gap-1.5">
                  <Briefcase className="w-4 h-4 text-indigo-400" />
                  <span className="text-[13px]">Mức độ khớp Lĩnh vực chuyên môn</span>
                </div>
                <p className="text-[11px] text-slate-400 font-normal mt-0.5">
                  {singlePrediction.diagnostic.fieldMatches
                    ? "🟢 Lĩnh vực thầu khớp đúng với sở trường đăng ký"
                    : "🔴 Trái ngành nghề hoạt động chủ đạo (Dễ phát sinh rủi ro)"}
                </p>
              </div>
              <span className={`font-mono text-xs font-black px-2.5 py-1 rounded ${singlePrediction.diagnostic.fieldMatches ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-red-500/10 text-red-400 border border-red-500/20"}`}>
                {singlePrediction.diagnostic.fieldMatches ? "+1.40 logit" : "-1.80 logit"}
              </span>
            </div>

            {/* Scale Fit Match */}
            <div className="flex justify-between items-start border-b border-white/5 pb-3.5">
              <div>
                <div className="font-semibold text-slate-200 flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-cyan-400" />
                  <span className="text-[13px]">Khớp quy mô tài chính (Price Ratio)</span>
                </div>
                <p className="text-[11px] text-slate-400 font-normal mt-0.5">
                  Tỷ lệ thầu: {singlePrediction.diagnostic.priceRatio.toFixed(2)}x so với năng lượng vốn dự kiến bình quân.
                </p>
              </div>
              <span className={`font-mono text-xs font-black px-2.5 py-1 rounded ${singlePrediction.diagnostic.scoringFactors.scaleFitBoost >= 0 ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-red-500/10 text-red-400 border border-red-500/20"}`}>
                {singlePrediction.diagnostic.scoringFactors.scaleFitBoost > 0 ? "+" : ""}{singlePrediction.diagnostic.scoringFactors.scaleFitBoost.toFixed(2)} logit
              </span>
            </div>

            {/* Keyword Match (NLP) */}
            <div className="flex justify-between items-start border-b border-white/5 pb-3.5">
              <div>
                <div className="font-semibold text-slate-200 flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-indigo-400" />
                  <span className="text-[13px]">Kinh nghiệm từ khóa đặc thù (NLP Keywords)</span>
                </div>
                <p className="text-[11px] text-slate-400 font-normal mt-0.5">
                  Tìm thấy {singlePrediction.diagnostic.kwMatchCount} từ khóa khớp trong hồ sơ thi công thực tế.
                </p>
              </div>
              <span className={`font-mono text-xs font-black px-2.5 py-1 rounded ${singlePrediction.diagnostic.scoringFactors.keywordBoost > 0 ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-white/5 text-slate-400 border border-white/10"}`}>
                +{singlePrediction.diagnostic.scoringFactors.keywordBoost.toFixed(2)} logit
              </span>
            </div>

            {/* Recency/Activity Match */}
            <div className="flex justify-between items-start">
              <div>
                <div className="font-semibold text-slate-200 flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-cyan-400" />
                  <span className="text-[13px]">Độ năng nổ nộp thầu (Recency)</span>
                </div>
                <p className="text-[11px] text-slate-400 font-normal mt-0.5">
                  {singlePrediction.diagnostic.daysSinceLast === 9999
                    ? "Khởi tạo nguội (Cold Start) - Chưa đấu thầu thời gian gần đây"
                    : `Lần đấu thầu trước: ${singlePrediction.diagnostic.daysSinceLast} ngày trước`}
                </p>
              </div>
              <span className={`font-mono text-xs font-black px-2.5 py-1 rounded ${singlePrediction.diagnostic.scoringFactors.recencyBoost >= 0 ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-red-500/10 text-red-400 border border-red-500/20"}`}>
                {singlePrediction.diagnostic.scoringFactors.recencyBoost > 0 ? "+" : ""}{singlePrediction.diagnostic.scoringFactors.recencyBoost.toFixed(2)} logit
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
