import { Cpu, FileText, Zap, Database } from 'lucide-react';

export default function ModelParams() {
  return (
    <div className="max-w-6xl mx-auto animate-in fade-in slide-in-from-right-4 duration-500 w-full">
      <h1 className="text-4xl font-black text-white mb-8">Core Engine Architecture</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Stats Cards */}
        <div className="bg-[#0f172a] p-6 rounded-2xl border border-white/10 shadow-lg">
           <p className="text-slate-500 text-xs font-mono mb-1">XGBOOST ACCURACY</p>
           <p className="text-3xl font-black text-cyan-400 font-mono">94.82%</p>
        </div>
        <div className="bg-[#0f172a] p-6 rounded-2xl border border-white/10 shadow-lg">
           <p className="text-slate-500 text-xs font-mono mb-1">AVERAGE LATENCY</p>
           <p className="text-3xl font-black text-amber-400 font-mono">1.8s</p>
        </div>
        <div className="bg-[#0f172a] p-6 rounded-2xl border border-white/10 shadow-lg">
           <p className="text-slate-500 text-xs font-mono mb-1">EXTRACTED FEATURES</p>
           <p className="text-3xl font-black text-rose-400 font-mono">91</p>
        </div>
        
        {/* Architecture Visual */}
        <div className="md:col-span-2 bg-[#0f172a] p-8 rounded-3xl border border-white/10 flex flex-col justify-center shadow-lg">
           <h3 className="text-sm font-bold text-slate-400 mb-6 flex items-center gap-2">
             <Cpu className="w-4 h-4 text-cyan-500" /> NEURAL PIPELINE
           </h3>
           <div className="flex items-center justify-around">
              <div className="text-center p-4 border border-cyan-500/30 rounded-xl bg-cyan-500/5">
                 <p className="text-[10px] font-mono mb-2 text-slate-400">INPUT</p>
                 <FileText className="mx-auto text-cyan-400 mb-2" />
                 <p className="text-[10px] font-mono uppercase text-white">Medical Report</p>
              </div>
              <div className="h-px w-12 bg-slate-700"></div>
              <div className="text-center p-4 border border-white/10 rounded-xl">
                 <p className="text-[10px] font-mono mb-2 text-slate-400">TRIAGE</p>
                 <Zap className="mx-auto text-yellow-400 mb-2" />
                 <p className="text-[10px] font-mono uppercase text-white">Gemini 1.5 Flash</p>
              </div>
              <div className="h-px w-12 bg-slate-700"></div>
              <div className="text-center p-4 border border-blue-500/30 rounded-xl bg-blue-500/5">
                 <p className="text-[10px] font-mono mb-2 text-slate-400">CLASSIFIER</p>
                 <Database className="mx-auto text-blue-400 mb-2" />
                 <p className="text-[10px] font-mono uppercase text-white">XGBoost Engine</p>
              </div>
           </div>
        </div>

        {/* Hyperparameters */}
        <div className="bg-[#0f172a] p-8 rounded-3xl border border-white/10 shadow-lg">
           <h3 className="text-sm font-bold text-slate-400 mb-4">HYPER-PARAMETERS</h3>
           <div className="space-y-3 font-mono text-[10px]">
              <div className="flex justify-between border-b border-white/5 pb-1"><span className="text-slate-500">BOOST_ROUNDS</span><span className="text-white">100</span></div>
              <div className="flex justify-between border-b border-white/5 pb-1"><span className="text-slate-500">LEARNING_RATE</span><span className="text-white">0.1</span></div>
              <div className="flex justify-between border-b border-white/5 pb-1"><span className="text-slate-500">MAX_DEPTH</span><span className="text-white">6</span></div>
              <div className="flex justify-between border-b border-white/5 pb-1"><span className="text-slate-500">LLM_TEMP</span><span className="text-white">0.15</span></div>
           </div>
        </div>
      </div>
    </div>
  );
}