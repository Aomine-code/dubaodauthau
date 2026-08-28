import React from "react";
import { FileText, Sparkles, HelpCircle } from "lucide-react";
import { TenderInput } from "../types";

interface TenderFormProps {
  tender: TenderInput;
  setTender: React.Dispatch<React.SetStateAction<TenderInput>>;
  fields: string[];
  provinces: string[];
  aiLoading: boolean;
  aiMessage: string;
  handleGeminiAnalyzeName: () => Promise<void>;
  formatVND: (num: number) => string;
}

export function TenderForm(props: TenderFormProps) {
  const {
    tender,
    setTender,
    fields,
    provinces,
    aiLoading,
    aiMessage,
    handleGeminiAnalyzeName,
    formatVND,
  } = props;

  return (
    <section className="bg-slate-900/40 border border-white/5 backdrop-blur-xl shadow-2xl rounded-2xl p-6 relative">
      {/* Decorative accent */}
      <div className="absolute top-0 right-10 w-24 h-[1px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent" />

      <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-5">
        <h2 className="text-base font-bold flex items-center gap-2 text-white">
          <FileText className="w-5 h-5 text-cyan-400" />
          <span>Thông Tin Gói Thầu Mới</span>
        </h2>
        <div className="text-[10px] bg-cyan-500/10 border border-cyan-500/20 px-2.5 py-1 rounded-full text-cyan-400 font-mono font-bold tracking-wide">
          INPUT STATE
        </div>
      </div>

      <div className="space-y-4">
        {/* Title / Name */}
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center justify-between">
            <span>Tên gói thầu</span>
            <span className="text-[10px] text-cyan-400 font-bold">Hỗ trợ phân tích AI</span>
          </label>
          <div className="relative">
            <textarea
              className="w-full h-24 p-3 bg-slate-950/60 border border-white/5 outline-none rounded-xl text-slate-100 text-sm focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition duration-200 resize-none font-sans"
              value={tender.bid_name}
              onChange={e => setTender({ ...tender, bid_name: e.target.value })}
              placeholder="Ví dụ: Xây dựng trường tiểu học Hòa Liên, thiết kế 2 tầng học chính tại Đà Nẵng..."
            />
          </div>

          {/* AI Suggest Button */}
          <button
            onClick={handleGeminiAnalyzeName}
            disabled={aiLoading}
            className="mt-2.5 w-full bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-500 text-white font-bold text-xs py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition duration-300 shadow-lg shadow-cyan-500/10 cursor-pointer disabled:cursor-not-allowed group"
          >
            {aiLoading ? (
              <>
                <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span className="font-mono tracking-wider uppercase">AI bóc tách cấu trúc...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-cyan-200 group-hover:scale-110 transition-transform animate-pulse" />
                <span className="tracking-wide text-white font-bold">🤖 Phân tích tự động bằng Gemini AI</span>
              </>
            )}
          </button>

          {/* Dynamic AI Message Banner */}
          {aiMessage && (
            <div className="mt-3 bg-cyan-500/5 border border-cyan-500/20 p-3 rounded-xl relative overflow-hidden">
              <div className="absolute top-0 left-0 bottom-0 w-[3px] bg-cyan-400" />
              <p className="text-[11px] text-cyan-200 leading-relaxed font-sans pl-1">
                <strong className="text-cyan-400 uppercase tracking-widest font-black text-[9px] block mb-1">Ghi chú phân tách của AI:</strong>
                {aiMessage}
              </p>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Field Dropdown */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Lĩnh vực đấu thầu
            </label>
            <select
              className="w-full p-2.5 bg-slate-950/60 border border-white/5 outline-none rounded-xl text-slate-100 text-xs focus:border-cyan-500 transition cursor-pointer"
              value={tender.investfield}
              onChange={e => setTender({ ...tender, investfield: e.target.value })}
            >
              {fields.map(f => (
                <option key={f} value={f} className="bg-slate-900 text-slate-100">
                  {f}
                </option>
              ))}
            </select>
          </div>

          {/* Province Dropdown */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Địa bàn triển khai
            </label>
            <select
              className="w-full p-2.5 bg-slate-950/60 border border-white/5 outline-none rounded-xl text-slate-100 text-xs focus:border-cyan-500 transition cursor-pointer"
              value={tender.provincename}
              onChange={e => setTender({ ...tender, provincename: e.target.value })}
            >
              {provinces.map(p => (
                <option key={p} value={p} className="bg-slate-900 text-slate-100">
                  {p}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Financial Scale Price */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Giá trị dự kiến (VNĐ)
            </label>
            <input
              type="number"
              className="w-full p-2.5 bg-slate-950/60 border border-white/5 outline-none rounded-xl text-slate-100 text-xs focus:border-cyan-500 transition font-mono"
              value={tender.price}
              onChange={e => setTender({ ...tender, price: Number(e.target.value) })}
              placeholder="Giá thầu ước tính"
            />
            <span className="text-[10px] text-cyan-400 font-bold block mt-1.5 tracking-wider uppercase">
              Quy đổi: {formatVND(tender.price)}
            </span>
          </div>

          {/* Open date calendar */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Ngày mở thầu dự kiến
            </label>
            <input
              type="date"
              className="w-full p-2.5 bg-slate-950/60 border border-white/5 outline-none rounded-xl text-slate-100 text-xs focus:border-cyan-500 transition text-slate-300"
              value={tender.opendate}
              onChange={e => setTender({ ...tender, opendate: e.target.value })}
            />
          </div>
        </div>
      </div>

      {/* Quick interactive sandbox tooltips */}
      <div className="mt-6 border-t border-white/5 pt-4 text-xs text-slate-400 leading-relaxed bg-white/2 p-3.5 rounded-xl border border-white/5">
        <div className="flex gap-2">
          <HelpCircle className="w-4.5 h-4.5 text-cyan-400 shrink-0 mt-0.5" />
          <p className="text-[11px]">
            <strong>Mẹo thử nghiệm:</strong> Thử thay đổi địa điểm thầu sang miền Trung hoặc gõ các từ thầu đặc thù chứa <code>cầu vượt</code>, <code>bệnh viện</code> để hệ thống tự động bám đuổi các trọng số lịch sử thầu hoạt động thời gian thực!
          </p>
        </div>
      </div>
    </section>
  );
}
