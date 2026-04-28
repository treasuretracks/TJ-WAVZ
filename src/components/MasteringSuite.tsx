import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Activity, 
  Zap, 
  Sliders, 
  Wand2, 
  Waves, 
  Volume2, 
  Lock, 
  Unlock, 
  ChevronRight,
  Maximize2,
  TrendingUp
} from 'lucide-react';
import { cn } from '../lib/utils';
import { Effect } from '../types';

interface MasteringSuiteProps {
  onClose: () => void;
  masterTrack: any;
  onUpdateMasterEffect: (effectId: string, param: string, value: number) => void;
}

const VUMeter: React.FC<{ value: number, label: string }> = ({ value, label }) => {
  const segments = 20;
  const activeSegments = Math.round((value + 60) / 60 * segments);
  
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="h-64 w-6 bg-black rounded-lg p-1 flex flex-col-reverse gap-0.5 border border-white/5 shadow-inner">
        {[...Array(segments)].map((_, i) => {
          const isActive = i < activeSegments;
          let color = "bg-emerald-500/10";
          if (isActive) {
            if (i > segments * 0.85) color = "bg-[#FF5722] shadow-[0_0_8px_#FF5722]";
            else if (i > segments * 0.6) color = "bg-yellow-400 shadow-[0_0_8px_rgb(250,204,21)]";
            else color = "bg-[#00E5FF] shadow-[0_0_8px_#00E5FF]";
          }
          return <div key={i} className={cn("w-full flex-1 rounded-sm transition-all duration-100", color)} />;
        })}
      </div>
      <span className="text-[8px] font-black uppercase text-zinc-600 tracking-tighter">{label}</span>
    </div>
  );
};

