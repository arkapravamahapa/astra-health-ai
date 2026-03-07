import { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import html2pdf from 'html2pdf.js';
import { 
  Activity, AlertTriangle, CheckCircle, Info, UploadCloud, 
  FileText, X, Cpu, Fingerprint, Database, Zap, ShieldCheck, Download 
} from 'lucide-react';

// Import our new isolated components!
import ModelParams from './components/ModelParams';
import PatientRecords from './components/PatientRecords';

// Custom CSS for the scanning laser animation
const scanStyles = `
  @keyframes scanline {
    0% { top: 0%; }
    50% { top: 100%; }
    100% { top: 0%; }
  }
  .animate-scan {
    animation: scanline 2.5s ease-in-out infinite;
  }
`;

function App() {
  // --- NEW STATE FOR TABS AND HISTORY ---
  const [activeTab, setActiveTab] = useState('diagnostics'); 
  const [history, setHistory] = useState([]); 
  
  // --- EXISTING STATE ---
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [scanText, setScanText] = useState("INITIATING NEURAL HANDSHAKE...");
  
  const fileInputRef = useRef(null);
  const reportTemplateRef = useRef(null);

  const loadingPhrases = [
    "INITIATING NEURAL HANDSHAKE...",
    "EXTRACTING BIO-METRIC VECTORS...",
    "ISOLATING CELLULAR ANOMALIES...",
    "ALIGNING PREDICTION WEIGHTS...",
    "CROSS-REFERENCING MEDICAL DATABASE...",
    "GENERATING DIAGNOSTIC PROTOCOL..."
  ];

  useEffect(() => {
    let interval;
    if (loading) {
      let index = 0;
      interval = setInterval(() => {
        index = (index + 1) % loadingPhrases.length;
        setScanText(loadingPhrases[index]);
      }, 800);
    }
    return () => clearInterval(interval);
  }, [loading]);

  useEffect(() => {
    if (file && file.type.startsWith('image/')) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    }
    setPreviewUrl(null);
  }, [file]);

  const handleDragOver = (e) => e.preventDefault();

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const clearFile = () => {
    setFile(null);
    setPreviewUrl(null);
    setResult(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async () => {
    if (!file) return;

    setLoading(true);
    setError(null);
    setResult(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      await new Promise(resolve => setTimeout(resolve, 2500));

      const response = await axios.post('http://127.0.0.1:8000/analyze_report', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      
      const data = response.data.data;
      setResult(data);

      // --- NEW: SAVE TO HISTORY FOR PATIENT RECORDS TAB ---
      setHistory(prev => [{
        id: Math.random().toString(36).substr(2, 9).toUpperCase(),
        timestamp: new Date().toLocaleString(),
        filename: file.name,
        finding: data.prediction.primary_finding,
        risk: data.prediction.risk_level
      }, ...prev]);

    } catch (err) {
      console.error(err);
      setError('Neural link severed. Ensure FastAPI backend is running on port 8000.');
    } finally {
      setLoading(false);
    }
  };

  const generatePDF = () => {
    const element = reportTemplateRef.current;
    
    const opt = {
      margin:       0.5,
      filename:     `Medical_Guide_Report_${file?.name || 'Patient'}.pdf`,
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true },
      jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' }
    };

    html2pdf().set(opt).from(element).save();
  };

  const getRiskColor = (level) => {
    if (level === 'Low') return { text: 'text-emerald-400', border: 'border-emerald-500/30', bg: 'bg-emerald-500/10', glow: 'shadow-[0_0_15px_rgba(52,211,153,0.2)]' };
    if (level === 'Moderate') return { text: 'text-amber-400', border: 'border-amber-500/30', bg: 'bg-amber-500/10', glow: 'shadow-[0_0_15px_rgba(251,191,36,0.2)]' };
    return { text: 'text-rose-400', border: 'border-rose-500/30', bg: 'bg-rose-500/10', glow: 'shadow-[0_0_15px_rgba(244,63,94,0.2)]' };
  };

  const currentDate = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  const currentTime = new Date().toLocaleTimeString('en-US');

  return (
    <>
      <style>{scanStyles}</style>
      
      {/* HIDDEN PDF TEMPLATE */}
      <div style={{ position: 'absolute', left: '-9999px', top: '-9999px' }}>
        <div ref={reportTemplateRef} className="w-[800px] p-10 bg-white text-black font-sans">
          <div className="border-b-4 border-blue-900 pb-6 mb-8 flex justify-between items-start">
            <div>
              <h1 className="text-4xl font-black text-blue-900 tracking-tight uppercase">Medical Guide</h1>
              <p className="text-gray-500 font-bold tracking-widest uppercase text-sm mt-1">Advanced Diagnostics Division</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-bold text-gray-600 uppercase">System Generated Report</p>
              <p className="text-sm text-gray-500 font-mono mt-1">{currentDate}</p>
              <p className="text-sm text-gray-500 font-mono">{currentTime}</p>
            </div>
          </div>

          <div className="bg-gray-50 p-6 rounded-lg border border-gray-200 mb-8 flex justify-between">
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Source Document</p>
              <p className="font-mono font-bold text-gray-800">{result?.filename || 'N/A'}</p>
            </div>
            <div className="text-right">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Model Confidence Score</p>
              <p className="font-mono font-bold text-blue-600 text-xl">{result?.prediction?.confidence_score}%</p>
            </div>
          </div>

          <div className="mb-10">
            <h2 className="text-lg font-bold text-gray-900 uppercase border-b border-gray-300 pb-2 mb-4">I. Primary Diagnostic Findings</h2>
            <div className="flex items-center justify-between mb-4">
               <div>
                  <p className="text-sm text-gray-500 uppercase font-bold">Calculated Risk Level</p>
                  <p className={`text-3xl font-black uppercase ${result?.prediction?.risk_level === 'High' ? 'text-red-600' : result?.prediction?.risk_level === 'Moderate' ? 'text-yellow-600' : 'text-green-600'}`}>
                    {result?.prediction?.risk_level} RISK
                  </p>
               </div>
            </div>
            <div className="bg-white border-l-4 border-blue-900 p-4 shadow-sm">
              <p className="text-lg font-medium text-gray-800">{result?.prediction?.primary_finding}</p>
            </div>
          </div>

          <div className="mb-10">
            <h2 className="text-lg font-bold text-gray-900 uppercase border-b border-gray-300 pb-2 mb-4">II. Extracted Bio-Metrics</h2>
            <div className="grid grid-cols-2 gap-4">
              {result && Object.entries(result.extracted_metrics).map(([key, value]) => (
                <div key={key} className="flex justify-between border-b border-gray-200 py-2">
                  <span className="font-bold text-gray-600 uppercase text-sm">{key}</span>
                  <span className="font-mono font-bold text-gray-900">{value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mb-12">
            <h2 className="text-lg font-bold text-gray-900 uppercase border-b border-gray-300 pb-2 mb-4">III. AI Action Protocol</h2>
            <p className="text-gray-800 leading-relaxed font-medium">
              {result?.recommendation}
            </p>
          </div>

          <div className="mt-20 pt-8 border-t border-gray-300 flex justify-between items-end">
             <div>
                <p className="text-xs text-gray-400 font-mono">Medical_Guide_ID: {Math.random().toString(36).substring(2, 10).toUpperCase()}</p>
                <p className="text-xs text-gray-400 mt-1">Generated by Medical_Guide Sahayak Neural Engine v2.0</p>
             </div>
             <div className="text-center w-64">
                <div className="border-b border-gray-400 h-8 mb-2"></div>
                <p className="text-sm font-bold text-gray-600 uppercase">Reviewing Physician</p>
             </div>
          </div>
        </div>
      </div>

      {/* Main UI */}
      <div className="min-h-screen bg-[#0B1120] text-slate-300 font-sans selection:bg-cyan-500/30 flex overflow-hidden">
        
        {/* Sidebar */}
        <aside className="w-20 lg:w-64 border-r border-white/10 bg-[#0B1120]/80 backdrop-blur-xl flex flex-col items-center lg:items-start p-4 lg:p-6 hidden sm:flex z-10">
          <div className="flex items-center gap-3 mb-12 w-full justify-center lg:justify-start">
            <div className="p-2 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg shadow-[0_0_15px_rgba(6,182,212,0.5)]">
              <Activity className="w-6 h-6 text-white" />
            </div>
            <span className="font-extrabold text-xl tracking-wider text-white hidden lg:block">Medical Guide</span>
          </div>

          {/* UPDATED CLICKABLE TABS */}
          <nav className="w-full space-y-4">
            <button 
              onClick={() => setActiveTab('diagnostics')}
              className={`flex items-center gap-4 p-3 rounded-xl cursor-pointer w-full transition-all ${activeTab === 'diagnostics' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' : 'hover:bg-white/5 text-slate-400 hover:text-slate-200'}`}
            >
              <ScanIcon className="w-5 h-5" />
              <span className="font-semibold hidden lg:block">Diagnostics</span>
            </button>
            <button 
              onClick={() => setActiveTab('records')}
              className={`flex items-center gap-4 p-3 rounded-xl cursor-pointer w-full transition-all ${activeTab === 'records' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' : 'hover:bg-white/5 text-slate-400 hover:text-slate-200'}`}
            >
              <Database className="w-5 h-5" />
              <span className="font-semibold hidden lg:block">Patient Records</span>
            </button>
            <button 
              onClick={() => setActiveTab('params')}
              className={`flex items-center gap-4 p-3 rounded-xl cursor-pointer w-full transition-all ${activeTab === 'params' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' : 'hover:bg-white/5 text-slate-400 hover:text-slate-200'}`}
            >
              <Cpu className="w-5 h-5" />
              <span className="font-semibold hidden lg:block">Model Params</span>
            </button>
          </nav>

          <div className="mt-auto w-full">
            <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center gap-3 justify-center lg:justify-start">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
              <span className="text-xs font-mono text-emerald-400 hidden lg:block">SYSTEM OPTIMAL</span>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto relative p-6 lg:p-10">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_0%,#000_70%,transparent_100%)] opacity-20 pointer-events-none"></div>
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-lg h-[300px] bg-cyan-500/20 blur-[120px] rounded-full pointer-events-none"></div>

          <div className="max-w-6xl mx-auto relative z-10">
            
            {/* CONDITIONAL RENDER: Show Scanner ONLY when active */}
            {activeTab === 'diagnostics' && (
              <div className="animate-in fade-in duration-500">
                <div className="flex justify-between items-end mb-10 border-b border-white/10 pb-6">
                  <div>
                    <h1 className="text-3xl lg:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400 tracking-tight mb-2">
                      Neural Report Analyzer
                    </h1>
                    <p className="text-slate-400 flex items-center gap-2">
                      <Fingerprint className="w-4 h-4 text-cyan-500" />
                      Secure AI Diagnostic Interface v2.0
                    </p>
                  </div>
                  <div className="hidden md:flex items-center gap-4">
                     <div className="text-right">
                       <p className="text-xs text-slate-500 font-mono">CONNECTION</p>
                       <p className="text-cyan-400 font-mono text-sm">SECURE_TUNNEL</p>
                     </div>
                     <ShieldCheck className="w-8 h-8 text-cyan-500" />
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  <div className="lg:col-span-5 flex flex-col h-full">
                    <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-1 shadow-2xl h-full flex flex-col">
                      <div className="bg-[#0f172a]/80 rounded-[22px] p-6 flex flex-col h-full relative overflow-hidden">
                        <div className="absolute top-0 left-1/4 w-1/2 h-px bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-50"></div>

                        <h2 className="text-xl font-bold mb-6 text-white flex items-center">
                          <UploadCloud className="w-5 h-5 mr-3 text-cyan-400" />
                          Data Input Stream
                        </h2>
                        
                        <div 
                          className={`flex-1 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center p-8 transition-all duration-300 ${file ? 'border-cyan-500/50 bg-cyan-500/5 shadow-[inset_0_0_20px_rgba(6,182,212,0.1)]' : 'border-slate-700 hover:border-cyan-500/30 hover:bg-white/5'}`}
                          onDragOver={handleDragOver}
                          onDrop={handleDrop}
                          onClick={() => !file && !loading && fileInputRef.current?.click()}
                          style={{ cursor: file || loading ? 'default' : 'pointer' }}
                        >
                          <input 
                            type="file" 
                            ref={fileInputRef} 
                            onChange={handleFileChange} 
                            className="hidden" 
                            accept=".pdf,.png,.jpg,.jpeg"
                            disabled={loading}
                          />
                          
                          {!file ? (
                            <>
                              <div className="p-4 bg-slate-800/50 rounded-full mb-4 ring-1 ring-white/10">
                                 <UploadCloud className="w-10 h-10 text-cyan-400" />
                              </div>
                              <p className="text-lg font-semibold text-white mb-1">Engage Upload Array</p>
                              <p className="text-sm text-slate-500 text-center font-mono">PDF / JPG / PNG • MAX 10MB</p>
                            </>
                          ) : (
                            <div className="w-full text-center relative">
                              {!loading && (
                                <button 
                                  onClick={(e) => { e.stopPropagation(); clearFile(); }}
                                  className="absolute -top-4 -right-4 p-1.5 bg-rose-500/20 text-rose-400 border border-rose-500/30 rounded-full hover:bg-rose-500/40 transition-colors z-10"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              )}
                              
                              {previewUrl ? (
                                <div className="w-24 h-24 mx-auto mb-4 rounded-xl overflow-hidden border border-cyan-500/30 relative">
                                  <img src={previewUrl} alt="Preview" className="w-full h-full object-cover opacity-80" />
                                  <div className="absolute inset-0 bg-cyan-500/20 mix-blend-overlay"></div>
                                </div>
                              ) : (
                                <FileText className="w-16 h-16 text-cyan-400 mx-auto mb-4" />
                              )}
                              
                              <p className="font-bold text-white truncate px-4">{file.name}</p>
                              <p className="text-xs text-cyan-500 mt-2 font-mono uppercase">
                                {loading ? "LOCKED FOR SCAN" : "Payload Ready"}
                              </p>
                            </div>
                          )}
                        </div>

                        <button
                          onClick={handleSubmit}
                          disabled={loading || !file}
                          className="w-full mt-6 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold py-4 px-6 rounded-xl transition-all shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:shadow-[0_0_30px_rgba(6,182,212,0.5)] flex items-center justify-center disabled:opacity-50 disabled:grayscale disabled:cursor-not-allowed border border-cyan-400/50 relative overflow-hidden group"
                        >
                          {loading ? (
                            <div className="flex items-center gap-3">
                              <Zap className="w-5 h-5 animate-pulse text-yellow-300" />
                              <span className="font-mono tracking-widest">PROCESSING...</span>
                            </div>
                          ) : (
                            <span className="flex items-center gap-2 font-mono tracking-wider">
                              INITIALIZE ANALYSIS <Activity className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                            </span>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-7 space-y-6">
                    {error && (
                      <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 p-6 rounded-2xl flex items-start backdrop-blur-md">
                        <AlertTriangle className="w-6 h-6 mr-4 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="font-bold uppercase text-sm mb-1 tracking-wider">System Error</p>
                          <p className="font-mono text-sm">{error}</p>
                        </div>
                      </div>
                    )}

                    {loading && (
                      <div className="h-full min-h-[450px] bg-white/[0.02] rounded-3xl border border-cyan-500/30 flex flex-col items-center justify-center text-cyan-500 p-8 text-center backdrop-blur-sm relative overflow-hidden shadow-[inset_0_0_50px_rgba(6,182,212,0.1)]">
                        <div className="absolute left-0 w-full h-[2px] bg-cyan-400 shadow-[0_0_20px_4px_rgba(6,182,212,0.8)] animate-scan z-20"></div>
                        <div className="absolute inset-0 bg-[linear-gradient(rgba(6,182,212,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(6,182,212,0.1)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none z-0"></div>

                        <div className="relative z-10 flex flex-col items-center w-full max-w-sm">
                          <div className="w-full h-48 border border-cyan-500/40 bg-cyan-950/30 rounded-xl mb-6 flex items-center justify-center relative overflow-hidden">
                            {previewUrl ? (
                               <img src={previewUrl} alt="Scanning" className="w-full h-full object-contain opacity-40 grayscale" />
                            ) : (
                               <FileText className="w-20 h-20 text-cyan-700 opacity-50" />
                            )}
                            <div className="absolute inset-0 bg-cyan-500/10 mix-blend-overlay"></div>
                          </div>
                          <div className="flex items-center gap-3 text-cyan-400 mb-2">
                             <Activity className="w-6 h-6 animate-pulse" />
                             <span className="font-mono text-xl font-bold tracking-widest">ANALYZING</span>
                          </div>
                          <p className="font-mono text-xs text-cyan-300/70 h-4">{scanText}</p>
                        </div>
                      </div>
                    )}

                    {!result && !error && !loading && (
                      <div className="h-full min-h-[450px] bg-white/[0.02] rounded-3xl border border-white/5 flex flex-col items-center justify-center text-slate-500 p-8 text-center backdrop-blur-sm relative overflow-hidden">
                        <div className="absolute top-4 left-4 w-2 h-2 rounded-full bg-slate-700"></div>
                        <div className="absolute bottom-4 right-4 w-2 h-2 rounded-full bg-slate-700"></div>
                        
                        <div className="p-6 rounded-full border border-slate-800 bg-slate-900/50 mb-6">
                           <Activity className="w-12 h-12 text-slate-600 opacity-50" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-400 mb-2 font-mono">AWAITING_TELEMETRY</h3>
                        <p className="max-w-sm text-sm">Upload a patient document to the secure array to initiate AI-driven pattern recognition and risk assessment.</p>
                      </div>
                    )}

                    {result && !loading && (() => {
                      const colors = getRiskColor(result.prediction.risk_level);
                      return (
                        <div className="space-y-4">
                          <div className="flex justify-end animate-in fade-in slide-in-from-right-4">
                            <button 
                              onClick={generatePDF}
                              className="bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 font-mono text-sm py-2.5 px-5 rounded-lg flex items-center gap-2 transition-all hover:shadow-[0_0_15px_rgba(6,182,212,0.3)]"
                            >
                              <Download className="w-4 h-4" />
                              EXPORT PROTOCOL TO PDF
                            </button>
                          </div>

                          <div className={`bg-white/5 backdrop-blur-md rounded-3xl border ${colors.border} overflow-hidden ${colors.glow} transition-all duration-500 animate-in fade-in slide-in-from-bottom-8`}>
                            <div className={`p-8 border-b ${colors.border} ${colors.bg} relative overflow-hidden`}>
                              <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.1)_50%)] bg-[length:100%_4px] pointer-events-none opacity-50"></div>
                              
                              <div className="flex items-center justify-between relative z-10">
                                <div>
                                  <p className="text-xs font-bold uppercase tracking-widest mb-2 opacity-80 font-mono text-slate-300">Calculated Threat Level</p>
                                  <h2 className={`text-4xl font-extrabold capitalize flex items-center ${colors.text}`}>
                                    {result.prediction.risk_level === 'Low' ? <CheckCircle className="w-8 h-8 mr-3" /> : <AlertTriangle className="w-8 h-8 mr-3" />}
                                    {result.prediction.risk_level}
                                  </h2>
                                </div>
                                <div className="text-right">
                                  <p className="text-xs font-bold uppercase tracking-widest mb-2 opacity-80 font-mono text-slate-300">Model Confidence</p>
                                  <span className={`text-5xl font-black font-mono ${colors.text}`}>{result.prediction.confidence_score}%</span>
                                </div>
                              </div>
                            </div>

                            <div className="p-8">
                              <div className="mb-8">
                                 <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-3 font-mono flex items-center gap-2">
                                    <Zap className="w-4 h-4 text-cyan-500" /> Primary Diagnostic
                                 </h3>
                                 <div className="bg-[#0f172a] p-5 rounded-xl border border-white/5">
                                    <p className="text-lg text-white font-medium">
                                      {result.prediction.primary_finding}
                                    </p>
                                 </div>
                              </div>

                              <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-4 font-mono">Extracted Bio-Metrics</h3>
                              <div className="grid grid-cols-2 gap-4 mb-8">
                                {Object.entries(result.extracted_metrics).map(([key, value]) => (
                                  <div key={key} className="bg-white/5 p-4 rounded-xl border border-white/5 hover:border-cyan-500/30 transition-colors group">
                                    <p className="text-xs font-mono text-cyan-500 mb-1 opacity-70 uppercase tracking-wider">{key}</p>
                                    <p className="text-lg font-bold text-slate-200 group-hover:text-white transition-colors">{value}</p>
                                  </div>
                                ))}
                              </div>

                              <div className="bg-cyan-500/10 border border-cyan-500/20 p-5 rounded-xl relative overflow-hidden">
                                <div className="absolute left-0 top-0 w-1 h-full bg-cyan-500"></div>
                                <h3 className="text-xs font-bold uppercase tracking-widest text-cyan-400 mb-2 font-mono">Action Protocol</h3>
                                <p className="text-cyan-100/90 font-medium leading-relaxed">{result.recommendation}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                </div>
              </div>
            )}

            {/* CONDITIONAL RENDER: Show New Tabs */}
            {activeTab === 'records' && <PatientRecords history={history} />}
            {activeTab === 'params' && <ModelParams />}

          </div>
        </main>
      </div>
    </>
  );
}

function ScanIcon(props) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 7V5a2 2 0 0 1 2-2h2" /><path d="M17 3h2a2 2 0 0 1 2 2v2" /><path d="M21 17v2a2 2 0 0 1-2 2h-2" /><path d="M7 21H5a2 2 0 0 1-2-2v-2" /><line x1="7" x2="17" y1="12" y2="12" />
    </svg>
  )
}

export default App;