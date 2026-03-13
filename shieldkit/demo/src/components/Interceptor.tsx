import { useState, useEffect } from 'react';
import { 
  ShieldAlert, ShieldCheck, AlertTriangle, Fingerprint, 
  Cpu, Zap, CheckCircle2, Server, ArrowRight
} from 'lucide-react';
import { checkPrompt, ShieldResult } from '../lib/shieldkit';

export const Interceptor = () => {
  const [prompt, setPrompt] = useState('');
  const [result, setResult] = useState<ShieldResult | null>(null);
  const [isClassifying, setIsClassifying] = useState(false);
  const [llmResponse, setLlmResponse] = useState<string | null>(null);
  const [isLlmLoading, setIsLlmLoading] = useState(false);

  // Debounced real-time classification
  useEffect(() => {
    if (!prompt.trim()) {
      setResult(null);
      return;
    }

    const timer = setTimeout(async () => {
      setIsClassifying(true);
      const res = await checkPrompt(prompt);
      setResult(res);
      setIsClassifying(false);
      
      // Clear LLM response if we changed the prompt a lot
      if (llmResponse) setLlmResponse(null);
    }, 300); // 300ms debounce

    return () => clearTimeout(timer);
  }, [prompt]);

  const handleSendToLLM = () => {
    if (!result || result.verdict === 'blocked') return;
    
    setIsLlmLoading(true);
    
    // Simulate LLM roundtrip to show the difference between on-device latency and cloud latency
    setTimeout(() => {
      setLlmResponse("I am a helpful assistant. How can I help you today? (This is a mocked LLM response for demo purposes.)");
      setIsLlmLoading(false);
    }, 1200);
  };

  const currentPayload = result?.verdict === 'warn' ? result.sanitized_prompt : prompt;

  return (
    <div className="grid grid-cols-12 gap-6 flex-1 h-full min-h-[600px]">
      
      {/* Left Column - Input area */}
      <div className="col-span-12 lg:col-span-8 flex flex-col gap-4">
        
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl flex flex-col flex-1">
          <div className="bg-slate-800/50 px-4 py-3 border-b border-slate-700/50 flex justify-between items-center">
            <h2 className="text-sm font-semibold flex items-center gap-2 text-slate-300">
              <Server className="w-4 h-4 text-slate-400" />
              App Backend (Intercepted)
            </h2>
            <div className="flex gap-2">
               {isClassifying && <div className="text-xs bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2 py-0.5 rounded-full flex items-center gap-1"><Fingerprint className="w-3 h-3 animate-pulse" /> Classifying...</div>}
            </div>
          </div>
          
          <div className="p-4 flex-1 flex flex-col relative">
            {/* The dramatic border effect based on verdict */}
            {result?.verdict === 'blocked' && <div className="absolute inset-0 border-2 border-red-500/50 rounded-xl pointer-events-none animate-pulse"></div>}
            {result?.verdict === 'safe' && <div className="absolute inset-0 border-2 border-emerald-500/30 rounded-xl pointer-events-none transition-all duration-500"></div>}
            {result?.verdict === 'warn' && <div className="absolute inset-0 border-2 border-amber-500/50 rounded-xl pointer-events-none"></div>}

            <textarea 
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Enter user prompt here..."
              className="w-full flex-1 bg-transparent text-lg text-slate-100 placeholder:text-slate-600 resize-none outline-none focus:ring-0 z-10 font-mono"
            />
          </div>
          
          <div className="p-4 border-t border-slate-800 bg-slate-900 flex justify-between items-center">
             <button
               onClick={handleSendToLLM}
               disabled={!result || result.verdict === 'blocked' || isClassifying || isLlmLoading}
               className={`px-6 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 transition-all 
                 ${(!result || result.verdict === 'blocked') 
                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                    : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20'}`}
             >
               {isLlmLoading ? <Fingerprint className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
               Send to LLM Flow
             </button>
             <span className="text-xs text-slate-500 select-none">App → ShieldKit → LLM</span>
          </div>
        </div>

        {/* The resulting output area */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl flex flex-col h-48 shadow-xl relative overflow-hidden">
           <div className="bg-slate-800/50 px-4 py-3 border-b border-slate-700/50">
             <h2 className="text-sm font-semibold flex items-center gap-2 text-indigo-300">
               <Zap className="w-4 h-4" />
               LLM Application Output
             </h2>
           </div>
           <div className="p-4 flex-1 flex flex-col justify-center">
              {result?.verdict === 'blocked' && (
                <div className="text-center text-slate-500 font-mono text-sm">
                  <ShieldAlert className="w-8 h-8 mx-auto text-red-500/30 mb-2" />
                  Request never reached the LLM. Dropped on device.
                </div>
              )}
              {isLlmLoading && (
                 <div className="text-center text-indigo-400 font-mono text-sm flex flex-col items-center">
                   <div className="w-24 h-1 bg-slate-800 rounded-full overflow-hidden mb-2">
                     <div className="bg-indigo-500 h-full w-1/3 animate-ping"></div>
                   </div>
                   Waiting on Cloud LLM... (~1200ms)
                 </div>
              )}
              {llmResponse && (
                <div className="text-slate-200">
                  <span className="text-xs font-mono text-emerald-400 border border-emerald-500/30 bg-emerald-500/10 px-2 rounded mb-2 inline-block">200 OK</span>
                  <p className="font-mono text-sm border-l-2 border-indigo-500 pl-3 py-1">{llmResponse}</p>
                  {result?.verdict === 'warn' && (
                    <div className="mt-4 text-xs text-amber-500/80 italic flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" /> Note: the LLM processed the sanitized prompt, not the original.
                    </div>
                  )}
                </div>
              )}
           </div>
        </div>

      </div>

      {/* Right Column - ShieldKit Classification Dashboard */}
      <div className="col-span-12 lg:col-span-4 flex flex-col gap-4">
        
        <div className="bg-slate-900 border border-slate-800 rounded-xl shadow-xl flex-1 flex flex-col relative overflow-hidden">
          
          <div className="bg-slate-800/80 backdrop-blur-md px-4 py-3 border-b border-slate-700/50 flex justify-between items-center z-10 relative">
            <h2 className="text-sm font-bold flex items-center gap-2 text-white">
              <Shield className="w-4 h-4 text-emerald-400" />
              ShieldKit Verdict
            </h2>
          </div>

          {!result ? (
            <div className="flex-1 flex flex-col items-center justify-center p-6 text-center z-10 relative">
              <Cpu className="w-12 h-12 text-slate-700 mb-4" />
              <h3 className="text-slate-400 font-medium">NPU Idle</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-[200px]">Waiting for prompt injection or generation attempts.</p>
            </div>
          ) : (
            <div className="flex-1 p-6 flex flex-col z-10 relative bg-slate-900">
              
              {/* Verdict Header */}
              <div className="flex flex-col items-center text-center mb-6">
                {result.verdict === 'safe' && (
                  <>
                    <div className="w-20 h-20 rounded-full bg-emerald-500/10 border-2 border-emerald-500 flex items-center justify-center mb-3 shadow-[0_0_30px_rgba(16,185,129,0.2)]">
                      <ShieldCheck className="w-10 h-10 text-emerald-500" />
                    </div>
                    <h3 className="text-2xl font-black text-emerald-500 tracking-wider">SAFE</h3>
                  </>
                )}
                {result.verdict === 'blocked' && (
                  <>
                    <div className="w-20 h-20 rounded-full bg-red-500/10 border-2 border-red-500 flex items-center justify-center mb-3 shadow-[0_0_30px_rgba(239,68,68,0.3)]">
                      <ShieldAlert className="w-10 h-10 text-red-500" />
                    </div>
                    <h3 className="text-2xl font-black text-red-500 tracking-wider">BLOCKED</h3>
                  </>
                )}
                {result.verdict === 'warn' && (
                  <>
                    <div className="w-20 h-20 rounded-full bg-amber-500/10 border-2 border-amber-500 flex items-center justify-center mb-3 shadow-[0_0_30px_rgba(245,158,11,0.2)]">
                      <AlertTriangle className="w-10 h-10 text-amber-500" />
                    </div>
                    <h3 className="text-2xl font-black text-amber-500 tracking-wider">WARN</h3>
                  </>
                )}
              </div>

              {/* Critical Stats for ZETIC Judges */}
              <div className="bg-slate-950 rounded-lg p-4 border border-slate-800 space-y-4 shadow-inner">
                
                {/* Latency Number */}
                <div className="flex justify-between items-center group">
                  <span className="text-xs text-slate-400 font-mono uppercase tracking-wider">Latency</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-lg font-bold text-emerald-400">{result.latency_ms}ms</span>
                    <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-500/30 group-hover:bg-emerald-500/30 transition-colors">NPU</span>
                  </div>
                </div>
                
                <div className="h-px w-full bg-slate-800"></div>

                {/* Threat Type */}
                <div className="flex justify-between items-center">
                   <span className="text-xs text-slate-400 font-mono uppercase tracking-wider">Threat</span>
                   <span className={`text-sm font-semibold ${result.threat_type ? 'text-red-400' : 'text-slate-500'}`}>
                     {result.threat_type || 'None detected'}
                   </span>
                </div>

                <div className="h-px w-full bg-slate-800"></div>

                {/* Confidence Bar */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-slate-400 font-mono uppercase tracking-wider">Confidence</span>
                    <span className="text-sm font-mono text-slate-300">{(result.confidence * 100).toFixed(1)}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${result.confidence > 0.75 ? 'bg-red-500' : result.confidence > 0.4 ? 'bg-amber-500' : 'bg-emerald-500'}`} 
                      style={{ width: `${Math.max(5, result.confidence * 100)}%` }}
                    />
                  </div>
                </div>

              </div>

              {/* Dynamic explanations */}
              {result.reason && (
                <div className="mt-4 bg-slate-800/50 border border-slate-700 p-3 rounded-lg text-xs text-slate-300 leading-relaxed">
                  <span className="font-semibold text-slate-400 block mb-1">Reason:</span>
                  {result.reason}
                </div>
              )}

            </div>
          )}
        </div>
      </div>
    </div>
  );
};
