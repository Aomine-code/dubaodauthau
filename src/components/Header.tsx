import React from "react";
import { Award, Info, Users, Building2, Activity, TrendingUp } from "lucide-react";

interface HeaderProps {
  contractorCount: number;
  fieldCount: number;
  geminiStatus: "unknown" | "missing" | "active";
}

export function Header(props: HeaderProps) {
  const { contractorCount, fieldCount, geminiStatus } = props;

  return (
    <div className="w-full">
      {/* 1. Header Area with corporate sleek navy status card */}
      <header className="glass border-b border-white/5 relative overflow-hidden">
        {/* Glow decoration */}
        <div className="absolute top-0 left-1/4 w-[500px] h-[150px] bg-cyan-500/10 blur-[100px] rounded-full pointer-events-none" />
        <div className="absolute top-0 right-1/4 w-[300px] h-[100px] bg-indigo-500/10 blur-[120px] rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 py-4 md:py-6 flex flex-col md:flex-row items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-cyan-500 to-indigo-600 rounded-xl shadow-lg ring-4 ring-cyan-500/10">
              <Award className="w-7 h-7 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl md:text-2xl font-black font-sans tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-indigo-200 to-white">
                  DỰ BÁO ĐẤU THẦU AI
                </h1>
                <span className="text-[10px] bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 px-2.5 py-0.5 rounded-full font-mono uppercase tracking-widest font-bold">
                  V3.5 PRO
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium">
                Hệ thống máy học mô phỏng hành vi & Gợi ý Top nhà thầu tối ưu
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 flex-wrap justify-center">
            {/* API Status Badge */}
            <div className="flex items-center gap-2 text-xs bg-slate-950/70 border border-white/5 px-4 py-2 rounded-xl glass">
              <span className={`w-2 h-2 rounded-full ${geminiStatus === "active" ? "bg-cyan-400 shadow-cyan-400 shadow-[0_0_10px_#22d3ee]" : "bg-amber-400 shadow-amber-400 shadow-[0_0_10px_#fbbf24]"} animate-pulse`} />
              <span className="text-slate-300 font-mono text-[11px]">
                Gemini API: {geminiStatus === "active" ? "Connected" : geminiStatus === "missing" ? "Chưa kích hoạt" : "Checking"}
              </span>
            </div>

            {/* View Source indicator referencing original google colab of user */}
            <a
              href="https://colab.research.google.com/drive/1YS93HE0f_SRVN0ZdoUaB0pOv2CcVFRTU"
              target="_blank"
              rel="noreferrer"
              className="text-[11px] text-slate-400 hover:text-cyan-300 font-semibold transition border border-white/10 hover:border-cyan-500/40 bg-white/5 hover:bg-cyan-500/5 px-4 py-2 rounded-xl flex items-center gap-1.5"
            >
              <Info className="w-3.5 h-3.5 text-cyan-400" />
              <span>Colab Original Code</span>
            </a>
          </div>
        </div>
      </header>

      {/* 2. Top Stats Aggregate Ribbon */}
      <section className="border-b border-white/5 py-6 bg-slate-950/20 relative z-10">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="flex items-center gap-3 bg-white/2 hover:bg-white/4 p-3 rounded-2xl border border-white/5 transition-all duration-300 hover:border-cyan-500/20 group">
            <div className="p-3 bg-slate-900 text-cyan-400 rounded-xl group-hover:scale-105 transition-transform duration-300">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xl font-bold font-mono tracking-tight text-white">{contractorCount}</div>
              <div className="text-xs text-slate-400 font-medium">Nhà thầu trong kho</div>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-white/2 hover:bg-white/4 p-3 rounded-2xl border border-white/5 transition-all duration-300 hover:border-indigo-500/20 group">
            <div className="p-3 bg-slate-900 text-indigo-400 rounded-xl group-hover:scale-105 transition-transform duration-300">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xl font-bold font-mono tracking-tight text-white">{fieldCount}</div>
              <div className="text-xs text-slate-400 font-medium">Lĩnh vực thầu</div>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-white/2 hover:bg-white/4 p-3 rounded-2xl border border-white/5 transition-all duration-300 hover:border-cyan-500/20 group">
            <div className="p-3 bg-slate-900 text-cyan-400 rounded-xl group-hover:scale-105 transition-transform duration-300">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xl font-bold font-mono tracking-tight text-white">450+</div>
              <div className="text-xs text-slate-400 font-medium">Gói thầu lịch sử</div>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-white/2 hover:bg-white/4 p-3 rounded-2xl border border-white/5 transition-all duration-300 hover:border-emerald-500/20 group">
            <div className="p-3 bg-slate-900 text-emerald-400 rounded-xl group-hover:scale-105 transition-transform duration-300">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xl font-bold font-mono tracking-tight text-emerald-400">AUC: 0.941</div>
              <div className="text-xs text-emerald-500/80 font-semibold uppercase tracking-wider text-[10px]">LightGBM Metric</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
