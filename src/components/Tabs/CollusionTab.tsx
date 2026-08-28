import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ShieldAlert, Fingerprint, RefreshCw, HelpCircle, AlertTriangle, CheckCircle, Info, UserCheck, Users, Search, X } from "lucide-react";
import { Contractor, TenderInput } from "../../types";

interface CollusionTabProps {
  tender: TenderInput;
  contractors: Contractor[];
  setSelectedContractorDetail: (c: Contractor | null) => void;
  formatVND: (v: number) => string;
}

export function CollusionTab({ tender, contractors, setSelectedContractorDetail, formatVND }: CollusionTabProps) {
  const [selectedBidders, setSelectedBidders] = useState<string[]>([]);
  const [analyzingSimulator, setAnalyzingSimulator] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [simulatorResult, setSimulatorResult] = useState<{
    riskScore: number;
    riskLevel: "THẤP" | "TRUNG BÌNH" | "CAO" | "VÔ CÙNG NGUY HIỂM";
    issues: string[];
    summary: string;
  } | null>(null);

  // 1. Core Collusion & Decoy Analysis Logic
  const analyzedContractors = contractors.map(c => {
    let riskScore = 0;
    const reasons: string[] = [];
    let role: "DECOY" | "BENEFICIARY" | "NORMAL" = "NORMAL";

    const totalBids = c.total_exp || c.history?.length || 1;
    const winRate = c.wins / totalBids;

    // Only target with DECOY if wins <= 1 (maximum 1 win historically)
    const canBeDecoy = c.wins <= 1;

    // Check decoy criteria 1: Highly active but zero/very low wins (Escort behavior)
    if (canBeDecoy) {
      if (totalBids >= 3 && c.wins === 0) {
        riskScore += 45;
        reasons.push("Đấu thầu chuyên nghiệp làm nền (Tham gia nhiều nhưng thắng 0%)");
        role = "DECOY";
      } else if (totalBids >= 3 && c.wins === 1) {
        riskScore += 35;
        reasons.push("Năng lực thắng thầu cực thấp (Chỉ duy nhất 1 lần trúng thầu lịch sử)");
        role = "DECOY";
      } else if (totalBids <= 1) {
        // Check decoy criteria 2: Empty/Shell company profile
        riskScore += 25;
        reasons.push("Thiếu hồ sơ pháp lý thực tế & Năng lực thực thi tối thiểu (Nghi ngờ doanh nghiệp 'vỏ bọc')");
        role = "DECOY";
      }
    }

    // Check decoy criteria 3: Keyword misfit with current bid
    const tenderTitleLower = tender.bid_name.toLowerCase();
    let kwMatchCount = 0;
    c.keywords.forEach(kw => {
      if (tenderTitleLower.includes(kw.toLowerCase())) {
        kwMatchCount++;
      }
    });

    if (kwMatchCount === 0 && c.primary_field !== tender.investfield) {
      riskScore += 20;
      reasons.push("Không có chuyên môn hay từ khóa thi công tương đồng với gói thầu này");
      if (role !== "DECOY" && canBeDecoy) {
        role = "DECOY";
      }
    }

    // Check beneficiary (quân đỏ / monopolist / backchannel favorite) criteria:
    // High winrate, regional domination in the tender province (set to >= 80%)
    const isSameProvince = c.main_province === tender.provincename;
    if (winRate >= 0.8 && totalBids >= 4) {
      if (isSameProvince) {
        riskScore += 30;
        reasons.push("Nhà thầu bản địa thống trị có tỷ lệ thắng thầu áp đảo (>=80%)");
        role = "BENEFICIARY";
      } else {
        reasons.push("Tỷ lệ thắng thầu đặc biệt lớn so với thị trường (>=80%)");
        role = "BENEFICIARY";
      }
    }

    // Score capping & status assignment
    const finalRisk = Math.min(100, Math.max(0, riskScore));

    return {
      contractor: c,
      riskScore: finalRisk,
      reasons,
      role,
      winRate,
      totalBids,
      isSameProvince
    };
  });

  // Sort by highest collusion risk
  const sortedByRisk = [...analyzedContractors].sort((a, b) => b.riskScore - a.riskScore);

  // General statistics for general warning metrics
  const decoyCount = analyzedContractors.filter(c => c.role === "DECOY").length;
  const beneficiaryCount = analyzedContractors.filter(c => c.role === "BENEFICIARY").length;
  const averageDbWinrate = contractors.length > 0
    ? contractors.reduce((acc, curr) => acc + (curr.wins / (curr.total_exp || 1)), 0) / contractors.length
    : 0.4;

  const handleSimulateCompetition = () => {
    if (selectedBidders.length < 2) return;
    setAnalyzingSimulator(true);
    
    setTimeout(() => {
      const activeBidders = analyzedContractors.filter(b => selectedBidders.includes(b.contractor.taxcode));
      const decoys = activeBidders.filter(b => b.role === "DECOY");
      const beneficiaries = activeBidders.filter(b => b.role === "BENEFICIARY");

      let score = 20; // baseline
      const issues: string[] = [];

      const totalSelected = activeBidders.length;
      const decoyRatio = decoys.length / totalSelected;

      // Check count of decoys
      if (decoys.length >= 2 && decoyRatio >= 0.4) {
        score += 50;
        issues.push(`🚨 Phát hiện tỉ lệ Quân Xanh cực cao: ${decoys.length}/${totalSelected} nhà thầu (${Math.round(decoyRatio * 100)}%) đóng vai trò làm nền lót đường. Khả năng cao đây là nhóm liên minh dàn xếp kết quả thầu.`);
      } else if (decoys.length >= 1) {
        score += 25;
        issues.push(`⚠️ Có sự góp mặt của ${decoys.length} nhà thầu đóng vai trò lót thềm (quân xanh) có năng lực hoặc lịch sử thắng thầu gần như bằng không.`);
      }

      // Check beneficiary presence
      if (beneficiaries.length >= 1) {
        score += Math.min(30, 15 * beneficiaries.length);
        issues.push(`👤 Chứa ${beneficiaries.length} nhà thầu thống lĩnh (Quân Đỏ) có hoạt động vượt trội có khả năng là đơn vị thâu tóm thầu được sắp xếp.`);
      }

      // Geo-collusion pattern: highly concentrated in the exact province
      const provincesList = activeBidders.map(b => b.contractor.main_province);
      const provinceCounts: { [key: string]: number } = {};
      provincesList.forEach(p => { provinceCounts[p] = (provinceCounts[p] || 0) + 1; });
      const maxProvinceCount = Math.max(...Object.values(provinceCounts));
      const majorProvince = Object.keys(provinceCounts).find(k => provinceCounts[k] === maxProvinceCount) || "";
      const provinceRatio = maxProvinceCount / totalSelected;

      if (provinceRatio >= 0.6 && totalSelected >= 3) {
        score += 15;
        issues.push(`📍 Liên kết địa phận khép kín: Có đến ${maxProvinceCount}/${totalSelected} nhà thầu (${Math.round(provinceRatio * 100)}%) đăng ký trụ sở giao dịch tại cùng tỉnh thành "${majorProvince}".`);
      }

      let level: "THẤP" | "TRUNG BÌNH" | "CAO" | "VÔ CÙNG NGUY HIỂM" = "THẤP";
      if (score >= 75) level = "VÔ CÙNG NGUY HIỂM";
      else if (score >= 50) level = "CAO";
      else if (score >= 35) level = "TRUNG BÌNH";

      let summary = "";
      if (score >= 75) {
        summary = `Cảnh báo: Phát hiện mức độ rủi ro liên minh thông thầu cực lớn (${score}%). Sự cấu kết giữa các đối tác lót nền (Quân Xanh chuyên nghiệp) với doanh nghiệp cục bộ mạnh (Quân Đỏ) tạo thế trống rỗng về đấu tranh giá, vô hiệu hóa hoàn toàn tính minh bạch đấu thầu công khai.`;
      } else if (score >= 50) {
        summary = `Phát hiện rủi ro cao (${score}%). Nhóm thầu được lựa chọn xuất hiện sự mất cân xứng trầm trọng về thực chất năng lực và chỉ số thắng thầu lịch sử. Một số nhà thầu có hiện trạng pháp lý sơ sài rất giống cấu trúc quân xanh dự thầu.`;
      } else {
        summary = `Chỉ số rủi ro an toàn (${score}%). Hội đồng đấu thầu này có tính chất cạnh tranh thị trường thông thường hợp lệ. Các đại diện có hồ sơ thầu riêng biệt, hoạt động trải rộng đa vùng và sở hữu tỷ lệ thắng độc lập đáng tin cậy.`;
      }

      setSimulatorResult({
        riskScore: Math.min(100, score),
        riskLevel: level,
        issues,
        summary
      });
      setAnalyzingSimulator(false);
    }, 1200);
  };

  const handleToggleBidderSelection = (taxcode: string) => {
    if (selectedBidders.includes(taxcode)) {
      setSelectedBidders(selectedBidders.filter(t => t !== taxcode));
    } else {
      setSelectedBidders([...selectedBidders, taxcode]);
    }
  };

  const handleSelectAllDecoys = () => {
    const decoys = analyzedContractors.filter(c => c.role === "DECOY").map(c => c.contractor.taxcode);
    setSelectedBidders(decoys);
  };

  const handleSelectAllBeneficiaries = () => {
    const beneficiaries = analyzedContractors.filter(c => c.role === "BENEFICIARY").map(c => c.contractor.taxcode);
    setSelectedBidders(beneficiaries);
  };

  const handleSelectAll = () => {
    const all = contractors.map(c => c.taxcode);
    setSelectedBidders(all);
  };

  const handleClearAll = () => {
    setSelectedBidders([]);
    setSimulatorResult(null);
  };

  return (
    <div className="space-y-6">
      {/* Introduction and Explainer */}
      <div className="bg-slate-900/40 border border-white/5 backdrop-blur-xl shadow-xl rounded-2xl p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-6 -mt-6 w-32 h-32 bg-cyan-500/5 rounded-full blur-2xl" />
        <div className="flex items-start gap-4">
          <div className="bg-cyan-500/10 p-3 rounded-xl border border-cyan-500/20 text-cyan-400 shrink-0">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              Giám Sát Rủi Ro Thông Thầu & Quân Xanh
            </h2>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Mô hình thông minh phân tích hồ sơ hoạt động, tỷ lệ thắng/bại lịch sử, tính tương thích địa phương và cơ cấu chuyên môn để sàng lọc các nhóm liên minh thầu ngầm (đối thủ lót nền / quân xanh phục vụ quân đỏ).
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 mt-5 pt-4.5 border-t border-white/5">
          <div className="bg-slate-950/60 p-3 rounded-xl border border-white/5 text-center">
            <span className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Nhà thầu lót nền (Quân xanh)</span>
            <span className="text-lg font-black text-cyan-400 font-mono">{decoyCount}</span>
            <span className="block text-[9px] text-slate-500">winrate sát đáy 0%</span>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-xl border border-white/5 text-center">
            <span className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Nhà thầu thống lĩnh (Quân Đỏ)</span>
            <span className="text-lg font-black text-rose-400 font-mono">{beneficiaryCount}</span>
            <span className="block text-[9px] text-slate-500">tỷ lệ thắng áp đảo ≥ 80%</span>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-xl border border-white/5 text-center col-span-2 sm:col-span-1">
            <span className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Độ cạnh tranh hệ thống</span>
            <span className="text-lg font-black text-emerald-400 font-mono">
              {averageDbWinrate > 0.5 ? "Khép Kín" : "Bình Thường"}
            </span>
            <span className="block text-[9px] text-slate-500">winrate quân bình {(averageDbWinrate * 100).toFixed(0)}%</span>
          </div>
        </div>
      </div>

      {/* Forensic Interactive Simulator */}
      <div className="bg-slate-900/40 border border-white/5 backdrop-blur-xl shadow-xl rounded-2xl p-6">
        <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest mb-4 border-b border-white/5 pb-3.5 flex items-center gap-1.5">
          <Fingerprint className="w-4 h-4 text-cyan-400" />
          <span>Giả Lập Chẩn Đoán Hội Đồng Đấu Thầu (Tùy chọn số lượng nhà thầu)</span>
        </h3>

        <p className="text-xs text-slate-400 mb-4 leading-relaxed">
          Hãy nhấp chọn các nhà thầu bất kỳ từ danh sách bên dưới để thành lập một Hội đồng đấu thầu mô phỏng. Thuật toán sẽ tự động phân lập các mối quan hệ liên kết thầu, tính tập trung địa lý và mật độ cấu kết Quân Xanh tương quan.
        </p>

        {/* Quick Selection Presets */}
        <div className="flex flex-wrap gap-2 mb-4 items-center">
          <span className="text-[10px] text-slate-400 uppercase font-black tracking-wider mr-1">Bộ lọc nhanh:</span>
          <button 
            type="button"
            onClick={handleSelectAllDecoys}
            className="px-2.5 py-1 text-[11px] font-bold text-cyan-300 bg-cyan-950/45 hover:bg-cyan-900/40 border border-cyan-500/25 rounded-xl cursor-pointer transition"
          >
            🎭 Chọn tất cả Quân Xanh ({decoyCount})
          </button>
          <button 
            type="button"
            onClick={handleSelectAllBeneficiaries}
            className="px-2.5 py-1 text-[11px] font-bold text-rose-300 bg-rose-950/45 hover:bg-rose-900/40 border border-rose-500/25 rounded-xl cursor-pointer transition"
          >
            👑 Chọn tất cả Quân Đỏ ({beneficiaryCount})
          </button>
          <button 
            type="button"
            onClick={handleSelectAll}
            className="px-2.5 py-1 text-[11px] font-bold text-slate-300 bg-slate-800/60 hover:bg-slate-700/60 border border-white/5 rounded-xl cursor-pointer transition"
          >
            📋 Chọn tất cả
          </button>
          <button 
            type="button"
            onClick={handleClearAll}
            className="px-2.5 py-1 text-[11px] font-bold text-amber-300 bg-amber-950/45 hover:bg-amber-900/40 border border-amber-500/25 rounded-xl cursor-pointer transition"
          >
            ✨ Reset lựa chọn
          </button>
        </div>

        {/* Contractor Search Filters */}
        <div className="relative mb-4">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
            <Search className="w-3.5 h-3.5" />
          </span>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm theo tên thầu viết tắt, tên đầy đủ, hoặc mã số thuế..."
            className="w-full bg-slate-950/60 hover:bg-slate-950/80 focus:bg-slate-950 border border-white/5 focus:border-cyan-500/40 focus:ring-1 focus:ring-cyan-500/20 rounded-xl py-2 pl-9 pr-9 text-xs font-medium text-white placeholder-slate-500 outline-none transition"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm("")}
              className="absolute inset-y-0 right-0 flex items-center pr-3 group cursor-pointer"
            >
              <X className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-200" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2 mb-4 max-h-60 overflow-y-auto pr-1 custom-scrollbar">
          {contractors
            .filter(c => {
              const query = searchTerm.toLowerCase().trim();
              if (!query) return true;
              return (
                c.shortname.toLowerCase().includes(query) ||
                c.orgfullname.toLowerCase().includes(query) ||
                c.taxcode.includes(query)
              );
            })
            .map(c => {
              const isSelected = selectedBidders.includes(c.taxcode);
              const isAnalyzed = sortedByRisk.find(a => a.contractor.taxcode === c.taxcode);
              return (
                <button
                  key={c.taxcode}
                  onClick={() => handleToggleBidderSelection(c.taxcode)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer border ${
                    isSelected
                      ? "bg-cyan-500/20 text-cyan-200 border-cyan-400/40 shadow-inner"
                      : "bg-slate-950/40 hover:bg-slate-900/60 text-slate-400 border-white/5"
                  }`}
                >
                  <div className={`w-1.5 h-1.5 rounded-full ${
                    isSelected ? "bg-cyan-400 animate-ping" : (isAnalyzed?.role === "DECOY" ? "bg-cyan-600" : (isAnalyzed?.role === "BENEFICIARY" ? "bg-rose-500" : "bg-slate-600"))
                  }`} />
                  <span>{c.shortname}</span>
                  <span className={`text-[10px] font-mono font-bold ml-0.5 ${isAnalyzed?.role === "BENEFICIARY" ? "text-rose-400" : (isAnalyzed?.role === "DECOY" ? "text-cyan-400" : "text-slate-500")}`}>
                    ({((c.wins / (c.total_exp || c.history?.length || 1)) * 100).toFixed(0)}%)
                  </span>
                </button>
              );
            })}
          {contractors.filter(c => {
            const query = searchTerm.toLowerCase().trim();
            if (!query) return true;
            return (
              c.shortname.toLowerCase().includes(query) ||
              c.orgfullname.toLowerCase().includes(query) ||
              c.taxcode.includes(query)
            );
          }).length === 0 && (
            <div className="text-center py-4 text-xs text-slate-500 w-full italic">
              Không tìm thấy đối tác thầu nào trùng khớp với từ khóa "{searchTerm}"
            </div>
          )}
        </div>

        <div className="flex justify-between items-center bg-slate-950/60 rounded-xl p-3 border border-white/5">
          <span className="text-xs font-medium text-slate-400">
            Đã chọn: <strong className="text-cyan-400 font-mono text-sm">{selectedBidders.length}</strong> nhà thầu (yêu cầu tối thiểu là 2)
          </span>
          <button
            onClick={handleSimulateCompetition}
            disabled={selectedBidders.length < 2 || analyzingSimulator}
            className="bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-800 text-slate-950 text-xs font-bold px-4 py-2 rounded-xl transition duration-200 cursor-pointer disabled:cursor-not-allowed disabled:text-slate-500"
          >
            {analyzingSimulator ? "Đang giải toán rủi ro..." : "Chạy kiểm thử Thông thầu"}
          </button>
        </div>

        {/* Simulator Diagnostic Result Display */}
        <AnimatePresence>
          {simulatorResult && !analyzingSimulator && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4 border border-white/10 bg-slate-950/80 p-5 rounded-xl space-y-4 shadow-inner"
            >
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block">Chỉ số nghi vấn liên kết</span>
                  <span className="text-xs text-slate-500">Tính toán định lý xác suất quan hệ lót đường</span>
                </div>
                <div className="text-right">
                  <div className={`text-sm font-black tracking-wide ${
                    simulatorResult.riskScore >= 70 ? "text-red-400" : (simulatorResult.riskScore >= 45 ? "text-amber-400" : "text-emerald-400")
                  }`}>
                    {simulatorResult.riskLevel} ({simulatorResult.riskScore}%)
                  </div>
                  <div className="w-24 bg-slate-900 h-1.5 rounded-full overflow-hidden mt-1 inline-block">
                    <div 
                      className={`h-full ${
                        simulatorResult.riskScore >= 70 ? "bg-red-500" : (simulatorResult.riskScore >= 45 ? "bg-amber-500" : "bg-emerald-500")
                      }`} 
                      style={{ width: `${simulatorResult.riskScore}%` }} 
                    />
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-900/60 border border-white/5 text-xs text-slate-300 italic leading-relaxed">
                🎯 <strong>Khảo luận phân tích:</strong> {simulatorResult.summary}
              </div>

              {simulatorResult.issues.length > 0 ? (
                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Các dấu vết phát hiện ẩn:</span>
                  {simulatorResult.issues.map((iss, idx) => (
                    <div key={idx} className="flex gap-2 text-xs text-slate-300 leading-relaxed bg-red-950/15 border border-red-500/10 p-2.5 rounded-lg">
                      <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                      <span>{iss}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex gap-2 text-xs text-emerald-300 bg-emerald-950/15 border border-emerald-500/10 p-2.5 rounded-lg">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Các nhà thầu được kiểm tra đều thể hiện hồ sơ năng lực lành mạnh và hoạt động độc lập vững chắc, không phát hiện nguy cơ thông thầu.</span>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Main Analysis Scroller of Risk Indicators */}
      <div className="bg-slate-900/40 border border-white/5 backdrop-blur-xl shadow-xl rounded-2xl p-6">
        <div className="flex justify-between items-center border-b border-white/5 pb-4 mb-4.5">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
              <Users className="w-5 h-5 text-cyan-400" />
              <span>Phân Tích Chi Tiết Chỉ Số Nghi Vấn Nhà Thầu</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">Danh sách nhà thầu sàng lọc theo chỉ số rủi ro bù nhìn sắp xếp giảm dần</p>
          </div>
          <span className="text-[10px] bg-slate-950/60 border border-white/5 px-2.5 py-1 text-slate-400 rounded-lg font-mono">
            DB: {contractors.length} Profiles
          </span>
        </div>

        <div className="space-y-3.5">
          {sortedByRisk.map((item, idx) => {
            const hasIssues = item.reasons.length > 0;
            return (
              <motion.div
                key={item.contractor.taxcode}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04 }}
                className="bg-slate-950/40 border border-white/5 p-4 rounded-xl hover:border-white/10 transition duration-150"
              >
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                  <div className="flex items-start gap-3">
                    <div className={`w-8.5 h-8.5 rounded-xl flex items-center justify-center font-mono text-xs font-black select-none border shrink-0 ${
                      item.riskScore >= 60 
                        ? "bg-red-500/10 text-red-400 border-red-500/20" 
                        : (item.riskScore >= 30 ? "bg-amber-500/10 text-amber-300 border-amber-500/20" : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20")
                    }`}>
                      {item.riskScore}%
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 
                          onClick={() => setSelectedContractorDetail(item.contractor)}
                          className="text-xs font-bold text-white hover:text-cyan-400 transition cursor-pointer"
                        >
                          {item.contractor.orgfullname}
                        </h4>
                        <span className="text-[9px] bg-slate-900 border border-white/5 text-slate-400 px-1.5 py-0.5 rounded font-mono">
                          MST: {item.contractor.taxcode}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-3.5 text-[10px] text-slate-400 mt-1 flex-wrap">
                        <span>Lĩnh vực chính: <strong className="text-slate-300">{item.contractor.primary_field}</strong></span>
                        <span>Tỉnh thành: <strong className="text-slate-300">{item.contractor.main_province}</strong></span>
                        <span>Kinh nghiệm: <strong className="text-cyan-400 font-mono font-bold">{item.totalBids} lần nộp</strong> ({item.contractor.wins} trúng)</span>
                        <span>Xác suất thắng thầu: <strong className="text-emerald-400 font-mono font-bold">{(item.winRate * 100).toFixed(1)}%</strong></span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0 flex items-center gap-2 sm:flex-col sm:items-end justify-between border-t sm:border-0 border-white/5 pt-2 sm:pt-0">
                    <span className="text-[10px] text-slate-500 block">Vai trò chẩn đoán:</span>
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded uppercase font-sans tracking-wide border ${
                      item.role === "DECOY" 
                        ? "bg-cyan-500/10 text-cyan-400 border-cyan-500/20" 
                        : (item.role === "BENEFICIARY" ? "bg-rose-500/10 text-rose-300 border-rose-500/20" : "bg-slate-800 text-slate-400 border-white/5")
                    }`}>
                      {item.role === "DECOY" ? "🎭 QUÂN XANH LÓT THỀM" : (item.role === "BENEFICIARY" ? "👑 QUÂN ĐỎ THỐNG TRỊ" : "🟢 SÁNG GIÁ ĐỘC LẬP")}
                    </span>
                  </div>
                </div>

                {/* Explicitly flagged reasons */}
                {hasIssues && (
                  <div className="mt-3 pt-2.5 border-t border-white/5 space-y-1.5">
                    {item.reasons.map((reason, rIdx) => (
                      <div key={rIdx} className="flex gap-1.5 items-center text-[11px] text-slate-300">
                        <div className="w-1 h-1 rounded-full bg-cyan-400 shrink-0" />
                        <span>{reason}</span>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