export const MasteringSuite: React.FC<MasteringSuiteProps> = ({ onClose, masterTrack, onUpdateMasterEffect }) => {
  const [isLocked, setIsLocked] = useState(false);
  const [activeModule, setActiveModule] = useState('EQ');
  const [masterVolume, setMasterVolume] = useState(0);

  const modules = [
    { id: 'EQ', name: 'Linear EQ', icon: Waves, color: 'text-cyan-400' },
    { id: 'Comp', name: 'Multiband', icon: Activity, color: 'text-orange-400' },
    { id: 'Image', name: 'Imager', icon: Maximize2, color: 'text-purple-400' },
    { id: 'Limit', name: 'Pro Limiter', icon: TrendingUp, color: 'text-red-400' }
  ];

  return (
    <div className="flex flex-col h-full bg-[#121212] overflow-hidden text-zinc-300 font-sans border border-white/5 shadow-2xl rounded-xl">
      {/* High-Resolution Mastering Top Strip */}
      <div className="h-48 flex items-center justify-between px-10 bg-gradient-to-b from-black/40 to-transparent border-b border-black/40">
        
        {/* Left Side: Meters */}
        <div className="flex gap-8 items-center bg-black/20 p-4 rounded-2xl border border-white/5">
          <div className="flex gap-2">
            <VUMeter value={-12 + Math.random() * 4} label="L" />
            <VUMeter value={-14 + Math.random() * 4} label="R" />
          </div>
          <div className="flex flex-col gap-2">
             <div className="text-[10px] font-black uppercase text-zinc-600 tracking-widest text-center px-2">Integrated LUFS</div>
             <div className="bg-black/60 px-4 py-3 rounded-xl border border-cyan-500/20 text-center">
                <span className="text-2xl font-black text-[#00E5FF] font-mono tracking-tighter">-14.2</span>
             </div>
             <div className="grid grid-cols-2 gap-2">
                <div className="bg-black/40 p-2 rounded-lg text-center">
                   <div className="text-[7px] font-black text-zinc-700 uppercase">Short</div>
                   <div className="text-xs font-bold text-white">-12.8</div>
                </div>
                <div className="bg-black/40 p-2 rounded-lg text-center">
                   <div className="text-[7px] font-black text-zinc-700 uppercase">Range</div>
                   <div className="text-xs font-bold text-white">4.2</div>
                </div>
             </div>
          </div>
        </div>

        {/* Center: The Big Knob */}
        <div className="relative group">
           <div className="flex flex-col items-center gap-4">
              <div className="relative w-36 h-36">
                 {/* Radial Track */}
                 <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="4" />
                    <circle cx="50" cy="50" r="45" fill="none" stroke="#00E5FF" strokeWidth="4" strokeDasharray="283" strokeDashoffset={283 - (masterVolume + 60) / 66 * 283} className="transition-all duration-300" />
                 </svg>
                 {/* The Knob */}
                 <div className="absolute inset-0 m-auto w-28 h-28 rounded-full bg-zinc-900 border-4 border-zinc-800 shadow-[0_10px_40px_rgba(0,0,0,0.8),inset_0_2px_4px_rgba(255,255,255,0.1)] flex items-center justify-center cursor-pointer active:scale-95 transition-transform overflow-hidden relative group">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.05),transparent)] pointer-events-none" />
                    <div className="w-full h-full absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/brushed-alum.png')]" />
                    <div 
                      className="w-1.5 h-6 bg-[#00E5FF] rounded-full shadow-[0_0_15px_#00E5FF] origin-bottom absolute"
                      style={{ transform: `rotate(${(masterVolume + 60) / 66 * 300 - 150}deg) translateY(-24px)` }}
                    />
                 </div>
              </div>
              <div className="text-center">
                 <div className="text-[10px] font-black uppercase text-zinc-600 tracking-[0.4em] mb-1">Master Output</div>
                 <div className="text-lg font-black text-white font-mono">{masterVolume.toFixed(1)} <span className="text-[10px] opacity-40">dB</span></div>
              </div>
           </div>
        </div>

        {/* Right Side: Quick Stats & Controls */}
        <div className="flex flex-col gap-6 items-end">
           <div className="flex gap-3">
              <button onClick={() => setIsLocked(!isLocked)} className={cn("p-4 rounded-2xl transition-all border", isLocked ? "bg-red-500/10 border-red-500/40 text-red-500" : "bg-white/5 border-transparent text-zinc-500 hover:text-white")}>
                {isLocked ? <Lock className="w-6 h-6" /> : <Unlock className="w-6 h-6" />}
              </button>
              <button onClick={onClose} className="p-4 rounded-2xl bg-white/5 border border-transparent text-zinc-500 hover:text-white transition-all">
                <Maximize2 className="w-6 h-6" />
              </button>
           </div>
           <div className="bg-black/40 border border-white/5 p-6 rounded-3xl flex items-center gap-10">
              <div className="text-center">
                 <div className="text-[8px] font-black text-cyan-500 uppercase tracking-widest mb-1">Peak Hold</div>
                 <div className="text-xl font-black text-white">-0.1</div>
              </div>
              <div className="w-px h-10 bg-white/10" />
              <div className="text-center">
                 <div className="text-[8px] font-black text-[#FF5722] uppercase tracking-widest mb-1">Reduction</div>
                 <div className="text-xl font-black text-white">-2.4</div>
              </div>
           </div>
        </div>
      </div>

      {/* Signal Flow Breadcrumbs */}
      <div className="h-20 bg-black/20 flex items-center px-10 gap-2 overflow-x-auto custom-scrollbar no-scrollbar scroll-smooth">
         {modules.map((m, idx) => (
           <React.Fragment key={m.id}>
             <button 
               onClick={() => setActiveModule(m.id)}
               className={cn(
                 "flex items-center gap-3 px-6 py-3 rounded-xl transition-all duration-300 border flex-shrink-0 group",
                 activeModule === m.id ? "bg-white/5 border-white/10 shadow-lg" : "hover:bg-white/5 border-transparent"
               )}
             >
                <m.icon className={cn("w-4 h-4", activeModule === m.id ? m.color : "text-zinc-600 transition-colors group-hover:text-zinc-400")} />
                <span className={cn("text-xs font-black uppercase tracking-widest", activeModule === m.id ? "text-white" : "text-zinc-700")}>{m.name}</span>
             </button>
             {idx < modules.length - 1 && <ChevronRight className="w-4 h-4 text-zinc-800 flex-shrink-0" />}
           </React.Fragment>
         ))}
         <div className="ml-auto flex items-center gap-4">
            <button className="px-5 py-2 rounded-lg bg-cyan-600/10 border border-cyan-500/20 text-[10px] font-black uppercase text-cyan-400 tracking-widest hover:bg-cyan-600/20 transition-all">A/B Compare</button>
         </div>
      </div>

      {/* Main Focus Panel */}
      <div className="flex-1 bg-black/40 p-10 flex items-center justify-center">
         {activeModule === 'EQ' && (
           <div className="w-full max-w-5xl h-full flex flex-col gap-8">
              <div className="flex-1 bg-[#0d0d0d] rounded-3xl border border-white/5 relative overflow-hidden group">
                 {/* Frequency Grid */}
                 <div className="absolute inset-0 grid grid-cols-12 grid-rows-6 pointer-events-none">
                    {[...Array(12)].map((_, i) => <div key={i} className="border-r border-white/5" />)}
                 </div>
                 <div className="absolute inset-0 flex items-center justify-around px-10">
                    <motion.div 
                      className="w-full h-full opacity-20"
                      initial={{ scaleY: 0 }}
                      animate={{ scaleY: 1 }}
                    >
                       <svg className="w-full h-full" viewBox="0 0 1000 400">
                          <path 
                            d="M0,200 Q100,150 250,180 T500,220 T750,160 T1000,200" 
                            fill="none" 
                            stroke="#00E5FF" 
                            strokeWidth="3"
                            className="drop-shadow-[0_0_8px_#00E5FF]"
                          />
                          <path 
                             d="M0,200 Q100,150 250,180 T500,220 T750,160 T1000,200 L1000,400 L0,400 Z" 
                             fill="url(#eq-gradient)"
                          />
                          <defs>
                             <linearGradient id="eq-gradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#00E5FF" stopOpacity="0.2" />
                                <stop offset="100%" stopColor="#00E5FF" stopOpacity="0" />
                             </linearGradient>
                          </defs>
                       </svg>
                    </motion.div>
                 </div>
                 {/* Interactive Nodes */}
                 <div className="absolute inset-0 p-10">
                    <div className="w-4 h-4 bg-white rounded-full absolute left-[20%] top-[40%] shadow-[0_0_15px_white] cursor-grab active:scale-125 transition-transform" />
                    <div className="w-4 h-4 bg-cyan-400 rounded-full absolute left-[50%] top-[55%] shadow-[0_0_15px_#00E5FF] cursor-grab active:scale-125 transition-transform" />
                    <div className="w-4 h-4 bg-orange-400 rounded-full absolute left-[80%] top-[35%] shadow-[0_0_15px_#FF5722] cursor-grab active:scale-125 transition-transform" />
                 </div>
              </div>
              <div className="grid grid-cols-4 gap-6 shrink-0">
                 {['Low', 'Mid', 'Hi-Mid', 'High'].map(band => (
                    <div key={band} className="p-4 rounded-2xl bg-black/60 border border-white/5 space-y-4">
                       <div className="text-[10px] font-black uppercase text-zinc-600 tracking-widest">{band} Band</div>
                       <div className="flex gap-4">
                          <div className="flex-1 space-y-2">
                             <div className="text-[8px] font-black text-zinc-800 uppercase">Gain</div>
                             <div className="h-1 bg-zinc-900 rounded-full overflow-hidden flex items-center">
                                <div className="h-full bg-cyan-600 w-1/2" />
                             </div>
                          </div>
                          <div className="flex-1 space-y-2">
                             <div className="text-[8px] font-black text-zinc-800 uppercase">Freq</div>
                             <div className="h-1 bg-zinc-900 rounded-full overflow-hidden flex items-center">
                                <div className="h-full bg-orange-600 w-3/4" />
                             </div>
                          </div>
                       </div>
                    </div>
                 ))}
              </div>
           </div>
         )}
         {activeModule !== 'EQ' && (
            <div className="flex flex-col items-center gap-6 opacity-40">
               <div className="w-20 h-20 rounded-full border-4 border-dashed border-white/10 flex items-center justify-center">
                  <Activity className="w-10 h-10 text-zinc-800" />
               </div>
               <span className="text-[10px] font-black uppercase tracking-[0.5em] text-zinc-800">Module Optimization in Progress</span>
            </div>
         )}
      </div>

      {/* Bottom Status Branding */}
      <div className="h-12 bg-black px-10 flex items-center justify-between border-t border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-cyan-500 shadow-[0_0_8px_#00E5FF]" />
          <span className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Mastering Engine: High Fidelity Mode</span>
        </div>
        <div className="flex items-center gap-6">
           <div className="flex gap-1">
              {[...Array(5)].map((_, i) => <div key={i} className="w-1 h-3 rounded-sm bg-zinc-900" />)}
           </div>
           <span className="text-[9px] font-black text-zinc-700 tracking-[0.2em] uppercase italic">Designed for TJ WAVZ</span>
        </div>
      </div>
    </div>
  );
};
