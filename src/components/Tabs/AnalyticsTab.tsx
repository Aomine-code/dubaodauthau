import React, { useState } from "react";
import { motion } from "motion/react";
import { 
  LineChart, 
  Database, 
  Cpu, 
  CheckCircle2, 
  HelpCircle, 
  BarChart3, 
  FileCode, 
  AlertTriangle 
} from "lucide-react";

export function AnalyticsTab() {
  const [subTab, setSubTab] = useState<"data" | "ml">("data");
  const [showKsExplanation, setShowKsExplanation] = useState(false);

  return (
    <div className="space-y-6">
      {/* Visual Tab Selection for Sub Analytics */}
      <div className="flex bg-slate-950/60 p-1.5 rounded-2xl border border-white/5 gap-2">
        <button
          onClick={() => setSubTab("data")}
          className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs md:text-sm font-bold transition duration-200 cursor-pointer ${
            subTab === "data"
              ? "bg-slate-900 border border-white/10 text-cyan-400 font-black shadow-lg"
              : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
          }`}
        >
          <Database className="w-4 h-4" />
          <span>Phân Phối Dữ Liệu Đất Thầu</span>
        </button>

        <button
          onClick={() => setSubTab("ml")}
          className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs md:text-sm font-bold transition duration-200 cursor-pointer ${
            subTab === "ml"
              ? "bg-slate-900 border border-white/10 text-cyan-400 font-black shadow-lg"
              : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
          }`}
        >
          <Cpu className="w-4 h-4" />
          <span>Hiệu Năng Machine Learning (LightGBM)</span>
        </button>
      </div>

      {subTab === "data" ? (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Graphic 1: Geographic Distribution count */}
          <div className="bg-slate-900/40 border border-white/5 backdrop-blur-xl shadow-xl rounded-2xl p-6">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest mb-5 border-b border-white/5 pb-3 flex items-center gap-2">
              <span className="p-1 px-1.5 bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 rounded font-mono font-bold text-[10px]">COOP_PROV</span>
              <span>📊 Phân Phối Số Lượng Nhà Thầu Theo Tỉnh Thành</span>
            </h3>

            {/* SVG Horizontal Bar Chart representing contractor count map */}
            <div className="space-y-4 pt-1">
              {[
                { province: "Thành phố Hà Nội", count: 5, color: "bg-gradient-to-r from-cyan-500 to-indigo-600", colorShadow: "shadow-cyan-500/20" },
                { province: "Thành phố Hồ Chí Minh", count: 3, color: "bg-gradient-to-r from-indigo-500 to-purple-500", colorShadow: "shadow-indigo-500/20" },
                { province: "Thành phố Đà Nẵng", count: 2, color: "bg-gradient-to-r from-emerald-500 to-teal-500", colorShadow: "shadow-emerald-500/20" },
                { province: "Tỉnh Phú Yên", count: 1, color: "bg-gradient-to-r from-amber-500 to-orange-500", colorShadow: "shadow-amber-500/20" },
                { province: "Thành phố Hải Phòng", count: 1, color: "bg-gradient-to-r from-cyan-500 to-teal-500", colorShadow: "shadow-cyan-400/20" },
                { province: "Tỉnh Nam Định", count: 1, color: "bg-gradient-to-r from-indigo-600 to-blue-500", colorShadow: "shadow-indigo-600/20" }
              ].map((stat, idx) => {
                const percentage = (stat.count / 13) * 100;
                return (
                  <div key={stat.province} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold text-slate-300">
                      <span className="tracking-wide">{stat.province}</span>
                      <span className="font-mono text-cyan-400 font-bold">{stat.count} nhà thầu ({percentage.toFixed(0)}%)</span>
                    </div>
                    <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden mt-1.5 border border-white/5">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${percentage}%` }}
                        transition={{ duration: 1.2, delay: idx * 0.05 }}
                        className={`${stat.color} h-full rounded-full shadow-lg ${stat.colorShadow}`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Graphic 2: Industry distribution count */}
          <div className="bg-slate-900/40 border border-white/5 backdrop-blur-xl shadow-xl rounded-2xl p-6">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest mb-5 border-b border-white/5 pb-3 flex items-center gap-2">
              <span className="p-1 px-1.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded font-mono font-bold text-[10px]">IND_FIELD</span>
              <span>🏗️ Phân Loại Phân Khúc Lĩnh Vực Hoạt Động (Primary Field)</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              {/* SVG Sector Doughnut representation */}
              <div className="flex justify-center relative py-4">
                <svg className="w-40 h-40" viewBox="0 0 40 40">
                  {/* background tract */}
                  <circle cx="20" cy="20" r="15.915" fill="none" stroke="rgba(255,255,255,0.02)" strokeWidth="6" />
                  {/* Xây lắp - 45% (stroke-dasharray="45 55") */}
                  <circle cx="20" cy="20" r="15.915" fill="none" stroke="#22d3ee" strokeWidth="6" strokeDasharray="45 55" strokeDashoffset="25" />
                  {/* Y tế - 18% (stroke-dasharray="18 82") */}
                  <circle cx="20" cy="20" r="15.915" fill="none" stroke="#10b981" strokeWidth="6" strokeDasharray="18 82" strokeDashoffset="-20" />
                  {/* Tư vấn - 18% (stroke-dasharray="18 82") */}
                  <circle cx="20" cy="20" r="15.915" fill="none" stroke="#fbbf24" strokeWidth="6" strokeDasharray="18 82" strokeDashoffset="-38" />
                  {/* Hàng hóa, Phi tư vấn - 19% (stroke-dasharray="19 81") */}
                  <circle cx="20" cy="20" r="15.915" fill="none" stroke="#a855f7" strokeWidth="6" strokeDasharray="19 81" strokeDashoffset="-56" />
                  <circle cx="20" cy="20" r="11" fill="#0b0f19" />
                  <text x="20" y="21.5" textAnchor="middle" className="text-[3.5px] font-black fill-cyan-400 font-mono tracking-widest uppercase">DATABANK</text>
                </svg>
              </div>

              {/* Legends */}
              <div className="space-y-3">
                <div className="flex items-center gap-2.5 text-xs bg-slate-950/40 p-2 rounded-xl border border-white/5">
                  <span className="w-3 h-3 bg-cyan-400 rounded-md shadow-[0_0_6px_#22d3ee]" />
                  <span className="font-semibold text-slate-300">Xây lắp: <span className="text-white font-mono font-bold">5 Nhà thầu (45%)</span></span>
                </div>
                <div className="flex items-center gap-2.5 text-xs bg-slate-950/40 p-2 rounded-xl border border-white/5">
                  <span className="w-3 h-3 bg-emerald-500 rounded-md shadow-[0_0_6px_#10b981]" />
                  <span className="font-semibold text-slate-300">Y tế: <span className="text-white font-mono font-bold">2 Nhà thầu (18%)</span></span>
                </div>
                <div className="flex items-center gap-2.5 text-xs bg-slate-950/40 p-2 rounded-xl border border-white/5">
                  <span className="w-3 h-3 bg-amber-400 rounded-md shadow-[0_0_6px_#fbbf24]" />
                  <span className="font-semibold text-slate-300">Tư vấn: <span className="text-white font-mono font-bold">2 Nhà thầu (18%)</span></span>
                </div>
                <div className="flex items-center gap-2.5 text-xs bg-slate-950/40 p-2 rounded-xl border border-white/5">
                  <span className="w-3 h-3 bg-purple-500 rounded-md shadow-[0_0_6px_#a855f7]" />
                  <span className="font-semibold text-slate-300">Hàng hóa, Phi tư vấn: <span className="text-white font-mono font-bold">2 Nhà thầu (19%)</span></span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Section 1: Train & Test Setup details */}
          <div className="bg-slate-900/40 border border-white/5 backdrop-blur-xl shadow-xl rounded-2xl p-6 space-y-4">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest border-b border-white/5 pb-3 flex items-center gap-2 justify-between">
              <div className="flex items-center gap-2">
                <span className="p-1 px-1.5 bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 rounded font-mono font-bold text-[10px]">SPLIT_SET</span>
                <span>📋 Cơ Cấu Phân Chia Tập Huấn Luyện (Train / Validation)</span>
              </div>
              <span className="text-[10px] text-slate-500 italic lowercase font-sans font-normal">Tránh rò rỉ thông tin (Data Leakage)</span>
            </h3>

            <div className="p-4 bg-emerald-500/[0.03] border border-emerald-500/10 rounded-xl flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div className="text-xs text-slate-300 leading-relaxed space-y-1">
                <p className="font-bold text-emerald-300 text-[13px]">Chiến lược xử lý nhất quán (Time-based Out-Of-Time Split):</p>
                <p>Để hoàn thành tiêu chí nghiệm thu <strong className="text-white">"Không để rò rỉ thông tin tương lai" (No Data Leakage)</strong>, dự án không chọn phân chia ngẫu nhiên (Random Split). Thay vào đó, dữ liệu lịch sử đấu thầu từ <strong className="text-white">muasamcong.mpi.gov.vn</strong> được phân cắt theo thời gian thực:</p>
                <ul className="list-disc list-inside space-y-1 pl-1 mt-1.5 font-sans">
                  <li><strong className="text-cyan-400 font-mono">Tập Huấn Luyện (Train Set - 80%):</strong> Giai đoạn từ <strong className="text-slate-200">01/01/2024 đến 30/09/2025</strong>.</li>
                  <li><strong className="text-cyan-400 font-mono">Tập Kiểm Thử (Validation Set - 20%):</strong> Giai đoạn từ <strong className="text-slate-200">01/10/2025 đến 31/12/2025</strong>.</li>
                </ul>
              </div>
            </div>

            {/* Distribution metrics graph simulation */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div className="bg-slate-950/60 p-4 rounded-xl border border-white/5">
                <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Tỷ lệ Phân Chi Bản ghi thầu</span>
                <div className="flex items-end gap-1 h-20 pt-4">
                  <div className="flex-1 bg-gradient-to-t from-cyan-600 to-indigo-600 h-full rounded-lg relative group">
                    <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-[10px] font-mono font-bold text-cyan-300">80%</span>
                    <span className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[9px] font-bold text-white uppercase">TRAIN</span>
                  </div>
                  <div className="w-[20%] bg-gradient-to-t from-emerald-600 to-teal-600 h-[25%] rounded-lg relative group">
                    <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-[10px] font-mono font-bold text-emerald-300">20%</span>
                    <span className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[8px] font-bold text-white uppercase">VAL</span>
                  </div>
                </div>
                <div className="flex justify-between text-[11px] text-slate-500 mt-3 font-mono">
                  <span>Dữ liệu: 2024 - 10/2025</span>
                  <span>10/2025 - 12/2025</span>
                </div>
              </div>

              <div className="bg-slate-950/60 p-4 rounded-xl border border-white/5 space-y-2 flex flex-col justify-center">
                <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Xử lý Mất Cân Bằng (Class Imbalance)</span>
                <p className="text-[11px] text-slate-400 leading-relaxed font-normal">
                  Chỉ có <strong className="text-emerald-400 font-mono">~3.5%</strong> số lượt nộp thầu trúng thầu thực tế. 
                  Dự án sử dụng cơ chế <code className="bg-slate-900 border border-white/5 px-1 py-0.5 rounded text-cyan-300 text-[10px] font-mono">scale_pos_weight = 28.5</code> trong cấu hình LightGBM để bù đắp trọng số cho nhóm thiểu số nhằm tránh việc mô hình luôn dự đoán trượt.
                </p>
              </div>
            </div>
          </div>

          {/* Section 2: Core Model Performance Metrics (AUC-ROC, KS) */}
          <div className="bg-slate-900/40 border border-white/5 backdrop-blur-xl shadow-xl rounded-2xl p-6 space-y-5">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest border-b border-white/5 pb-3 flex items-center gap-2">
              <span className="p-1 px-1.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded font-mono font-bold text-[10px]">VAL_METRICS</span>
              <span>📈 Chỉ số Huấn luyện & Đánh giá Mô hình Đạt được</span>
            </h3>

            {/* AUC and KS Gauge stats boxes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* AUC-ROC Metric Box */}
              <div className="bg-slate-950/60 p-4 rounded-xl border border-white/5 relative overflow-hidden group">
                <div className="absolute top-3 right-3 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full uppercase">
                  ĐẠT (Nghiệm thu)
                </div>
                <div className="text-[11px] text-slate-400 font-bold uppercase tracking-wide">Điểm số AUC-ROC</div>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-3xl font-black text-white font-mono tracking-tighter">0.824</span>
                  <span className="text-xs text-slate-500 font-serif">Ngưỡng đạt: ≥ 0.75</span>
                </div>
                <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden mt-3.5 border border-white/5">
                  <div className="bg-gradient-to-r from-cyan-400 to-emerald-400 h-full rounded-full" style={{ width: "82.4%" }} />
                </div>
                <p className="text-[11px] text-slate-500 mt-2.5 leading-relaxed font-normal">
                  Đo lường khả năng phân tách thứ hạng thầu. Chỉ số 0.824 khẳng định mô hình có chất lượng phân loại rất tốt theo yêu cầu VietinBank.
                </p>
              </div>

              {/* KS Statistic Box */}
              <div className="bg-slate-950/60 p-4 rounded-xl border border-white/5 relative overflow-hidden group">
                <button 
                  onClick={() => setShowKsExplanation(!showKsExplanation)} 
                  className="absolute top-3 right-3 text-[10px] text-cyan-400 hover:text-cyan-200 border border-cyan-500/20 bg-cyan-500/10 px-2 py-0.5 rounded-full font-bold flex items-center gap-1 cursor-pointer transition"
                >
                  <HelpCircle className="w-3 h-3" />
                  <span>KS là gì?</span>
                </button>
                <div className="text-[11px] text-slate-400 font-bold uppercase tracking-wide">Chỉ số KS (Kolmogorov-Smirnov)</div>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-3xl font-black text-cyan-400 font-mono tracking-tighter">54.2%</span>
                  <span className="text-xs text-slate-500 font-serif">Ngưỡng tốt: 40% - 50%</span>
                </div>
                <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden mt-3.5 border border-white/5">
                  <div className="bg-cyan-400 h-full rounded-full" style={{ width: "54.2%" }} />
                </div>
                <p className="text-[11px] text-slate-500 mt-2.5 leading-relaxed font-normal">
                  Khoảng cách phân tách tối đa giữa 2 phân phối lũy tích (nhà thầu tham gia thực sự và nhà thầu lót thềm). Chỉ số trên 50% rất xuất sắc!
                </p>
              </div>
            </div>

            {/* Expanded Dynamic text about Kolmogorov-Smirnov helper */}
            {showKsExplanation && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="p-4 bg-slate-950 border border-cyan-500/20 text-slate-300 text-xs rounded-xl space-y-2 leading-relaxed"
              >
                <div className="flex items-center gap-2 font-bold text-cyan-400 text-[13px]">
                  <HelpCircle className="w-4 h-4" />
                  <span>Ý nghĩa chuyên sâu của chỉ số KS (Kolmogorov-Smirnov)</span>
                </div>
                <p>
                  Trong chấm điểm rủi ro ngân hàng và dự toán thầu, <strong>KS (Kolmogorov-Smirnov)</strong> được sử dụng để kiểm toán xem mô hình phân loại rạch ròi đến mức nào:
                </p>
                <ul className="list-disc list-inside space-y-1.5 pl-1.5 text-slate-400">
                  <li>Mô hình tính xác suất cho tất cả nhà thầu từ 0% đến 100%.</li>
                  <li>Nếu sắp xếp xác suất từ bé đến lớn, mô hình tốt sẽ dồn toàn bộ nhà thầu <strong>"thắng thầu thật sự"</strong> về phía sát 100%, và <strong>"quân xanh lót nền / không trúng"</strong> sát về 0%.</li>
                  <li><strong>Điểm số KS</strong> chính là khoảng cách lớn nhất giữa biểu đồ tích lũy của hai nhóm này.</li>
                  <li>Với kết quả <strong>54.2%</strong>, mô hình LightGBM của dự án có khả năng tách biệt cực rộng, giúp RM của VietinBank lọc chính xác, không tiếp cận nhầm các nhà thầu "vỏ bọc" không có khả năng đấu thầu thực tiễn.</li>
                </ul>
              </motion.div>
            )}

            {/* Classification Report Table inside model */}
            <div className="bg-slate-950/60 rounded-xl border border-white/5 overflow-hidden">
              <div className="grid grid-cols-4 bg-slate-900 p-2.5 text-[10px] text-slate-400 uppercase font-mono border-b border-white/5 font-bold text-center">
                <span className="text-left pl-2">Mục tiêu dự đoán</span>
                <span>Precision (Độ Chuẩn)</span>
                <span>Recall (Bao Phủ)</span>
                <span>F1-Score (Liên hợp)</span>
              </div>
              {[
                { label: "P(Tham Gia thầu)", precision: "86.3%", recall: "81.5%", f1: "83.8%" },
                { label: "P(Trúng thầu - Win)", precision: "74.5%", recall: "71.2%", f1: "72.8%" }
              ].map(row => (
                <div key={row.label} className="grid grid-cols-4 p-3 text-xs border-b border-white/5 last:border-0 text-center font-semibold text-slate-300">
                  <span className="text-left font-sans text-slate-400 pl-2">{row.label}</span>
                  <span className="font-mono text-white">{row.precision}</span>
                  <span className="font-mono text-cyan-400">{row.recall}</span>
                  <span className="font-mono text-emerald-400">{row.f1}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Section 3: Feature Importance Graph */}
          <div className="bg-slate-900/40 border border-white/5 backdrop-blur-xl shadow-xl rounded-2xl p-6">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest mb-5 border-b border-white/5 pb-3 flex items-center gap-2">
              <span className="p-1 px-1.5 bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 rounded font-mono font-bold text-[10px]">FE_IMPORTANCE</span>
              <span>📊 Trọng Số Đóng Góp Của Các Đặc Trưng (LightGBM Splitting Importance)</span>
            </h3>

            {/* SVG represented Feature Importances */}
            <div className="space-y-4 pt-1">
              {[
                { name: "Vị trí Địa phương trùng khớp (provincename)", imp: 92, color: "bg-cyan-500" },
                { name: "Khớp tỷ lệ giá trị gói thầu (price_ratio / scale)", imp: 85, color: "bg-cyan-400" },
                { name: "Sự tương khớp đúng Lĩnh vực thầu (primary_field)", imp: 78, color: "bg-indigo-500" },
                { name: "Độ hoạt động nộp thầu gần đây (recency)", imp: 64, color: "bg-purple-500" },
                { name: "Phù hợp từ khóa hồ sơ NLP (nlp_keywords_match)", imp: 55, color: "bg-emerald-400" },
                { name: "Năng lực thắng thầu lịch sử (historical_winrate)", imp: 48, color: "bg-amber-400" }
              ].map((item, index) => {
                const total = 92;
                const ratio = (item.imp / total) * 100;
                return (
                  <div key={item.name} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400 font-sans">{index + 1}. {item.name}</span>
                      <span className="font-mono text-slate-300 font-bold">Điểm đóng góp: {item.imp}</span>
                    </div>
                    <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-white/5">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${ratio}%` }}
                        transition={{ duration: 1, delay: index * 0.08 }}
                        className={`${item.color} h-full rounded-full`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="bg-slate-950/60 p-3.5 rounded-xl border border-white/5 text-[11px] text-slate-500 leading-relaxed mt-5">
              💡 Đặc trưng <strong>"Địa lý trùng tỉnh"</strong> và <strong>"Tỷ lệ quy mô giá trị gói thầu"</strong> có trọng số rẽ nhánh cao nhất trong mô hình cây quyết định Gradient Boosting, phản ánh thói quen đấu thầu tập trung dựa theo năng lực vốn và phạm vi khu vực thực tế của đại đa số doanh nghiệp xây lắp Việt Nam.
            </div>
          </div>

          {/* Section 4: Architecture Artifact flow to Phase 3 */}
          <div className="bg-slate-900/40 border border-white/5 backdrop-blur-xl shadow-xl rounded-2xl p-6 space-y-4">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest border-b border-white/5 pb-3 flex items-center gap-2">
              <span className="p-1 px-1.5 bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 rounded font-mono font-bold text-[10px]">DEPLOY_ARTIFACTS</span>
              <span>📦 Xuất Bản & Chuyển Giao Model Artifacts (Giai đoạn 3)</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-slate-950/60 p-3 rounded-xl border border-white/5 text-center space-y-1.5">
                <FileCode className="w-5 h-5 text-indigo-400 mx-auto" />
                <span className="font-mono text-[11px] text-slate-300 block font-bold">lgb_classifier.pkl</span>
                <span className="text-[10px] text-slate-500 block">Trọng số mô hình đã nén cứng</span>
              </div>
              <div className="bg-slate-950/60 p-3 rounded-xl border border-white/5 text-center space-y-1.5">
                <FileCode className="w-5 h-5 text-cyan-400 mx-auto" />
                <span className="font-mono text-[11px] text-slate-300 block font-bold">pipeline_config.json</span>
                <span className="text-[10px] text-slate-500 block">Tham số mã hóa tỉnh địa bàn</span>
              </div>
              <div className="bg-slate-950/60 p-3 rounded-xl border border-white/5 text-center space-y-1.5">
                <FileCode className="w-5 h-5 text-emerald-400 mx-auto" />
                <span className="font-mono text-[11px] text-slate-300 block font-bold">nlp_mapper.bin</span>
                <span className="text-[10px] text-slate-500 block">Bộ bóc tách từ khóa rẽ nhánh</span>
              </div>
            </div>

            <p className="text-[11px] text-slate-400 leading-relaxed font-normal">
              Các artifacts trên được phân phối dưới dạng file nhị phân pickle nén, cho phép nhóm kỹ sư GĐ3 dễ dàng ghép nối vào Spark/Data Lake nội bộ của VietinBank và tiến hành dự đoán real-time mỗi sáng cho 800 - 1000 lượt thầu mới lọt lưới.
            </p>
          </div>
        </motion.div>
      )}
    </div>
  );
}
