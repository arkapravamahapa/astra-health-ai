import { Database, Search } from 'lucide-react';

export default function PatientRecords({ history = [] }) {
  const getRiskColor = (level) => {
    if (level === 'Low') return 'text-emerald-400';
    if (level === 'Moderate') return 'text-amber-400';
    return 'text-rose-400';
  };

  return (
    <div className="max-w-6xl mx-auto animate-in fade-in slide-in-from-right-4 duration-500 w-full">
      <h1 className="text-4xl font-extrabold text-white mb-8">Secure Vault</h1>
      
      <div className="bg-[#0f172a] border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
        <div className="p-6 border-b border-white/10 bg-white/5 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Database className="text-cyan-500" />
            <span className="font-bold tracking-widest text-sm uppercase text-white">Session Telemetry</span>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input type="text" placeholder="Search UUID..." className="bg-black/40 border border-white/10 rounded-full py-1.5 pl-10 pr-4 text-xs font-mono focus:border-cyan-500 outline-none text-white" />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-black/20 text-xs text-slate-500 font-mono uppercase">
              <tr>
                <th className="p-4">Report ID</th>
                <th className="p-4">Timestamp</th>
                <th className="p-4">Filename</th>
                <th className="p-4">Primary Finding</th>
                <th className="p-4">Risk Level</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {history.length > 0 ? history.map((rec, i) => (
                <tr key={i} className="hover:bg-white/5 transition-colors font-mono text-xs">
                  <td className="p-4 text-cyan-500 font-bold">{rec.id}</td>
                  <td className="p-4 text-slate-400">{rec.timestamp}</td>
                  <td className="p-4 truncate max-w-[150px] text-slate-300">{rec.filename}</td>
                  <td className="p-4 text-slate-200">{rec.finding.substring(0, 35)}...</td>
                  <td className={`p-4 font-bold ${getRiskColor(rec.risk)}`}>{rec.risk}</td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="5" className="p-12 text-center text-slate-600 font-mono">
                    No telemetry data logged in current session. Run a diagnostic to populate.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}