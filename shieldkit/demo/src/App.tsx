import { useState } from 'react'
import { Shield, Activity, Code, ShieldAlert, CheckCircle2 } from 'lucide-react'
import { Interceptor } from './components/Interceptor'
import { ThreatLog } from './components/ThreatLog'
import { Playground } from './components/Playground'

export type TabType = 'interceptor' | 'log' | 'playground'

function App() {
  const [activeTab, setActiveTab] = useState<TabType>('interceptor')

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans flex flex-col">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-500/10 p-2 rounded-lg border border-emerald-500/20">
              <Shield className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                ShieldKit
                <span className="text-xs font-mono bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-500/30">v1.0.0</span>
              </h1>
              <p className="text-xs text-slate-400">On-Device LLM Security by ZETIC.ai</p>
            </div>
          </div>
          
          <div className="flex bg-slate-800/50 p-1 rounded-lg border border-slate-700/50">
            <button 
              onClick={() => setActiveTab('interceptor')}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'interceptor' ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
            >
              <Activity className="w-4 h-4" />
              Live Interceptor
            </button>
            <button 
              onClick={() => setActiveTab('log')}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'log' ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
            >
              <ShieldAlert className="w-4 h-4" />
              Threat Log
            </button>
            <button 
              onClick={() => setActiveTab('playground')}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'playground' ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
            >
              <Code className="w-4 h-4" />
              SDK Playground
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl w-full mx-auto p-6 flex flex-col">
        {activeTab === 'interceptor' && <Interceptor />}
        {activeTab === 'log' && <ThreatLog />}
        {activeTab === 'playground' && <Playground />}
      </main>
    </div>
  )
}

export default App
