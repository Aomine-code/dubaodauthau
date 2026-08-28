/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Search,
  Sparkles,
  Calculator,
  TrendingUp,
  XCircle,
  AlertCircle,
  CheckCircle2,
  ShieldAlert
} from "lucide-react";

import { Header } from "./components/Header";
import { TenderForm } from "./components/TenderForm";
import { PredictTab } from "./components/Tabs/PredictTab";
import { RecommendTab } from "./components/Tabs/RecommendTab";
import { DirectoryTab } from "./components/Tabs/DirectoryTab";
import { AnalyticsTab } from "./components/Tabs/AnalyticsTab";
import { CollusionTab } from "./components/Tabs/CollusionTab";
import { ContractorDetailModal } from "./components/ContractorDetailModal";

import {
  Contractor,
  TenderInput,
  PredictionResult,
  RecommendItem
} from "./types";

export default function App() {
  // App primary states
  const [contractors, setContractors] = useState<Contractor[]>([]);
  const [fields, setFields] = useState<string[]>([]);
  const [provinces, setProvinces] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<"predict" | "recommend" | "collusion" | "directory" | "analytics">("predict");

  // Tender evaluator input state
  const [tender, setTender] = useState<TenderInput>({
    bid_name: "Xây dựng cầu chui lập thể vượt nút giao thông nội thành",
    investfield: "Xây lắp",
    provincename: "Thành phố Đà Nẵng",
    price: 45000000000,
    opendate: "2026-08-15"
  });

  // Selected contractor for single prediction view
  const [selectedTaxcode, setSelectedTaxcode] = useState<string>("");
  const [singlePrediction, setSinglePrediction] = useState<PredictionResult | null>(null);

  // Recommendation screen state
  const [recommendations, setRecommendations] = useState<RecommendItem[]>([]);

  // Operation / Loading states
  const [aiLoading, setAiLoading] = useState(false);
  const [recommendLoading, setRecommendLoading] = useState(false);
  const [showConfigHint, setShowConfigHint] = useState(true);

  // Gemini context state
  const [geminiStatus, setGeminiStatus] = useState<"unknown" | "missing" | "active">("unknown");
  const [aiMessage, setAiMessage] = useState<string>("");

  // Directory filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [filterField, setFilterField] = useState("all");
  const [filterProvince, setFilterProvince] = useState("all");

  // View detail modal contractor state
  const [selectedContractorDetail, setSelectedContractorDetail] = useState<Contractor | null>(null);

  // New contractor form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingTaxcode, setEditingTaxcode] = useState<string | null>(null);
  const [newConForm, setNewConForm] = useState({
    taxcode: "",
    orgfullname: "",
    shortname: "",
    main_province: "Thành phố Hà Nội",
    primary_field: "Xây lắp",
    avg_bid_value: 50000000000,
    keywords_raw: "cầu, đường, trường học"
  });

  // General notification state
  const [notification, setNotification] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Trigger feedback banner
  const triggerNotification = (type: "success" | "error", text: string) => {
    setNotification({ type, text });
    setTimeout(() => {
      setNotification(null);
    }, 4500);
  };

  // 1. Initial Load of Database API
  const loadDatabase = async () => {
    try {
      const res = await fetch("/api/contractors");
      const result = await res.json();
      if (result.success) {
        setContractors(result.contractors);
        setFields(result.fields);
        setProvinces(result.provinces);
        if (result.contractors.length > 0 && !selectedTaxcode) {
          // Select Coteccons or first as default
          const defaultCon = result.contractors.find((c: any) => c.shortname.includes("Coteccons")) || result.contractors[0];
          setSelectedTaxcode(defaultCon.taxcode);
        }
      }
    } catch (err) {
      console.error("Error loading contractors directory:", err);
    }
  };

  useEffect(() => {
    loadDatabase();
    // Quick test if Gemini key is active without triggering rate limits
    fetch("/api/gemini-status")
      .then(r => r.json())
      .then(d => {
        if (d.success && d.active) {
          setGeminiStatus("active");
        } else {
          setGeminiStatus("missing");
        }
      })
      .catch(() => setGeminiStatus("missing"));
  }, []);

  // 2. Compute prediction on tender or selected taxcode state changes
  useEffect(() => {
    if (!selectedTaxcode || !tender.bid_name) return;

    const computePrediction = async () => {
      try {
        const res = await fetch("/api/predict", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ tender, taxcode: selectedTaxcode })
        });
        const result = await res.json();
        if (result.success) {
          setSinglePrediction(result.prediction);
        }
      } catch (err) {
        console.error("Error computing prediction:", err);
      }
    };

    computePrediction();
  }, [tender, selectedTaxcode, contractors]);

  // 3. Compute top recommendations
  const runRecommendations = async () => {
    if (!tender.bid_name) return;
    setRecommendLoading(true);
    try {
      const res = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tender, topN: 13 })
      });
      const result = await res.json();
      if (result.success) {
        setRecommendations(result.recommendations);
        triggerNotification("success", `AI đã xếp hạng thành công ${result.recommendations.length} ứng cử viên tối ưu nhất!`);
      }
    } catch (err) {
      triggerNotification("error", "Không thể chạy đề xuất do lỗi máy chủ.");
    } finally {
      setRecommendLoading(false);
    }
  };

  // Re-trigger recommendations if tender changes and tab is open
  useEffect(() => {
    if (activeTab === "recommend") {
      runRecommendations();
    }
  }, [tender, activeTab, contractors]);

  // 4. Submit custom contractor (supports additions and edits)
  const handleAddContractorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newConForm.taxcode || !newConForm.orgfullname) {
      triggerNotification("error", "Vui lòng nhập MST và Tên Công ty");
      return;
    }

    const payload = {
      orgfullname: newConForm.orgfullname,
      shortname: newConForm.shortname,
      newTaxcode: newConForm.taxcode,
      main_province: newConForm.main_province,
      primary_field: newConForm.primary_field,
      avg_bid_value: Number(newConForm.avg_bid_value),
      keywords: newConForm.keywords_raw.split(",").map(k => k.trim()).filter(Boolean)
    };

    try {
      let res;
      if (editingTaxcode) {
        res = await fetch(`/api/contractors/${editingTaxcode}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
      } else {
        res = await fetch("/api/add-contractor", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            taxcode: newConForm.taxcode,
            ...payload
          })
        });
      }

      const result = await res.json();
      if (result.success) {
        triggerNotification(
          "success",
          editingTaxcode 
            ? "Đã cập nhật thông tin nhà thầu thành công!" 
            : "Đã khởi tạo và huấn luyện hồ sơ nhà thầu mới!"
        );
        setShowAddForm(false);
        setEditingTaxcode(null);
        // Reset form
        setNewConForm({
          taxcode: "",
          orgfullname: "",
          shortname: "",
          main_province: "Thành phố Hà Nội",
          primary_field: "Xây lắp",
          avg_bid_value: 50000000000,
          keywords_raw: "cầu, đường, trường học"
        });
        // Reload directory list
        loadDatabase();
      } else {
        triggerNotification("error", result.message || "Không thể lưu nhà thầu");
      }
    } catch (err) {
      triggerNotification("error", "Lỗi gửi yêu cầu lưu nhà thầu");
    }
  };

  // Start editing mode for a contractor
  const startEditContractor = (contractor: Contractor) => {
    setNewConForm({
      taxcode: contractor.taxcode,
      orgfullname: contractor.orgfullname,
      shortname: contractor.shortname || "",
      main_province: contractor.main_province,
      primary_field: contractor.primary_field,
      avg_bid_value: contractor.avg_bid_value,
      keywords_raw: contractor.keywords ? contractor.keywords.join(", ") : ""
    });
    setEditingTaxcode(contractor.taxcode);
    setShowAddForm(true);
  };

  // Delete contractor
  const handleDeleteContractor = async (taxcode: string) => {
    const matches = contractors.find(c => c.taxcode === taxcode);
    const name = matches ? matches.shortname || matches.orgfullname : "nhà thầu này";
    if (!window.confirm(`Bạn có chắc muốn xóa nhà thầu "${name}" (${taxcode}) không?`)) {
      return;
    }
    try {
      const res = await fetch(`/api/contractors/${taxcode}`, {
        method: "DELETE"
      });
      const result = await res.json();
      if (result.success) {
        triggerNotification("success", `Đã xóa nhà thầu ${name} khỏi hệ thống!`);
        if (selectedTaxcode === taxcode) {
          const remaining = contractors.filter(c => c.taxcode !== taxcode);
          if (remaining.length > 0) {
            setSelectedTaxcode(remaining[0].taxcode);
          } else {
            setSelectedTaxcode("");
          }
        }
        loadDatabase();
      } else {
        triggerNotification("error", result.message || "Không thể xóa nhà thầu.");
      }
    } catch (err) {
      triggerNotification("error", "Gặp lỗi khi gửi yêu cầu xóa nhà thầu.");
    }
  };

  // 5. Run Gemini Intelligent Extraction for Raw Bid Title
  const handleGeminiAnalyzeName = async () => {
    if (!tender.bid_name.trim()) {
      triggerNotification("error", "Hãy nhập tên gói thầu để AI bóc tách");
      return;
    }
    setAiLoading(true);
    setAiMessage("");
    try {
      const res = await fetch("/api/analyze-title", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bid_name: tender.bid_name })
      });
      const result = await res.json();
      if (result.success && result.data) {
        const { investfield, provincename, price, confidence_note } = result.data;
        // Map target tender state
        setTender(prev => ({
          ...prev,
          investfield: fields.includes(investfield) ? investfield : prev.investfield,
          provincename: provinces.includes(provincename) ? provincename : prev.provincename,
          price: price > 0 ? price : prev.price
        }));
        setAiMessage(confidence_note);
        setGeminiStatus("active");
        triggerNotification("success", "AI đã tự động phân tích và điền thông số thầu!");
      } else if (result.error_type === "MISSING_KEY") {
        setGeminiStatus("missing");
        triggerNotification("error", "Gemini API key chưa được cấu hình. Đang chạy chế độ offline.");
      } else {
        triggerNotification("error", result.message || "Gặp lỗi khi xử lý bằng AI.");
      }
    } catch (err) {
      triggerNotification("error", "Lỗi kết nối máy chủ phân tích AI.");
    } finally {
      setAiLoading(false);
    }
  };

  // Formatting utility
  const formatVND = (num: number) => {
    if (num >= 1e12) return `${(num / 1e12).toFixed(1)} nghìn tỷ`;
    if (num >= 1e9) return `${(num / 1e9).toFixed(1)} tỷ`;
    if (num >= 1e6) return `${(num / 1e6).toFixed(1)} triệu`;
    return `${num.toLocaleString("vi-VN")} đ`;
  };

  // Filtering directory
  const filteredContractors = contractors.filter(c => {
    const matchesSearch =
      c.orgfullname.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.taxcode.includes(searchQuery) ||
      c.shortname.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesField = filterField === "all" || c.primary_field === filterField;
    const matchesProvince = filterProvince === "all" || c.main_province === filterProvince;
    return matchesSearch && matchesField && matchesProvince;
  });

  return (
    <div className="min-h-screen text-slate-100 font-sans selection:bg-cyan-500 selection:text-slate-950 font-sans tracking-tight antialiased relative pb-12 overflow-x-hidden">
      {/* Immersive radial glow backings */}
      <div className="atmosphere" />

      {/* 1. Header with Stats Aggregate */}
      <Header
        contractorCount={contractors.length}
        fieldCount={fields.length}
        geminiStatus={geminiStatus}
      />

      {/* Warning banner about missing secrets */}
      <AnimatePresence>
        {geminiStatus === "missing" && showConfigHint && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="text-amber-300 max-w-7xl mx-auto px-4 mt-6 z-20 relative"
          >
            <div className="glass border border-amber-500/30 p-4.5 rounded-2xl flex items-start gap-3 justify-between bg-amber-500/[0.04]">
              <div className="flex gap-2.5 items-start">
                <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div className="text-xs md:text-sm text-amber-200">
                  <strong className="text-amber-400">Trải nghiệm Đầy Đủ:</strong> Bạn chưa điều chỉnh biến bảo mật{" "}
                  <code className="bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.5 rounded text-amber-300 font-mono text-[11px]">
                    GEMINI_API_KEY
                  </code>{" "}
                  trong Tab <strong>Settings &gt; Secrets</strong> của AI Studio.
                  Mục dự báo máy học LightGBM vẫn chạy cực kỳ nhạy, nhưng tính năng{" "}
                  <strong>🤖 Trợ lý AI Tự động bóc tách</strong> sẽ phản hồi offline.
                </div>
              </div>
              <button
                onClick={() => setShowConfigHint(false)}
                className="text-xs text-amber-400 hover:text-amber-100 font-bold px-2 py-1.5 rounded-lg hover:bg-white/5 transition"
              >
                Đã biết
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Navigation Menu */}
      <div className="bg-slate-950/20 border-b border-white/5 sticky top-0 z-30 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 flex gap-2 overflow-x-auto scrollbar-none py-3">
          <button
            onClick={() => setActiveTab("predict")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs md:text-sm font-bold transition duration-200 shrink-0 cursor-pointer ${
              activeTab === "predict" 
              ? "bg-gradient-to-r from-cyan-500/20 to-indigo-500/20 text-cyan-300 border border-cyan-500/40 shadow-lg shadow-cyan-500/5 neon-glow" 
              : "text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent"
            }`}
          >
            <Calculator className="w-4 h-4" />
            <span>Chẩn Đoán Dự Báo</span>
          </button>

          <button
            onClick={() => setActiveTab("recommend")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs md:text-sm font-bold transition duration-200 shrink-0 cursor-pointer ${
              activeTab === "recommend" 
              ? "bg-gradient-to-r from-cyan-500/20 to-indigo-500/20 text-cyan-300 border border-cyan-500/40 shadow-lg shadow-cyan-500/5 neon-glow" 
              : "text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent"
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>AI Đề Xuất Nhà Thầu</span>
          </button>

          <button
            onClick={() => setActiveTab("collusion")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs md:text-sm font-bold transition duration-200 shrink-0 cursor-pointer ${
              activeTab === "collusion" 
              ? "bg-gradient-to-r from-cyan-500/20 to-indigo-500/20 text-cyan-300 border border-cyan-500/40 shadow-lg shadow-cyan-500/5 neon-glow" 
              : "text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent"
            }`}
          >
            <ShieldAlert className="w-4 h-4" />
            <span>Chẩn Đoán Quân Xanh</span>
          </button>

          <button
            onClick={() => setActiveTab("directory")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs md:text-sm font-bold transition duration-200 shrink-0 cursor-pointer ${
              activeTab === "directory" 
              ? "bg-gradient-to-r from-cyan-500/20 to-indigo-500/20 text-cyan-300 border border-cyan-500/40 shadow-lg shadow-cyan-500/5 neon-glow" 
              : "text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent"
            }`}
          >
            <Search className="w-4 h-4" />
            <span>Kho Nhà Thầu</span>
          </button>

          <button
            onClick={() => setActiveTab("analytics")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs md:text-sm font-bold transition duration-200 shrink-0 cursor-pointer ${
              activeTab === "analytics" 
              ? "bg-gradient-to-r from-cyan-500/20 to-indigo-500/20 text-cyan-300 border border-cyan-500/40 shadow-lg shadow-cyan-500/5 neon-glow" 
              : "text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent"
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>Thống Kê Cơ Sở Dữ Liệu</span>
          </button>
        </div>
      </div>

      {/* Floating Notification */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.95 }}
            className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-2xl border ${
              notification.type === "success" 
              ? "bg-slate-900/90 border-emerald-500/30 text-emerald-300" 
              : "bg-red-950/90 border-red-500/30 text-red-300"
            }`}
          >
            {notification.type === "success" ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            ) : (
              <XCircle className="w-5 h-5 text-red-400 shrink-0" />
            )}
            <span className="text-xs md:text-sm font-bold leading-tight">{notification.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Workspace Frame */}
      <main className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start relative z-10">
        {/* LEFT COLUMN: Input form of the packages */}
        <div className="lg:col-span-5">
          <TenderForm
            tender={tender}
            setTender={setTender}
            fields={fields}
            provinces={provinces}
            aiLoading={aiLoading}
            aiMessage={aiMessage}
            handleGeminiAnalyzeName={handleGeminiAnalyzeName}
            formatVND={formatVND}
          />
        </div>

        {/* RIGHT COLUMN: Results Workspace according to selected tab */}
        <div className="lg:col-span-7">
          {activeTab === "predict" && (
            <PredictTab
              selectedTaxcode={selectedTaxcode}
              setSelectedTaxcode={setSelectedTaxcode}
              contractors={contractors}
              singlePrediction={singlePrediction}
              setSelectedContractorDetail={setSelectedContractorDetail}
            />
          )}

          {activeTab === "recommend" && (
            <RecommendTab
              recommendations={recommendations}
              recommendLoading={recommendLoading}
              runRecommendations={runRecommendations}
              contractors={contractors}
              setSelectedContractorDetail={setSelectedContractorDetail}
              triggerNotification={triggerNotification}
            />
          )}

          {activeTab === "collusion" && (
            <CollusionTab
              tender={tender}
              contractors={contractors}
              setSelectedContractorDetail={setSelectedContractorDetail}
              formatVND={formatVND}
            />
          )}

          {activeTab === "directory" && (
            <DirectoryTab
              contractors={contractors}
              filteredContractors={filteredContractors}
              showAddForm={showAddForm}
              setShowAddForm={setShowAddForm}
              newConForm={newConForm}
              setNewConForm={setNewConForm}
              fields={fields}
              provinces={provinces}
              handleAddContractorSubmit={handleAddContractorSubmit}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              filterField={filterField}
              setFilterField={setFilterField}
              filterProvince={filterProvince}
              setFilterProvince={setFilterProvince}
              setSelectedContractorDetail={setSelectedContractorDetail}
              formatVND={formatVND}
              editingTaxcode={editingTaxcode}
              setEditingTaxcode={setEditingTaxcode}
              startEditContractor={startEditContractor}
              handleDeleteContractor={handleDeleteContractor}
              loadDatabase={loadDatabase}
              triggerNotification={triggerNotification}
            />
          )}

          {activeTab === "analytics" && (
            <AnalyticsTab />
          )}
        </div>
      </main>

      {/* 3. MODAL: FULL DETAILED TIME-LINE PROFILE */}
      <AnimatePresence>
        {selectedContractorDetail && (
          <ContractorDetailModal
            selectedContractorDetail={selectedContractorDetail}
            setSelectedContractorDetail={setSelectedContractorDetail}
            formatVND={formatVND}
          />
        )}
      </AnimatePresence>

      {/* Footer copyright */}
      <footer className="max-w-7xl mx-auto px-4 text-center mt-12 pt-8 border-t border-white/5 text-slate-500 text-xs">
        <p className="font-sans leading-relaxed">
          &copy; 2026 Hệ Thống Dự Báo Đấu Thầu Thông Minh. Thiết kế ứng nền tảng Gradient Boosting & Trợ lý Ngôn ngữ Lớn Gemini AI.
        </p>
        <p className="text-[10px] text-slate-600 mt-2">
          Ứng dụng được biên soạn và tối ưu hóa bất chuẩn mực. Mọi thông tin phản ánh từ nguyên mẫu Google Colab.
        </p>
      </footer>
    </div>
  );
}
