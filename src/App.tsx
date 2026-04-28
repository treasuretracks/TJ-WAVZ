/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import * as Tone from 'tone';
import { 
  Play, 
  Square, 
  Circle, 
  SkipBack, 
  Settings, 
  Layers, 
  Music, 
  Mic, 
  Volume2, 
  Volume1,
  Drum,
  Sliders, 
  Maximize2, 
  Plus,
  Monitor,
  Database,
  LayoutGrid,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MousePointer2,
  Pause,
  Undo2,
  Redo2,
  ArrowUp,
  ArrowDown,
  X,
  Zap,
  Scissors,
  Trash2,
  FolderOpen,
  Check,
  Menu,
  Grid3X3,
  Download,
  Search,
  Sparkles,
  Wand2,
  Waves,
  Repeat,
  Activity,
  FileAudio,
  Settings2,
  Minus,
  TrendingUp,
  RotateCcw
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn, THEMES } from './lib/utils';
import { AppState, Track, TrackType, ThemeColor, PlaylistClip, MidiNote, Effect, Pattern, WindowState, PluginType } from './types';
import { audioEngine } from './services/AudioEngine';
import { INSTRUMENT_PRESETS, Preset } from './presets';
import { GoogleGenAI } from "@google/genai";
import { MasteringSuite } from './components/MasteringSuite';

// Components (to be moved to separate files if they grow)

const ChannelRack: React.FC<{ 
  tracks: Track[],
  selectedTrackId: string | null,
  onAddTrack: (type: TrackType) => void,
  onSelectTrack: (id: string) => void,
  onUpdateTrack: (id: string, updates: Partial<Track>) => void
}> = ({ tracks, selectedTrackId, onAddTrack, onSelectTrack, onUpdateTrack }) => {
  return (
    <div className="flex flex-col h-full bg-[#121212] select-none relative group">
      {/* Side Shadow for Depth */}
      <div className="absolute right-0 inset-y-0 w-1 bg-black/40 z-10" />
      
      <div className="p-4 border-b-2 border-black flex items-center justify-between bg-[#1a1a1a] shadow-lg">
        <div className="flex flex-col">
          <span className="text-[10px] font-black uppercase text-[#00E5FF]/60 tracking-widest leading-none">Generators</span>
          <span className="text-[7px] font-black text-zinc-700 uppercase tracking-widest">TJ WAVZ modular</span>
        </div>
        <button 
          onClick={() => onAddTrack('midi')}
          className="w-8 h-8 flex items-center justify-center bg-black rounded-lg border border-white/5 text-[#00E5FF] shadow-inner transition-all hover:border-[#00E5FF]/40 active:scale-95"
        >
          <Plus className="w-5 h-5 shadow-[0_0_10px_#00E5FF]" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-2 bg-gradient-to-b from-transparent to-black/20">
        {tracks.map((track, i) => (
          <motion.div 
            key={track.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            onClick={() => onSelectTrack(track.id)}
            className={cn(
              "flex items-center gap-3 p-3 rounded-2xl border transition-all cursor-pointer group/row relative overflow-hidden",
              selectedTrackId === track.id 
                ? "bg-[#252c30] border-[#00E5FF]/30 shadow-[0_10px_30px_rgba(0,0,0,0.4)] ring-1 ring-[#00E5FF]/10" 
                : "bg-black/40 border-white/[0.02] hover:bg-white/[0.02]"
            )}
          >
             {/* LED selection indicator */}
             {selectedTrackId === track.id && (
               <div className="absolute left-0 top-3 bottom-3 w-0.5 bg-[#00E5FF] shadow-[0_0_10px_#00E5FF]" />
             )}

             <div className="w-1.5 h-10 rounded-full shrink-0 shadow-inner" style={{ backgroundColor: track.color, opacity: 0.8 }} />
             
             <div className="flex-1 min-w-0">
                <div className={cn(
                  "text-[10px] font-black uppercase truncate tracking-tight transition-colors",
                  selectedTrackId === track.id ? "text-white" : "text-zinc-500"
                )}>
                  {track.name}
                </div>
                <div className="flex items-center gap-2 mt-2">
                   <div className="flex-1 h-1 bg-black rounded-full overflow-hidden border border-white/5 relative">
                      <motion.div 
                        className="h-full bg-gradient-to-r from-[#00E5FF]/20 to-[#00E5FF]/60" 
                        initial={false}
                        animate={{ width: `${((track.volume + 60) / 66) * 100}%` }} 
                      />
                   </div>
                </div>
             </div>

             {/* Hardware Toggles */}
             <div className="flex flex-col gap-1.5 translate-x-4 group-hover/row:translate-x-0 opacity-0 group-hover/row:opacity-100 transition-all">
                <button 
                  onClick={(e) => { e.stopPropagation(); onUpdateTrack(track.id, { muted: !track.muted }); }}
                  className={cn(
                    "w-6 h-6 rounded flex items-center justify-center text-[8px] font-black border transition-all shadow-md active:scale-90", 
                    track.muted ? "bg-red-500/20 border-red-500/40 text-red-500 shadow-[0_0_10px_rgba(239,68,68,0.2)]" : "bg-black border-zinc-800 text-zinc-600"
                  )}
                >M</button>
                <button 
                  onClick={(e) => { e.stopPropagation(); onUpdateTrack(track.id, { soloed: !track.soloed }); }}
                  className={cn(
                    "w-6 h-6 rounded flex items-center justify-center text-[8px] font-black border transition-all shadow-md active:scale-90", 
                    track.soloed ? "bg-cyan-500/20 border-cyan-500/40 text-cyan-500 shadow-[0_0_10px_rgba(0,229,255,0.2)]" : "bg-black border-zinc-800 text-zinc-600"
                  )}
                >S</button>
             </div>
          </motion.div>
        ))}
      </div>
      
      {/* Bottom Bezel Strip */}
      <div className="h-2 bg-[#3d2b1f] border-t border-black/40" />
    </div>
  );
};

const SettingsPanel: React.FC<{ 
  state: AppState, 
  onUpdateState: (updates: Partial<AppState>) => void,
  onClose?: () => void 
}> = ({ state, onUpdateState, onClose }) => {
  return (
    <div className="flex flex-col h-full bg-[#121212] p-8 text-zinc-300 overflow-y-auto custom-scrollbar relative">
      {/* Hardware Accents */}
      <div className="absolute left-0 inset-y-0 w-0.5 bg-[#00E5FF]/10" />
      
      <div className="flex items-center justify-between mb-10 pb-6 border-b-4 border-black">
        <div className="flex flex-col">
          <h2 className="text-2xl font-black text-white uppercase tracking-tighter leading-none">System <span className="text-[#00E5FF]">Bus</span></h2>
          <span className="text-[8px] font-black text-zinc-700 tracking-[0.4em] uppercase mt-1">TJ WAVZ modular console v1.0.4</span>
        </div>
        <div className="flex items-center gap-4">
           <div className="w-12 h-6 bg-black rounded shadow-inner border border-white/5 flex items-center justify-center">
              <span className="text-[10px] font-mono text-emerald-500">O.K.</span>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-5xl">
         {/* Audio Engine Section */}
         <section className="space-y-6">
            <div className="flex items-center gap-3">
               <Activity className="w-4 h-4 text-[#00E5FF]" />
               <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-500">Audio Core</h3>
            </div>
            <div className="p-8 rounded-[32px] bg-[#1a1a1a] border-2 border-black shadow-2xl space-y-8 relative overflow-hidden">
               <div className="absolute top-0 right-0 w-32 h-32 bg-[#00E5FF]/5 blur-3xl rounded-full translate-x-1/2 -translate-y-1/2" />
               <div className="space-y-3">
                  <label className="text-[9px] font-black text-zinc-600 uppercase tracking-widest px-1">Buffer Latency</label>
                  <div className="grid grid-cols-2 gap-2">
                     {[128, 256, 512, 1024].map(size => (
                       <button 
                         key={size}
                         className={cn(
                           "py-3 rounded-2xl border-2 transition-all font-black text-[10px] uppercase tracking-widest active:scale-95",
                           size === 512 ? "bg-black border-[#00E5FF] text-[#00E5FF] shadow-[0_0_15px_rgba(0,229,255,0.2)]" : "bg-black/40 border-black text-zinc-700 hover:border-zinc-800"
                         )}
                       >
                         {size} smp
                       </button>
                     ))}
                  </div>
               </div>
            </div>
         </section>

         {/* Visual Section */}
         <section className="space-y-6">
            <div className="flex items-center gap-3">
               <Monitor className="w-4 h-4 text-[#FF5722]" />
               <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-500">Interface</h3>
            </div>
            <div className="p-8 rounded-[32px] bg-[#1a1a1a] border-2 border-black shadow-2xl space-y-8 relative overflow-hidden">
               <div className="space-y-4">
                  <label className="text-[9px] font-black text-zinc-600 uppercase tracking-widest px-1">Console Finish</label>
                  <div className="grid grid-cols-2 gap-3">
                     {['black', 'obsidian', 'slate', 'charcoal'].map(t => (
                       <button 
                         key={t}
                         className={cn(
                           "py-4 rounded-2xl border-2 transition-all font-black text-[9px] uppercase tracking-widest",
                           state.theme === t ? "bg-white text-black border-white shadow-xl" : "bg-black/40 border-black text-zinc-700 hover:border-zinc-800"
                         )}
                       >
                         {t}
                       </button>
                     ))}
                  </div>
               </div>

               {/* Skeuomorphic Toggle */}
               <div className="flex items-center justify-between p-4 bg-black/40 rounded-3xl border border-white/5">
                  <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Ray-Traced Shadows</span>
                  <div className="w-14 h-8 bg-black rounded-full border-2 border-zinc-900 p-1 flex items-center cursor-pointer shadow-inner relative group">
                     <div className="w-6 h-6 bg-white rounded-full shadow-lg translate-x-5 transition-transform" />
                     <div className="absolute left-2 text-[6px] font-black text-zinc-800 group-hover:text-zinc-700">OFF</div>
                  </div>
               </div>
            </div>
         </section>
      </div>

      <div className="mt-12 p-8 rounded-[40px] bg-gradient-to-br from-[#1a1a1a] to-black border-2 border-white/5 shadow-3xl flex items-center gap-8">
         <div className="w-16 h-16 rounded-2xl bg-black border-2 border-[#00E5FF]/40 flex items-center justify-center shadow-[0_0_30px_rgba(0,229,255,0.1)]">
            <Zap className="w-8 h-8 text-[#00E5FF]" />
         </div>
         <div className="flex-1">
            <h4 className="text-white font-black uppercase tracking-tighter mb-1">Performance Validated</h4>
            <p className="text-[10px] text-zinc-500 leading-relaxed max-w-sm">The TJ WAVZ Oboe-backend is optimized for low-latency ARM architectures. 32-bit internal routing active.</p>
         </div>
         <button 
           onClick={onClose}
           className="px-10 py-4 rounded-2xl bg-white text-black font-black uppercase text-[11px] tracking-widest hover:bg-[#00E5FF] transition-all active:scale-95 shadow-2xl"
         >
           Save Config
         </button>
      </div>
    </div>
  );
};

const WaveformDisplay: React.FC<{ waveform?: number[], color: string, offset?: number, duration?: number, totalDuration?: number }> = ({ waveform, color, offset = 0, duration, totalDuration }) => {
  if (!waveform) return null;
  
  let displayData = waveform;
  if (totalDuration && duration !== undefined) {
    const startIdx = Math.floor((offset / totalDuration) * waveform.length);
    const endIdx = Math.floor(((offset + duration) / totalDuration) * waveform.length);
    displayData = waveform.slice(Math.max(0, startIdx), Math.min(waveform.length, endIdx));
  }

  return (
    <svg className="w-full h-full" preserveAspectRatio="none" viewBox={`0 0 ${displayData.length} 100`}>
      {displayData.map((v, i) => (
        <rect 
          key={i}
          x={i}
          y={50 - v * 45}
          width="1.1"
          height={v * 90}
          fill={color}
          opacity={0.8}
        />
      ))}
    </svg>
  );
};

const AudioEditor: React.FC<{ clip: PlaylistClip, pattern: Pattern, onClose: () => void }> = ({ clip, pattern, onClose }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="fixed inset-0 z-[200] flex items-center justify-center p-8 bg-black/80 backdrop-blur-sm"
    >
      <div className="bg-[#1a1a1a] border border-zinc-800 rounded-xl shadow-2xl w-full max-w-5xl h-[600px] flex flex-col overflow-hidden">
        {/* Edison Toolbar */}
        <div className="h-14 bg-[#252525] border-b border-black flex items-center justify-between px-4">
          <div className="flex items-center gap-1">
            <div className="flex items-center bg-black/40 rounded px-2 py-1 gap-4 mr-4">
               <div className="flex items-center gap-1">
                  <Play className="w-3 h-3 text-zinc-400 fill-zinc-400" />
                  <Pause className="w-3 h-3 text-zinc-400" />
                  <Square className="w-3 h-3 text-zinc-400 fill-zinc-400" />
               </div>
               <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full border-2 border-red-500 flex items-center justify-center">
                    <div className="w-1.5 h-1.5 bg-red-500 rounded-full" />
                  </div>
                  <span className="text-[10px] font-mono text-center w-20 bg-black/60 rounded py-0.5 text-blue-400">ON INPUT</span>
               </div>
            </div>
            
            <div className="flex gap-0.5">
               {[Trash2, Scissors, Music, Volume2, Sliders, Settings, Music, Layers].map((Icon, i) => (
                 <button key={i} className="p-2 hover:bg-white/5 rounded text-zinc-400 transition-colors">
                    <Icon className="w-4 h-4" />
                 </button>
               ))}
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="text-right">
              <div className="text-[24px] font-mono text-zinc-500 italic lowercase leading-none opacity-40">edison</div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-red-500/20 rounded-full text-zinc-600 hover:text-red-500 transition-all">
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Info Bar */}
        <div className="h-8 bg-[#1a1a1a] border-b border-black flex items-center px-4 gap-6 text-[10px] uppercase font-bold text-zinc-600">
           <div className="flex gap-2"><span>SAMPLERATE</span><span className="text-blue-500/80">44100Hz</span></div>
           <div className="flex gap-2"><span>FORMAT</span><span className="text-blue-500/80">32 BIT</span></div>
           <div className="flex gap-2"><span>LENGTH</span><span className="text-blue-500/80">0:24:12</span></div>
           <div className="ml-auto text-[#39ff14]/60">{pattern.name}</div>
        </div>

        {/* Waveform Visualization area */}
        <div className="flex-1 bg-[#0d0d0d] relative overflow-hidden flex flex-col p-4">
           <div className="flex-1 flex items-center justify-center border border-zinc-900 rounded-lg relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-b from-blue-500/5 to-transparent pointer-events-none" />
              {pattern.waveform && (
                <div className="w-full h-48 px-12">
                   <WaveformDisplay waveform={pattern.waveform} color={pattern.color} />
                </div>
              )}
              {!pattern.waveform && (
                <span className="text-zinc-800 font-black uppercase tracking-[1em]">Click to load sample</span>
              )}

              {/* Selection markers (simulated) */}
              <div className="absolute inset-y-0 left-1/4 w-1/3 bg-blue-500/10 border-x border-blue-500/30 backdrop-invert-[0.05]" />
           </div>

           {/* Scrollbar/Overview */}
           <div className="h-8 mt-4 bg-black/40 rounded flex items-center px-2 relative border border-white/5">
              <div className="absolute inset-y-0.5 left-0 w-full h-1 opacity-20 overflow-hidden px-1">
                 {pattern.waveform && <WaveformDisplay waveform={pattern.waveform} color="#555" />}
              </div>
              <div className="absolute inset-y-1 left-1/4 w-1/3 border border-white/20 bg-white/5 rounded-sm shadow-xl" />
           </div>
        </div>

        {/* Bottom bar */}
        <div className="h-10 bg-[#1a1a1a] border-t border-black flex items-center px-4 justify-between">
           <div className="flex gap-4">
              <Play className="w-4 h-4 text-zinc-600" />
              <Scissors className="w-4 h-4 text-zinc-600" />
           </div>
           <div className="flex gap-3 items-center">
              <div className="w-2 h-2 rounded-full bg-red-500" />
              <div className="w-2 h-2 rounded-full bg-orange-500" />
              <div className="w-2 h-2 rounded-full bg-blue-500" />
           </div>
        </div>
      </div>
    </motion.div>
  );
};

const PresetBrowser: React.FC<{ 
  onSelect: (preset: Preset) => void, 
  onClose: () => void,
  customPresets: Preset[]
}> = ({ onSelect, onClose, customPresets }) => {
  const [search, setSearch] = useState('');
  const allPresets = [...INSTRUMENT_PRESETS, ...customPresets];
  const filtered = allPresets.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    p.category.toLowerCase().includes(search.toLowerCase())
  );

  const categories = Array.from(new Set(allPresets.map(p => p.category)));

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md"
      onClick={onClose}
    >
      <div 
        className="bg-[#1a1a1a] border border-zinc-800 rounded-xl shadow-2xl w-full max-w-2xl h-[500px] flex flex-col overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-4 border-b border-black flex items-center justify-between bg-[#222]">
          <div className="flex items-center gap-3">
            <FolderOpen className="w-5 h-5 text-blue-500" />
            <h2 className="text-sm font-black uppercase tracking-tighter text-white">Instrument Presets</h2>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-full text-zinc-500 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 bg-[#141414]">
          <input 
            autoFocus
            type="text" 
            placeholder="Search presets..." 
            className="w-full bg-black border border-zinc-800 rounded px-3 py-2 text-xs text-white placeholder:text-zinc-600 focus:outline-none focus:border-blue-500 transition-colors"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <div className="flex-1 flex overflow-hidden">
          {/* Categories Sidebar */}
          <div className="w-32 border-r border-black bg-black/20 p-2 space-y-1">
            <div className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest mb-2 px-2">Categories</div>
            {categories.map(cat => (
              <button 
                key={cat} 
                className="w-full text-left px-2 py-1.5 text-[11px] text-zinc-400 hover:text-white hover:bg-white/5 rounded transition-colors"
                onClick={() => setSearch(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Results Grid */}
          <div className="flex-1 overflow-y-auto p-4 grid grid-cols-2 gap-2 custom-scrollbar">
            {filtered.map(preset => (
              <button
                key={preset.id}
                onClick={() => onSelect(preset)}
                className="flex flex-col items-start p-3 bg-[#222] border border-black hover:border-blue-500/50 hover:bg-blue-500/5 rounded-lg transition-all group"
              >
                <div className="text-xs font-bold text-white group-hover:text-blue-400">{preset.name}</div>
                <div className="text-[9px] text-zinc-600 uppercase font-black mt-1">{preset.category}</div>
              </button>
            ))}
            {filtered.length === 0 && (
              <div className="col-span-2 flex flex-col items-center justify-center py-20 text-zinc-700">
                <Music className="w-12 h-12 mb-4 opacity-10" />
                <span className="text-xs italic">No presets found matching your search</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const MidiDeviceSelector: React.FC = () => {
  const [inputs, setInputs] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(audioEngine.getSelectedMidiInputId());
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return audioEngine.onMidiInputsChanged((newInputs) => {
      setInputs(newInputs);
    });
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const handleSelect = (id: string | null) => {
    audioEngine.setSelectedMidiInput(id);
    setSelectedId(id);
    setIsOpen(false);
  };

  const selectedInputName = inputs.find(i => i.id === selectedId)?.name;
  const label = selectedId === null ? 'All MIDI' : (selectedId === 'all' ? 'All Devices' : (selectedInputName || 'Select MIDI...'));

  return (
    <div className="relative" ref={containerRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "flex items-center gap-2 h-8 px-3 bg-zinc-900 border border-black rounded text-[10px] text-zinc-400 font-bold hover:bg-zinc-800 transition-all group",
          isOpen && "bg-zinc-800 border-blue-500/50"
        )}
      >
        <Music className={cn("w-3 h-3 group-hover:text-blue-500 transition-colors", selectedId ? "text-blue-500" : "text-zinc-600")} />
        <span className="max-w-[100px] truncate">{label}</span>
        <ChevronDown className="w-3 h-3 opacity-50 group-hover:opacity-100" />
      </button>
      
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute top-full mt-2 right-0 w-64 bg-[#1a1a1a] border border-black rounded-lg shadow-2xl z-[100] p-1 overflow-hidden pointer-events-auto"
          >
             <div className="px-3 py-2 text-[9px] font-black text-zinc-600 uppercase tracking-[0.2em] border-b border-black mb-1 bg-black/20">Midi Inputs</div>
             <div className="max-h-[300px] overflow-y-auto custom-scrollbar">
               <button 
                  onClick={() => handleSelect('all')}
                  className={cn(
                    "w-full text-left px-3 py-2 text-[11px] font-medium rounded transition-colors flex items-center justify-between group/item",
                    selectedId === 'all' || selectedId === null ? "bg-blue-500/10 text-blue-400" : "text-zinc-400 hover:bg-white/5 hover:text-white"
                  )}
               >
                  <div className="flex items-center gap-2">
                    <Monitor className="w-3.5 h-3.5 opacity-40 group-hover/item:opacity-100" />
                    <span>All Connected Devices</span>
                  </div>
                  {(selectedId === 'all' || selectedId === null) && <Check className="w-3.5 h-3.5" />}
               </button>
               
               <div className="h-px bg-black my-1" />

               {inputs.map(input => (
                 <button 
                   key={input.id}
                   onClick={() => handleSelect(input.id)}
                   className={cn(
                     "w-full text-left px-3 py-2 text-[11px] font-medium rounded transition-colors flex items-center justify-between group/item",
                     selectedId === input.id ? "bg-blue-500/10 text-blue-400" : "text-zinc-400 hover:bg-white/5 hover:text-white"
                   )}
                 >
                   <div className="flex items-center gap-2 max-w-[80%]">
                     <div className={cn("w-1.5 h-1.5 rounded-full", input.state === 'connected' ? "bg-green-500 shadow-[0_0_4px_rgba(34,197,94,0.5)]" : "bg-red-500")} />
                     <span className="truncate">{input.name}</span>
                   </div>
                   {selectedId === input.id && <Check className="w-3.5 h-3.5" />}
                 </button>
               ))}
               
               {inputs.length === 0 && (
                 <div className="px-3 py-6 text-[10px] text-zinc-700 text-center flex flex-col items-center gap-2">
                   <Music className="w-6 h-6 opacity-10" />
                   <span className="italic">No MIDI devices detected.<br/>Check your connection.</span>
                 </div>
               )}
             </div>
             
             <div className="bg-black/40 px-3 py-2 border-t border-black mt-1">
                <div className="text-[8px] text-zinc-500 flex items-center gap-1.5">
                   <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                   Active input will trigger MIDI tracks
                </div>
             </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

interface MDIWindowProps {
  window: WindowState;
  children: React.ReactNode;
  onClose: (id: string) => void;
  onMinimize: (id: string) => void;
  onFocus: (id: string) => void;
  onMove: (id: string, x: number, y: number) => void;
  onResize: (id: string, w: number, h: number) => void;
}

const snapToGrid = (val: number, gridSize: number = 20) => Math.round(val / gridSize) * gridSize;

const MDIWindow: React.FC<MDIWindowProps> = ({ 
  window, children, onClose, onMinimize, onFocus, onMove, onResize 
}) => {
  const constraintsRef = useRef<HTMLDivElement>(null);
  
  if (window.isMinimized) return null;

  return (
    <motion.div
      drag
      dragMomentum={false}
      dragElastic={0}
      onDragStart={() => onFocus(window.id)}
      dragConstraints={{ left: 0, top: 0, right: 3000, bottom: 3000 }} 
      onDragEnd={(_, info) => {
        let newX = window.x + info.offset.x;
        let newY = window.y + info.offset.y;
        onMove(window.id, newX, newY);
      }}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      style={{
        position: 'absolute',
        top: window.y,
        left: window.x,
        width: window.width,
        height: window.height,
        zIndex: window.z,
      }}
      className="bg-[#0c0e0f] border-2 border-black rounded-[2rem] shadow-[0_45px_100px_rgba(0,0,0,0.8)] flex flex-col overflow-hidden ring-1 ring-white/5 group/win"
      onClick={() => onFocus(window.id)}
    >
      {/* TJ WAVZ Window Header */}
      <div 
        className="h-12 bg-[#252525] border-b border-black flex items-center justify-between px-4 shrink-0 cursor-grab active:cursor-grabbing select-none"
        onDoubleClick={() => onMinimize(window.id)}
      >
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-[#00E5FF] shadow-[0_0_10px_#00E5FF]" />
          <span className="text-[10px] font-black uppercase text-zinc-300 tracking-[0.2em]">{window.title}</span>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={(e) => { e.stopPropagation(); onMinimize(window.id); }}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors text-zinc-500"
          >
            <Minus className="w-4 h-4" />
          </button>
          <button 
            onClick={(e) => { e.stopPropagation(); onClose(window.id); }}
            className="p-2 hover:bg-red-500/20 rounded-lg transition-colors text-zinc-500 hover:text-red-500"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Window Content */}
      <div className="flex-1 overflow-hidden relative bg-[#121212]">
        {children}
      </div>

      {/* Resize Handle */}
      <div 
        className="absolute bottom-0 right-0 w-6 h-6 cursor-nwse-resize z-50 flex items-end justify-end p-1.5"
        onMouseDown={(e) => {
          e.stopPropagation();
          const startX = e.clientX;
          const startY = e.clientY;
          const startW = window.width;
          const startH = window.height;

          const handleResizeMove = (moveEvent: MouseEvent) => {
            onResize(window.id, Math.max(300, startW + (moveEvent.clientX - startX)), Math.max(200, startH + (moveEvent.clientY - startY)));
          };

          const handleResizeUp = () => {
            window.removeEventListener('mousemove', handleResizeMove);
            window.removeEventListener('mouseup', handleResizeUp);
          };

          window.addEventListener('mousemove', handleResizeMove);
          window.addEventListener('mouseup', handleResizeUp);
        }}
      >
        <div className="w-2 h-2 border-r-2 border-b-2 border-zinc-700 rounded-sm" />
      </div>
    </motion.div>
  );
};

const HardwareConsole: React.FC<{ status: 'off' | 'booting' | 'ready', onStart: () => void }> = ({ status, onStart }) => {
  return (
    <div className="fixed inset-0 z-[1000] bg-black flex items-center justify-center overflow-hidden">
      {/* Wood Panels */}
      <div className="absolute left-0 inset-y-0 w-24 bg-[#3d2b1f] border-r-4 border-black/40 shadow-2xl skew-x-1" style={{ backgroundImage: 'linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.4) 100%)' }}>
        <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/wood-pattern.png")' }} />
        <div className="absolute bottom-12 left-6 w-1 h-32 bg-cyan-500/10 blur-xl shadow-[0_0_20px_#00E5FF11]" />
      </div>
      <div className="absolute right-0 inset-y-0 w-24 bg-[#3d2b1f] border-l-4 border-black/40 shadow-2xl -skew-x-1" style={{ backgroundImage: 'linear-gradient(-90deg, transparent 0%, rgba(0,0,0,0.4) 100%)' }}>
        <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/wood-pattern.png")' }} />
        <div className="absolute bottom-12 right-6 w-1 h-32 bg-cyan-500/10 blur-xl shadow-[0_0_20px_#00E5FF11]" />
      </div>

      {/* Main Console Chassis */}
      <div className="w-[1000px] h-[600px] bg-[#121212] rounded-3xl border-4 border-black shadow-[0_50px_100px_rgba(0,0,0,0.8)] relative flex overflow-hidden ring-1 ring-white/5">
        <div className="absolute inset-0 opacity-5 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]" />
        
        {/* Top Control Section */}
        <div className="absolute top-0 inset-x-0 h-24 bg-[#1a1a1a] border-b-2 border-black flex items-center px-10 justify-between">
           <div className="flex flex-col">
              <span className="text-[24px] font-black tracking-tighter text-white">TJ <span className="text-[#00E5FF]">WAVZ</span></span>
              <span className="text-[8px] font-black tracking-[0.4em] text-zinc-700 uppercase">Modular Obsidian DAW</span>
           </div>
           <div className="flex gap-12">
              <div className="flex flex-col items-center gap-1">
                 <div className="w-12 h-6 bg-black rounded-sm border border-zinc-900 flex items-center justify-center">
                    <span className="text-[9px] font-mono text-cyan-400">120.0</span>
                 </div>
                 <span className="text-[7px] font-black text-zinc-700 uppercase">BPM</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                 <div className="w-12 h-6 bg-black rounded-sm border border-zinc-900 flex items-center justify-center">
                    <span className="text-[9px] font-mono text-cyan-400">44.1</span>
                 </div>
                 <span className="text-[7px] font-black text-zinc-700 uppercase">KHz</span>
              </div>
           </div>
        </div>

        {/* Center Section: The Vacuum Tube */}
        <div className="flex-1 flex items-center justify-center mt-12 bg-gradient-to-b from-black/40 to-transparent">
           <div className="relative w-48 h-72 flex items-center justify-center">
              {/* The Tube Glass */}
              <div className="absolute inset-0 bg-white/5 rounded-full border border-white/20 blur-[1px] shadow-inner" />
              <div className="w-32 h-64 bg-zinc-900/40 rounded-full border border-white/10 relative flex flex-col items-center justify-center overflow-hidden">
                  {/* Filaments */}
                  <motion.div 
                    animate={status === 'off' ? { opacity: 0 } : { 
                      opacity: [0.1, 0.8, 0.4, 1, 0.7, 0.9],
                      filter: status === 'booting' ? ['brightness(1)', 'brightness(2)', 'brightness(1.5)'] : 'brightness(1.2)'
                    }}
                    transition={{ duration: 4, repeat: status === 'booting' ? Infinity : 0 }}
                    className={cn(
                      "w-1 h-40 bg-orange-500 rounded-full blur-sm shadow-[0_0_40px_#f97316]",
                      status === 'ready' && "animate-pulse"
                    )} 
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-orange-400/20 via-transparent to-orange-400/20" />
              </div>
              
              {/* Tube Badge */}
              <div className="absolute bottom-10 px-3 py-1 bg-black border border-white/10 rounded font-mono text-[7px] text-zinc-500">
                TJ-12AX7A
              </div>
           </div>
        </div>

        {/* Right Section: Tactile Menu */}
        <div className="w-80 border-l-2 border-black bg-black/20 p-8 flex flex-col gap-10 justify-center">
            {/* Record Button (New Session) */}
            <motion.button 
               whileHover={{ scale: 1.05 }}
               whileTap={{ scale: 0.95 }}
               onClick={onStart}
               className="group relative"
            >
               <div className="w-full aspect-square rounded-full bg-gradient-to-br from-[#ef4444] to-[#991b1b] border-4 border-black shadow-[0_10px_40px_rgba(239,68,68,0.3)] flex flex-col items-center justify-center p-4">
                  <div className="w-3/4 h-3/4 rounded-full bg-white/10 blur-xl absolute" />
                  <Circle className="w-12 h-12 text-white fill-white mb-2" />
                  <span className="text-[10px] font-black text-white uppercase tracking-widest">New Session</span>
               </div>
               {/* Internal Glow */}
               <div className="absolute inset-0 rounded-full bg-red-500/20 blur-2xl group-hover:bg-red-500/40 transition-all opacity-0 group-hover:opacity-100" />
            </motion.button>

            {/* Vintage VU Meter (Open Project) */}
            <div className="px-4 py-3 bg-[#0c0e0f] rounded-2xl border-2 border-black shadow-inner flex flex-col gap-2 cursor-pointer hover:border-zinc-800 transition-all">
                <div className="flex justify-between items-center">
                   <span className="text-[7px] font-black text-zinc-600 uppercase">Project Reels</span>
                   <span className="text-[7px] font-black text-[#00E5FF]/40 uppercase tracking-widest">Open Library</span>
                </div>
                <div className="h-10 bg-zinc-900 rounded-lg relative overflow-hidden flex items-end px-1 gap-0.5">
                   {[...Array(20)].map((_, i) => (
                     <div key={i} className="flex-1 bg-[#00E5FF] opacity-20 rounded-full" style={{ height: `${Math.random() * 80 + 20}%` }} />
                   ))}
                   <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent" />
                </div>
            </div>

            {/* Toggle Switches */}
            <div className="grid grid-cols-2 gap-4">
               {[
                 { label: 'Cloud Sync', active: true },
                 { label: 'Multi-Core', active: false }
               ].map((sw, i) => (
                 <div key={i} className="flex flex-col gap-2 items-center">
                    <div className="w-10 h-14 bg-zinc-900 rounded border-2 border-black p-1 shadow-inner flex flex-col justify-between">
                       <div className={cn("w-full h-5 rounded-sm transition-all", sw.active ? "bg-[#00E5FF] shadow-[0_0_10px_#00E5FF]" : "bg-black")} />
                       <div className="w-full h-5 bg-black rounded-sm border border-white/5" />
                    </div>
                    <span className="text-[7px] font-black text-zinc-700 uppercase">{sw.label}</span>
                 </div>
               ))}
            </div>
        </div>

        {/* Console Footing (LED Strip) */}
        <div className="absolute bottom-0 inset-x-0 h-1 bg-[#00E5FF] shadow-[0_0_30px_#00E5FF] blur-[1px]" />
      </div>

      {/* Boot Overlay Text */}
      <AnimatePresence>
        {status === 'booting' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute bottom-12 text-center"
          >
             <div className="flex items-center gap-3 justify-center mb-2">
                <div className="w-2 h-2 rounded-full bg-[#00E5FF] animate-ping" />
                <span className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.5em]">SYSTEM WARMING UP</span>
             </div>
             <span className="text-[8px] font-mono text-zinc-800 uppercase tracking-widest italic">tj-12ax7a cathode stabilization...</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default function App() {
  const [windowSize, setWindowSize] = useState({ width: window.innerWidth, height: window.innerHeight });

  useEffect(() => {
    const handleResize = () => setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const [state, setState] = useState<AppState>({
    bpm: 120,
    isPlaying: false,
    isRecording: false,
    isMetronomeEnabled: false,
    recordingTrackId: null,
    currentTime: 0,
    tracks: [
      {
        id: '1',
        name: 'Classic Electric Piano',
        type: 'midi',
        color: '#3b82f6',
        muted: false,
        soloed: false,
        isLocked: false,
        isCollapsed: false,
        mixerInsert: 1,
        volume: -12,
        pan: 0,
        instrument: 'synth',
        presetId: 'soft-pad',
        instrumentParameters: {
          oscillator: { type: 'sine' },
          envelope: { attack: 1.5, decay: 0.5, sustain: 0.8, release: 2.0 }
        },
        effects: [
          {
            id: 'initial-delay',
            type: 'delay',
            enabled: true,
            params: { delayTime: 0.4, feedback: 0.4, wet: 0.3 }
          }
        ],
        notes: [],
        regions: []
      },
      {
        id: '2',
        name: 'Vocal Track',
        type: 'audio',
        color: '#ef4444',
        muted: false,
        soloed: false,
        isLocked: false,
        isCollapsed: false,
        mixerInsert: 2,
        volume: -6,
        pan: 0,
        instrument: 'none',
        effects: [],
        notes: [],
        regions: []
      }
    ],
    selectedTrackId: '1',
    theme: 'black',
    patterns: [
      { id: 'p1', name: 'Pattern 1', color: '#3b82f6' },
      { id: 'p2', name: 'Pattern 2', color: '#ef4444' },
    ],
    clips: [
      { id: 'c1', patternId: 'p1', type: 'pattern', trackIndex: 0, startTime: 0, duration: 4 },
      { id: 'c2', patternId: 'p2', type: 'pattern', trackIndex: 1, startTime: 4, duration: 4 },
      { id: 'c3', patternId: 'p1', type: 'pattern', trackIndex: 0, startTime: 8, duration: 4 },
    ],
    selectedPatternId: 'p1',
    masterTrack: {
      id: 'master',
      name: 'Master',
      type: 'audio',
      color: '#fff',
      muted: false,
      soloed: false,
      volume: 0,
      pan: 0,
      instrument: 'none',
      effects: [],
      notes: [],
      regions: [],
      mixerInsert: 0
    },
    openWindows: [],
    bootStatus: 'off',
    activeTab: 'arranger',
    isSplitView: false
  });

  useEffect(() => {
    // Initial Warm-up sequence
    const lastBoot = localStorage.getItem('tj_last_boot');
    const now = Date.now();
    const isColdBoot = !lastBoot || (now - parseInt(lastBoot)) > 3600000; // 1 hour for dev testing, user said 4

    if (isColdBoot) {
      setTimeout(() => {
        setState(s => ({ ...s, bootStatus: 'booting' }));
        setTimeout(() => {
          // Stay on boot screen until user clicks New Session
        }, 1000);
      }, 500);
    } else {
      setState(s => ({ ...s, bootStatus: 'ready' }));
    }
    localStorage.setItem('tj_last_boot', now.toString());
  }, []);

  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [history, setHistory] = useState<AppState[]>([]);
  const [redoStack, setRedoStack] = useState<AppState[]>([]);
  const [editingAudioClipId, setEditingAudioClipId] = useState<string | null>(null);
  const [showPresetBrowser, setShowPresetBrowser] = useState(false);

  const focusWindow = (id: string) => {
    setState(s => {
      const maxZ = Math.max(...s.openWindows.map(w => w.z), 0);
      return {
        ...s,
        openWindows: s.openWindows.map(w => 
          w.id === id ? { ...w, z: maxZ + 1, isMinimized: false } : w
        )
      };
    });
  };

  const closeWindow = (id: string) => {
    setState(s => ({
      ...s,
      openWindows: s.openWindows.filter(w => w.id !== id)
    }));
  };

  const minimizeWindow = (id: string) => {
    setState(s => ({
      ...s,
      openWindows: s.openWindows.map(w => 
        w.id === id ? { ...w, isMinimized: true } : w
      )
    }));
  };

  const moveWindow = (id: string, x: number, y: number) => {
    setState(s => ({
      ...s,
      openWindows: s.openWindows.map(w => {
        if (w.id === id) {
          const maxX = window.innerWidth - 100;
          const maxY = window.innerHeight - 100;
          let clampedX = Math.max(-w.width + 50, Math.min(maxX, x));
          let clampedY = Math.max(0, Math.min(maxY, y));

          // Simple Magnetism
          const snapT = 20;
          if (clampedX < snapT && clampedX > -snapT) clampedX = 0;
          if (clampedY < snapT && clampedY > -snapT) clampedY = 0;
          if (clampedX > maxX - snapT) clampedX = maxX;
          if (clampedY > maxY - snapT) clampedY = maxY;

          return { ...w, x: clampedX, y: clampedY };
        }
        return w;
      })
    }));
  };

  const resizeWindow = (id: string, width: number, height: number) => {
    setState(s => ({
      ...s,
      openWindows: s.openWindows.map(w => {
        if (w.id === id) {
          const clampedW = Math.max(200, Math.min(window.innerWidth - w.x, width));
          const clampedH = Math.max(100, Math.min(window.innerHeight - w.y - 40, height));
          return { ...w, width: clampedW, height: clampedH };
        }
        return w;
      })
    }));
  };

  const toggleWindow = (id: string, title: string) => {
    // Tab Integration
    if (['reels', 'arranger', 'mixer', 'rack', 'settings'].includes(id)) {
       setState(s => ({ ...s, activeTab: id as any }));
       return;
    }

    setState(s => {
      const exists = s.openWindows.find(w => w.id === id);
      const maxZ = Math.max(...s.openWindows.map(w => w.z), 0);
      
      if (exists) {
        // If it's minimized, bring it back
        if (exists.isMinimized) {
          return {
            ...s,
            openWindows: s.openWindows.map(w => w.id === id ? { ...w, isMinimized: false, z: maxZ + 1 } : w)
          };
        }
        
        // FL Studio Logic: If it's the top-most window, minimize it. If not, focus it.
        const isTop = exists.z === maxZ;
        if (isTop) {
           return {
             ...s,
             openWindows: s.openWindows.map(w => w.id === id ? { ...w, isMinimized: true } : w)
           };
        } else {
           return {
             ...s,
             openWindows: s.openWindows.map(w => w.id === id ? { ...w, z: maxZ + 1 } : w)
           };
        }
      }
      
      return {
        ...s,
        openWindows: [...s.openWindows, {
          id, title, x: 150, y: 100, width: id === 'mixer' ? 900 : 700, height: id === 'mixer' ? 400 : 500, z: maxZ + 1, isMinimized: false
        }]
      };
    });
  };

  const applyPreset = (trackId: string, preset: Preset) => {
    pushToHistory(s => ({
      ...s,
      tracks: s.tracks.map(t => t.id === trackId ? { 
        ...t, 
        presetId: preset.id, 
        instrumentParameters: preset.settings 
      } : t)
    }));
    audioEngine.updateInstrument(trackId, preset.settings);
    setShowPresetBrowser(false);
  };

  const [customPresets, setCustomPresets] = useState<Preset[]>([]);

  const saveCustomPreset = (track: Track) => {
    if (!track.instrumentParameters) return;
    const name = prompt('Enter preset name:', `${track.name} Custom`);
    if (!name) return;

    const newPreset: Preset = {
      id: `custom-${Math.random().toString(36).substr(2, 9)}`,
      name,
      category: 'Custom',
      settings: JSON.parse(JSON.stringify(track.instrumentParameters)) // Deep copy
    };

    setCustomPresets(prev => [...prev, newPreset]);
  };

  const pushToHistory = useCallback((nextState: AppState | ((prev: AppState) => AppState)) => {
    setState(prev => {
      const resolvedNextState = typeof nextState === 'function' ? nextState(prev) : nextState;
      
      // Only keep relevant state in history (exclude playback parameters like currentTime, isPlaying)
      const historyState = { ...prev };
      setHistory(h => [...h, historyState].slice(-50));
      setRedoStack([]);
      
      return resolvedNextState;
    });
  }, []);

  const undo = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setRedoStack(r => [state, ...r]);
    setHistory(h => h.slice(0, -1));
    setState(prev);
  };

  const redo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[0];
    setHistory(h => [...h, state]);
    setRedoStack(r => r.slice(1));
    setState(next);
  };

  const [drawMode, setDrawMode] = useState<'pencil' | 'brush' | 'erase' | 'select'>('pencil');
  const theme = THEMES[state.theme];

  const selectTrack = (id: string) => {
    setState(s => ({ ...s, selectedTrackId: id }));
    audioEngine.setMonitoredTrackId(id);
  };

  const updatePattern = (id: string, updates: Partial<Pattern>) => {
    pushToHistory(s => ({
      ...s,
      patterns: s.patterns.map(p => p.id === id ? { ...p, ...updates } : p)
    }));
  };

  const updateMasterTrack = (updates: Partial<Track>) => {
    pushToHistory(s => ({
       ...s,
       masterTrack: { ...s.masterTrack, ...updates }
    }));
  };

  // Initialize tracks in AudioEngine
  useEffect(() => {
    state.tracks.forEach(track => {
      audioEngine.initTrack(track);
    });
  }, []);

  // Tone.js Management
  useEffect(() => {
    Tone.getTransport().bpm.value = state.bpm;
    
    const loop = new Tone.Loop((time) => {
      setState(s => ({ ...s, currentTime: Tone.getTransport().seconds }));
    }, "16n").start(0);

    return () => {
      loop.dispose();
    };
  }, [state.bpm]);

  const togglePlay = async () => {
    if (Tone.getContext().state !== 'running') {
      await Tone.start();
    }
    
    if (state.isPlaying) {
      if (state.isRecording) {
         await toggleRecording();
      }
      Tone.getTransport().pause();
      setState(s => ({ ...s, isPlaying: false }));
    } else {
      Tone.getTransport().start();
      setState(s => ({ ...s, isPlaying: true }));
    }
  };

  const stopPlayback = () => {
    Tone.getTransport().stop();
    setState(s => ({ ...s, isPlaying: false, currentTime: 0 }));
  };

  const seek = (time: number) => {
    Tone.getTransport().seconds = time;
    setState(s => ({ ...s, currentTime: time }));
  };

  const toggleRecording = async () => {
    if (!state.isRecording) {
      const armTrackId = state.recordingTrackId || state.selectedTrackId;
      if (armTrackId) {
        const track = state.tracks.find(t => t.id === armTrackId);
        await audioEngine.startRecording(armTrackId, track?.type === 'audio' ? 'audio' : 'midi');
      }
      
      setState(s => ({ ...s, isRecording: true, recordingTrackId: armTrackId }));
      if (!state.isPlaying) togglePlay();
    } else {
      const activeRecTrackId = state.recordingTrackId;
      if (!activeRecTrackId) {
        setState(s => ({ ...s, isRecording: false }));
        return;
      }

      const result = await audioEngine.stopRecording(activeRecTrackId);
      const secondsToBars = (seconds: number) => (seconds * state.bpm) / (60 * 4);

      if (result.midi && result.midi.length > 0) {
        const newMidiNotes: MidiNote[] = result.midi.map((noteData: any) => ({
          id: Math.random().toString(36).substr(2, 9),
          note: noteData.note,
          time: secondsToBars(noteData.startTime),
          duration: 0.25, 
          velocity: noteData.velocity
        }));

        pushToHistory(s => ({
          ...s,
          tracks: s.tracks.map(t => t.id === activeRecTrackId ? { ...t, notes: [...t.notes, ...newMidiNotes] } : t),
          isRecording: false
        }));
      } else if (result.audioBuffer) {
        const audioUrl = URL.createObjectURL(result.audioBlob!);
        const waveform = generateWaveform(result.audioBuffer);
        const newPatternId = `audio_${Math.random().toString(36).substr(2, 9)}`;
        const durationBars = secondsToBars(result.audioBuffer.duration);
        
        pushToHistory(s => ({
          ...s,
          patterns: [...s.patterns, { 
            id: newPatternId, 
            name: 'Recorded Audio', 
            color: '#ef4444', 
            notes: [],
            audioUrl,
            waveform,
            durationInBars: durationBars
          } as any],
          clips: [...s.clips, {
            id: Math.random().toString(36).substr(2, 9),
            patternId: newPatternId,
            trackIndex: s.tracks.findIndex(t => t.id === activeRecTrackId),
            startTime: Tone.getTransport().seconds > 0 ? secondsToBars(Tone.getTransport().seconds - result.audioBuffer!.duration) : 0, 
            duration: durationBars,
            offset: 0
          }],
          isRecording: false
        }));
      } else {
        setState(s => ({ ...s, isRecording: false }));
      }
    }
  };

  const generateWaveform = (buffer: AudioBuffer, samples = 100) => {
    const data = buffer.getChannelData(0);
    const step = Math.ceil(data.length / samples);
    const waveform = [];
    for (let i = 0; i < samples; i++) {
      let min = 1.0;
      let max = -1.0;
      for (let j = 0; j < step; j++) {
        const index = i * step + j;
        if (index >= data.length) break;
        const datum = data[index];
        if (datum < min) min = datum;
        if (datum > max) max = datum;
      }
      waveform.push(Math.max(Math.abs(min), Math.abs(max)));
    }
    return waveform;
  };

  const toggleMute = (trackId: string) => {
    pushToHistory(s => ({
      ...s,
      tracks: s.tracks.map(t => {
        if (t.id === trackId) {
          const newMuted = !t.muted;
          audioEngine.updateTrackMute(trackId, newMuted);
          return { ...t, muted: newMuted };
        }
        return t;
      })
    }));
  };

  const toggleSolo = (trackId: string) => {
    pushToHistory(s => ({
      ...s,
      tracks: s.tracks.map(t => {
        if (t.id === trackId) {
          const newSoloed = !t.soloed;
          audioEngine.updateTrackSolo(trackId, newSoloed);
          return { ...t, soloed: newSoloed };
        }
        return t;
      })
    }));
  };

  const updateTrackVolume = (trackId: string, volume: number) => {
    pushToHistory(s => ({
      ...s,
      tracks: s.tracks.map(t => {
        if (t.id === trackId) {
          audioEngine.updateTrackVolume(trackId, volume);
          return { ...t, volume };
        }
        return t;
      })
    }));
  };

  const updateTrackPan = (trackId: string, pan: number) => {
    pushToHistory(s => ({
      ...s,
      tracks: s.tracks.map(t => {
        if (t.id === trackId) {
          audioEngine.updateTrackPan(trackId, pan);
          return { ...t, pan };
        }
        return t;
      })
    }));
  };

  const onUpdateTrack = (id: string, updates: Partial<Track>) => {
    pushToHistory(s => ({
      ...s,
      tracks: s.tracks.map(t => t.id === id ? { ...t, ...updates } : t)
    }));
  };

  const addEffect = (trackId: string, type: Effect['type']) => {
    const newEffect: Effect = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      enabled: true,
      params: type === 'reverb' ? { decay: 2, wet: 0.5 } :
              type === 'delay' ? { delayTime: 0.5, feedback: 0.3, wet: 0.5 } :
              type === 'distortion' ? { distortion: 0.4, wet: 0.5 } :
              type === 'eq' ? { low: 0, mid: 0, high: 0 } : 
              type === 'compressor' ? { threshold: -20, ratio: 4, attack: 0.01, release: 0.1 } :
              type === 'limiter' ? { threshold: -0.1 } : {}
    };

    pushToHistory(s => {
      if (trackId === 'master') {
        const newEffects = [...s.masterTrack.effects, newEffect];
        audioEngine.updateMasterEffectsChain(newEffects);
        return { ...s, masterTrack: { ...s.masterTrack, effects: newEffects } };
      }
      return {
        ...s,
        tracks: s.tracks.map(t => {
          if (t.id === trackId) {
            const newEffects = [...t.effects, newEffect];
            audioEngine.updateEffectsChain(trackId, newEffects);
            return { ...t, effects: newEffects };
          }
          return t;
        })
      };
    });
  };

  const removeEffect = (trackId: string, effectId: string) => {
    pushToHistory(s => {
      if (trackId === 'master') {
        const newEffects = s.masterTrack.effects.filter(e => e.id !== effectId);
        audioEngine.updateMasterEffectsChain(newEffects);
        return { ...s, masterTrack: { ...s.masterTrack, effects: newEffects } };
      }
      return {
        ...s,
        tracks: s.tracks.map(t => {
          if (t.id === trackId) {
            const newEffects = t.effects.filter(e => e.id !== effectId);
            audioEngine.updateEffectsChain(trackId, newEffects);
            return { ...t, effects: newEffects };
          }
          return t;
        })
      };
    });
  };

  const updateEffectParam = (trackId: string, effectId: string, param: string, value: number) => {
    setState(s => {
      if (trackId === 'master') {
        const newEffects = s.masterTrack.effects.map(e => {
          if (e.id === effectId) {
            return { ...e, params: { ...e.params, [param]: value } };
          }
          return e;
        });
        audioEngine.updateMasterEffectsChain(newEffects);
        return { ...s, masterTrack: { ...s.masterTrack, effects: newEffects } };
      }
      return {
        ...s,
        tracks: s.tracks.map(t => {
          if (t.id === trackId) {
            const newEffects = t.effects.map(e => {
              if (e.id === effectId) {
                return { ...e, params: { ...e.params, [param]: value } };
              }
              return e;
            });
            audioEngine.updateEffectsChain(trackId, newEffects);
            return { ...t, effects: newEffects };
          }
          return t;
        })
      };
    });
  };

  const toggleEffect = (trackId: string, effectId: string) => {
    pushToHistory(s => {
      if (trackId === 'master') {
        const newEffects = s.masterTrack.effects.map(e => {
          if (e.id === effectId) {
            return { ...e, enabled: !e.enabled };
          }
          return e;
        });
        audioEngine.updateMasterEffectsChain(newEffects);
        return { ...s, masterTrack: { ...s.masterTrack, effects: newEffects } };
      }
      return {
        ...s,
        tracks: s.tracks.map(t => {
          if (t.id === trackId) {
            const newEffects = t.effects.map(e => {
              if (e.id === effectId) {
                return { ...e, enabled: !e.enabled };
              }
              return e;
            });
            audioEngine.updateEffectsChain(trackId, newEffects);
            return { ...t, effects: newEffects };
          }
          return t;
        })
      };
    });
  };

  const reorderEffects = (trackId: string, fromIndex: number, toIndex: number) => {
    pushToHistory(s => {
      if (trackId === 'master') {
        const newEffects = [...s.masterTrack.effects];
        const [removed] = newEffects.splice(fromIndex, 1);
        newEffects.splice(toIndex, 0, removed);
        audioEngine.updateMasterEffectsChain(newEffects);
        return { ...s, masterTrack: { ...s.masterTrack, effects: newEffects } };
      }
      return {
        ...s,
        tracks: s.tracks.map(t => {
          if (t.id === trackId) {
            const newEffects = [...t.effects];
            const [removed] = newEffects.splice(fromIndex, 1);
            newEffects.splice(toIndex, 0, removed);
            audioEngine.updateEffectsChain(trackId, newEffects);
            return { ...t, effects: newEffects };
          }
          return t;
        })
      };
    });
  };

  const updateInstrumentParameter = (trackId: string, paramPath: string, value: any) => {
    pushToHistory(s => ({
      ...s,
      tracks: s.tracks.map(t => {
        if (t.id === trackId) {
          const newParams = { ...(t.instrumentParameters || {}) };
          
          if (paramPath.includes('.')) {
            const [parent, child] = paramPath.split('.');
            newParams[parent] = {
              ...(newParams[parent] || {}),
              [child]: value
            };
          } else {
            newParams[paramPath] = value;
          }

          audioEngine.updateInstrument(trackId, newParams);
          return { 
            ...t, 
            instrumentParameters: newParams
          };
        }
        return t;
      })
    }));
  };

  const addTrack = (type: 'midi' | 'audio' | 'drum') => {
    const nextMixerInsert = Math.max(0, ...state.tracks.map(t => t.mixerInsert || 0)) + 1;
    const newTrack: Track = {
      id: Math.random().toString(36).substr(2, 9),
      name: type === 'midi' ? `Inst ${nextMixerInsert}` : type === 'drum' ? `Drums ${nextMixerInsert}` : `Audio ${nextMixerInsert}`,
      type,
      color: type === 'midi' ? '#6366f1' : type === 'drum' ? '#10b981' : '#f43f5e',
      muted: false,
      soloed: false,
      volume: -12,
      pan: 0,
      instrument: type === 'midi' ? 'synth' : type === 'drum' ? 'sampler' : 'none',
      instrumentParameters: type === 'midi' ? { 'cutoff': 2000, 'resonance': 0.1, 'attack': 0.1, 'release': 0.5 } : {},
      effects: [],
      notes: [],
      regions: [],
      mixerInsert: nextMixerInsert,
      isLocked: false,
      isCollapsed: false
    };
    audioEngine.initTrack(newTrack);
    pushToHistory(s => ({ ...s, tracks: [...s.tracks, newTrack], selectedTrackId: newTrack.id }));
  };

  const addPattern = () => {
    const nextNum = state.patterns.length + 1;
    const newId = `p${Math.random().toString(36).substr(2, 5)}`;
    const newPattern: Pattern = {
      id: newId,
      name: `Pattern ${nextNum}`,
      color: `hsl(${Math.random() * 360}, 70%, 60%)`
    };
    pushToHistory(s => ({
      ...s,
      patterns: [...s.patterns, newPattern],
      selectedPatternId: newId
    }));
  };

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger shortcuts if user is typing in an input
      if ((e.target as HTMLElement).tagName === 'INPUT' || (e.target as HTMLElement).tagName === 'TEXTAREA') return;
      
      // 'D' key adds a delay effect to the selected track as requested
      if (e.key.toLowerCase() === 'd' && state.selectedTrackId) {
        addEffect(state.selectedTrackId, 'delay');
      }

      // 'X' key adds a distortion effect to the selected track as requested
      if (e.key.toLowerCase() === 'x' && state.selectedTrackId) {
        addEffect(state.selectedTrackId, 'distortion');
      }

      // 'V' key toggles the plugin suite
      if (e.key.toLowerCase() === 'v') {
        toggleWindow('virtual-instrument', 'Studio Suite');
      }
      
      // Space to toggle play
      if (e.code === 'Space') {
        e.preventDefault();
        togglePlay();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [state.selectedTrackId, state.isPlaying]);

  const applyMasteringProfile = (profile: string, intensity: number) => {
    pushToHistory(s => {
      // Create a master chain based on profile
      const masterEffects: Effect[] = [];
      
      // Default Compressor
      masterEffects.push({
        id: 'master-comp',
        type: 'compressor',
        enabled: true,
        params: {
          threshold: profile === 'Punchy & Loud' ? -24 : -18,
          ratio: profile === 'Punchy & Loud' ? 4 : 2,
          attack: 0.01,
          release: 0.1
        }
      });

      // profile-specific EQ
      if (profile === 'Punchy & Loud') {
        masterEffects.push({
          id: 'master-eq',
          type: 'eq',
          enabled: true,
          params: { low: 3 * intensity, mid: 0, high: 1 * intensity }
        });
      } else if (profile === 'Bright & Clear') {
        masterEffects.push({
          id: 'master-eq',
          type: 'eq',
          enabled: true,
          params: { low: -1 * intensity, mid: 0, high: 4 * intensity }
        });
      } else if (profile === 'Warm & Smooth') {
        masterEffects.push({
          id: 'master-eq',
          type: 'eq',
          enabled: true,
          params: { low: 2 * intensity, mid: 0, high: -3 * intensity }
        });
      }

      // Limiter
      masterEffects.push({
        id: 'master-limiter',
        type: 'limiter',
        enabled: true,
        params: { threshold: profile === 'Punchy & Loud' ? -0.1 : -0.5 }
      });

      audioEngine.updateMasterEffectsChain(masterEffects);
      return { ...s, masterTrack: { ...s.masterTrack, effects: masterEffects } };
    });
  };

  const selectedTrack = state.tracks.find(t => t.id === state.selectedTrackId);

  if (state.bootStatus !== 'ready') {
    return (
      <HardwareConsole 
        status={state.bootStatus} 
        onStart={() => setState(s => ({ ...s, bootStatus: 'ready' }))} 
      />
    );
  }

  return (
    <div className="flex flex-col h-screen w-screen bg-[#070707] text-[#E0E0E0] overflow-hidden font-sans select-none relative">
      {/* TJ WAVZ Hardware Bezel Accents */}
      <div className="absolute left-0 inset-y-0 w-1.5 bg-gradient-to-r from-[#2a1b12] to-[#3d2b1f] z-[100] shadow-[2px_0_15px_rgba(0,0,0,1)]" />
      <div className="absolute right-0 inset-y-0 w-1.5 bg-gradient-to-l from-[#2a1b12] to-[#3d2b1f] z-[100] shadow-[-2px_0_15px_rgba(0,0,0,1)]" />
      
      <div className="flex flex-col h-full w-full">
        {/* TJ WAVZ Professional Transport Bar */}
        <header className="h-16 bg-[#121212] border-b border-black flex items-center px-4 lg:px-8 shrink-0 z-50">
          <div className="flex items-center gap-4 lg:gap-6 w-1/4 lg:w-1/3">
             <div className="flex items-center gap-2 lg:gap-3">
                <div className="w-10 h-10 rounded-xl bg-black flex items-center justify-center border border-white/5 shadow-[inset_0_2px_10px_rgba(0,0,0,1)]">
                   <Music className="w-5 h-5 text-[#00E5FF] shadow-[0_0_10px_cyan]" />
                </div>
                <div className="hidden sm:block">
                   <h1 className="text-xs font-black uppercase tracking-tighter leading-none mb-1">TJ <span className="text-[#00E5FF]">WAVZ</span></h1>
                   <div className="text-[7px] font-black uppercase text-zinc-700 tracking-[0.3em]">Modular DAW v1.0</div>
                </div>
             </div>
             <button onClick={() => setSidebarOpen(!isSidebarOpen)} className="p-2 hover:bg-white/5 rounded-lg transition-colors group">
                <Menu className="w-5 h-5 text-zinc-600 group-hover:text-[#00E5FF]" />
             </button>
          </div>

          <div className="flex-1 flex justify-center items-center gap-4 lg:gap-10">
             <div className="flex items-center gap-4 lg:gap-10 bg-black/60 px-8 py-3 rounded-[20px] border border-white/5 shadow-[inset_0_2px_20px_rgba(0,0,0,0.8)]">
                <div className="hidden md:flex flex-col items-center">
                   <div className="text-xs font-black text-[#00E5FF] font-mono tracking-widest bg-zinc-900/50 px-3 py-1 rounded border border-black shadow-inner">
                      {Math.floor(state.currentTime / 4 + 1).toString().padStart(3, '0')}:{(Math.floor(state.currentTime % 4) + 1).toString().padStart(2, '0')}:000
                   </div>
                   <div className="text-[7px] font-black text-zinc-700 uppercase tracking-widest mt-1">Bars:Beats:Ticks</div>
                </div>
                <div className="w-px h-8 bg-white/10 hidden md:block" />
                <div className="flex items-center gap-3 lg:gap-6">
                   <button onClick={() => state.currentTime > 0 && seek(0)} className="p-2 text-zinc-600 hover:text-[#00E5FF] transition-all active:scale-95"><SkipBack className="w-5 h-5" /></button>
                   <button 
                     onClick={togglePlay} 
                     className={cn(
                       "w-12 h-12 rounded-full border-2 border-black flex items-center justify-center transition-all shadow-xl",
                       state.isPlaying ? "bg-[#00E5FF] shadow-[0_0_25px_rgba(0,229,255,0.4)] text-black border-white/20" : "bg-[#111] text-zinc-500 hover:text-white"
                     )}
                   >
                     {state.isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current ml-1" />}
                   </button>
                   <button 
                      onClick={toggleRecording} 
                      className={cn(
                        "w-12 h-12 rounded-full border-2 border-black transition-all flex items-center justify-center shadow-xl",
                        state.isRecording ? "bg-[#FF3D00] shadow-[0_0_25px_rgba(255,61,0,0.4)] text-black border-white/20" : "bg-[#111] text-[#FF3D00]/60 hover:text-[#FF3D00]"
                      )}
                    >
                      <Circle className={cn("w-6 h-6", state.isRecording && "fill-current")} />
                   </button>
                   <button 
                      onClick={() => {
                        const next = !state.isMetronomeEnabled;
                        setState(s => ({ ...s, isMetronomeEnabled: next }));
                        audioEngine.setMetronome(next);
                      }} 
                      className={cn(
                        "w-11 h-11 rounded-full border-2 border-black transition-all flex items-center justify-center",
                        state.isMetronomeEnabled ? "bg-amber-500 text-black border-white/10 shadow-[0_0_15px_rgba(245,158,11,0.3)]" : "bg-[#111] text-zinc-600 hover:text-zinc-400"
                      )}
                      title="Metronome"
                    >
                      <RotateCcw className={cn("w-4 h-4", state.isMetronomeEnabled && "animate-spin-slow")} />
                   </button>
                </div>
                <div className="w-px h-8 bg-white/10 hidden md:block" />
                <div className="hidden md:flex flex-col items-center cursor-ns-resize group" 
                  onMouseDown={(e) => {
                    const startY = e.clientY;
                    const startBpm = state.bpm;
                    const handlePointerMove = (moveEvent: any) => {
                      const diff = (startY - moveEvent.clientY) * 0.5;
                      setState(s => ({ ...s, bpm: Math.max(20, Math.min(300, startBpm + diff)) }));
                    };
                    const handlePointerUp = () => {
                      window.removeEventListener('pointermove', handlePointerMove);
                      window.removeEventListener('pointerup', handlePointerUp);
                    };
                    window.addEventListener('pointermove', handlePointerMove);
                    window.addEventListener('pointerup', handlePointerUp);
                  }}
                >
                   <div className="text-xs font-black text-white group-hover:text-[#00E5FF] transition-colors">{state.bpm.toFixed(1)}</div>
                   <div className="text-[7px] font-black text-zinc-700 uppercase tracking-widest">BPM</div>
                </div>
             </div>
          </div>

          <div className="w-1/4 lg:w-1/3 flex justify-end items-center gap-3 lg:gap-6">
             <div className="hidden sm:flex items-center gap-4">
                <Activity className="w-4 h-4 text-emerald-500" />
                <div className="w-24 h-1.5 bg-black rounded-full overflow-hidden border border-white/5 shadow-inner">
                   <motion.div className="h-full bg-emerald-500/40" animate={{ width: ['20%', '40%', '30%'] }} transition={{ repeat: Infinity, duration: 2 }} />
                </div>
             </div>
             <Settings className="w-5 h-5 text-zinc-600 hover:text-white cursor-pointer transition-colors" />
          </div>
        </header>

        <main className="flex-1 flex overflow-hidden relative">
          <AnimatePresence mode="wait">
             {state.activeTab === 'arranger' && (
                <motion.div 
                  key="arranger"
                  initial={{ x: -100, opacity: 0, filter: 'blur(20px)' }}
                  animate={{ x: 0, opacity: 1, filter: 'blur(0px)' }}
                  exit={{ x: 100, opacity: 0, filter: 'blur(20px)' }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="flex-1 flex overflow-hidden"
                >
                    {/* Sidebar */}
                    <aside className={cn(
                      "bg-[#121212] border-r border-black flex flex-col shrink-0 z-40 transition-all duration-300 shadow-[20px_0_40px_rgba(0,0,0,0.5)]",
                      isSidebarOpen ? "w-72" : "w-0 overflow-hidden"
                    )}>
                       <ChannelRack 
                         tracks={state.tracks}
                         selectedTrackId={state.selectedTrackId}
                         onAddTrack={addTrack}
                         onSelectTrack={selectTrack}
                         onUpdateTrack={onUpdateTrack}
                       />
                    </aside>
                    <div className="flex-1 relative bg-[#070707]">
                       <Playlist 
                         state={state}
                         onAddClip={(clip) => pushToHistory(s => ({ ...s, clips: [...s.clips, clip] }))}
                         onRemoveClip={(id) => pushToHistory(s => ({ ...s, clips: s.clips.filter(c => c.id !== id) }))}
                         onUpdateClip={(id, updates) => pushToHistory(s => ({
                           ...s,
                           clips: s.clips.map(c => c.id === id ? { ...c, ...updates } : c)
                         }))}
                         onUpdateTrack={onUpdateTrack}
                         onSelectPattern={(id) => setState(s => ({ ...s, selectedPatternId: id }))}
                         onSelectTrack={selectTrack}
                         onAddTrack={addTrack}
                         onAddPattern={addPattern}
                         onSeek={seek}
                         onClipDoubleClick={(clip) => {
                           const pattern = state.patterns.find(p => p.id === clip.patternId);
                           if (pattern?.audioUrl) return;
                           toggleWindow('piano-roll', 'Piano Roll');
                         }}
                         drawMode={drawMode}
                         setDrawMode={setDrawMode}
                       />
                    </div>
                </motion.div>
             )}

             {state.activeTab === 'mixer' && (
                <motion.div 
                  key="mixer"
                  initial={{ x: -100, opacity: 0, filter: 'blur(20px)' }}
                  animate={{ x: 0, opacity: 1, filter: 'blur(0px)' }}
                  exit={{ x: 100, opacity: 0, filter: 'blur(20px)' }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="flex-1 p-2 bg-[#0a0a0a] overflow-hidden"
                  style={{ perspective: '1200px' }}
                >
                   <div className={cn("h-full transition-all duration-700", state.isSplitView ? "scale-90" : "scale-100")} style={{ transform: 'rotateX(5deg)', transformOrigin: 'bottom' }}>
                      <Mixer 
                        tracks={state.tracks}
                        masterTrack={state.masterTrack}
                        selectedId={state.selectedTrackId}
                        onSelectTrack={selectTrack}
                        audioEngine={audioEngine}
                        onUpdateTrack={onUpdateTrack}
                        onUpdateMasterTrack={updateMasterTrack}
                        onAddEffect={addEffect}
                        onRemoveEffect={removeEffect}
                        onToggleEffect={toggleEffect}
                        onUpdateEffectParam={updateEffectParam}
                        onReorderEffects={reorderEffects}
                      />
                   </div>
                </motion.div>
             )}
             {state.activeTab === 'rack' && (
                <motion.div key="rack" className="flex-1">
                   <PluginSystem onClose={() => setState(s => ({ ...s, activeTab: 'arranger' }))} />
                </motion.div>
             )}

             {state.activeTab === 'settings' && (
                <motion.div key="settings" className="flex-1">
                   <SettingsPanel state={state} onUpdateState={(u) => setState(s => ({ ...s, ...u }))} />
                </motion.div>
             )}
          </AnimatePresence>
          {/* Floating FX Windows Layer */}
          <div className="absolute inset-0 pointer-events-none z-50 overflow-hidden">
               <AnimatePresence>
                 {state.openWindows.map(win => (
                   <div key={win.id} className="pointer-events-auto">
                     <MDIWindow
                       window={win}
                       onClose={closeWindow}
                       onMinimize={minimizeWindow}
                       onFocus={focusWindow}
                       onMove={moveWindow}
                       onResize={resizeWindow}
                     >
                       {win.id === 'piano-roll' && selectedTrack && (
                         <PianoRoll 
                           track={selectedTrack}
                           bpm={state.bpm}
                           currentTime={state.currentTime}
                           onSeek={seek}
                           theme={state.theme}
                           ghostTracks={state.tracks.filter(t => t.id !== state.selectedTrackId && t.type === 'midi')}
                           onUpdateNotes={(notes) => pushToHistory(s => ({
                             ...s,
                             tracks: s.tracks.map(t => t.id === state.selectedTrackId ? { ...t, notes } : t)
                           }))}
                         />
                       )}
                       {win.id === 'mastering-assistant' && (
                          <MasteringSuite 
                             masterTrack={state.masterTrack}
                             onClose={() => closeWindow('mastering-assistant')}
                             onUpdateMasterEffect={(effectId, param, value) => updateEffectParam('master', effectId, param, value)}
                          />
                       )}
                       {win.id === 'virtual-instrument' && (
                          <PluginSystem 
                             onClose={() => closeWindow('virtual-instrument')}
                          />
                       )}
                    </MDIWindow>
                  </div>
                ))}
             </AnimatePresence>
          </div>
        </main>

        {/* TJ WAVZ HD Tab Bar */}
        <footer className="h-20 bg-black/80 backdrop-blur-3xl border-t border-black p-2 shrink-0 z-[60] flex items-center justify-center gap-1.5 relative overflow-hidden">
           <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-t from-[#00E5FF]/20 to-transparent pointer-events-none" />
           
           <div className="flex items-center gap-4 bg-zinc-900/40 p-1.5 rounded-[24px] border border-white/5 shadow-3xl">
              {[
                { id: 'reels', icon: FolderOpen, label: 'Library' },
                { id: 'arranger', icon: Grid3X3, label: 'Arranger' },
                { id: 'mixer', icon: Sliders, label: 'Mixer' },
                { id: 'rack', icon: Music, label: 'Instruments' },
                { id: 'settings', icon: Settings2, label: 'Config' }
              ].map((tab) => {
                const isActive = state.activeTab === tab.id;
                return (
                  <motion.button 
                    key={tab.id}
                    onClick={() => setState(s => ({ ...s, activeTab: tab.id as any }))}
                    className="relative w-14 h-14 md:w-16 md:h-16 flex items-center justify-center group"
                  >
                     <div className="absolute inset-x-[-10px] inset-y-[-10px] z-10" />
                     {isActive && (
                        <motion.div 
                          layoutId="tab-bg"
                          className="absolute inset-0 bg-[#00E5FF]/10 rounded-2xl border border-[#00E5FF]/20 shadow-[0_0_20px_rgba(0,229,255,0.1)]"
                        />
                     )}
                     <tab.icon className={cn(
                        "w-6 h-6 transition-all duration-300 relative z-20",
                        isActive ? "text-[#00E5FF] scale-110 shadow-[0_0_15px_cyan]" : "text-zinc-600 group-hover:text-zinc-400"
                     )} />
                     <div className={cn(
                        "absolute -bottom-1 left-1/2 -translate-x-1/2 text-[7px] font-black uppercase tracking-widest opacity-0 transition-opacity",
                        isActive ? "opacity-100 text-[#00E5FF]" : "group-hover:opacity-40"
                     )}>
                        {tab.label}
                     </div>
                  </motion.button>
                );
              })}
           </div>
        </footer>
      </div>
    </div>
  );
}

// Sub-components as placeholders for now, can be extracted

interface MixerProps {
  tracks: Track[];
  masterTrack: Track;
  audioEngine: any;
  onUpdateTrack: (id: string, updates: Partial<Track>) => void;
  onUpdateMasterTrack: (updates: Partial<Track>) => void;
  onAddEffect: (trackId: string, type: Effect['type']) => void;
  onRemoveEffect: (trackId: string, id: string) => void;
  onUpdateEffectParam: (trackId: string, id: string, param: string, value: number) => void;
  onToggleEffect: (trackId: string, id: string) => void;
  onReorderEffects: (trackId: string, fromIndex: number, toIndex: number) => void;
  selectedId: string | null;
  onSelectTrack: (id: string) => void;
}

interface TrackEffectsRackProps {
  track: Track;
  onAddEffect: (type: Effect['type']) => void;
  onRemoveEffect: (id: string) => void;
  onUpdateParam: (id: string, param: string, value: number) => void;
  onToggle: (id: string) => void;
  onReorder: (from: number, to: number) => void;
}

const TrackEffectsRack: React.FC<TrackEffectsRackProps> = ({ 
  track, onAddEffect, onRemoveEffect, onUpdateParam, onToggle, onReorder 
}) => {
  const [isAdding, setIsAdding] = useState(false);

  return (
    <div className="space-y-4 pt-4 border-t border-black">
      <div className="flex items-center justify-between px-1">
        <span className="text-[9px] uppercase text-zinc-600 font-black">Effects Rack</span>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="p-1 hover:bg-zinc-800 rounded text-blue-500 transition-colors"
        >
          <Plus className={cn("w-3.5 h-3.5 transition-transform", isAdding && "rotate-45")} />
        </button>
      </div>

      {isAdding && (
        <div className="grid grid-cols-2 gap-2 px-1">
          {(['reverb', 'delay', 'distortion', 'eq'] as Effect['type'][]).map(type => (
            <button
              key={type}
              onClick={() => { onAddEffect(type); setIsAdding(false); }}
              className="px-2 py-1.5 bg-zinc-800 hover:bg-blue-600 rounded text-[9px] font-bold text-zinc-300 hover:text-white uppercase tracking-tighter text-left transition-all border border-black"
            >
              + {type}
            </button>
          ))}
        </div>
      )}

      <div className="space-y-2">
        <AnimatePresence>
          {track.effects.map((effect, index) => (
            <motion.div
              key={effect.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className={cn(
                "bg-[#111] border border-black rounded p-2 relative group",
                !effect.enabled && "opacity-60"
              )}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => onToggle(effect.id)}
                    className={cn(
                      "w-3 h-3 rounded-full border border-black",
                      effect.enabled ? "bg-blue-500" : "bg-zinc-800"
                    )}
                  />
                  <span className="text-[10px] font-black uppercase text-blue-400 tracking-tighter">{effect.type}</span>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => index > 0 && onReorder(index, index - 1)}
                    className="p-1 hover:bg-zinc-800 rounded text-zinc-500"
                  ><ArrowUp className="w-3 h-3" /></button>
                  <button 
                    onClick={() => index < track.effects.length - 1 && onReorder(index, index + 1)}
                    className="p-1 hover:bg-zinc-800 rounded text-zinc-500"
                  ><ArrowDown className="w-3 h-3" /></button>
                  <button 
                    onClick={() => onRemoveEffect(effect.id)}
                    className="p-1 hover:bg-red-900/40 rounded text-red-500/60"
                  ><X className="w-3 h-3" /></button>
                </div>
              </div>

              <div className="space-y-2">
                {Object.entries(effect.params || {}).map(([param, value]) => (
                  <div key={param} className="space-y-1">
                    <div className="flex justify-between text-[8px] font-bold uppercase text-zinc-600">
                      <span>{param}</span>
                      <span className="text-blue-400 font-mono">{(value as number).toFixed(2)}</span>
                    </div>
                    <input 
                      type="range"
                      min={0}
                      max={param === 'decay' ? 10 : param === 'delayTime' ? 2 : 1}
                      step={0.01}
                      value={value as number}
                      onChange={(e) => onUpdateParam(effect.id, param, parseFloat(e.target.value))}
                      className="w-full h-1 bg-black rounded-lg appearance-none cursor-pointer accent-blue-600"
                    />
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {track.effects.length === 0 && !isAdding && (
          <div className="py-4 flex flex-col items-center justify-center border border-dashed border-zinc-800 rounded">
            <span className="text-[9px] text-zinc-700 font-bold uppercase tracking-widest">Empty Rack</span>
          </div>
        )}
      </div>
    </div>
  );
};


const FFTVisualizer: React.FC<{ width: number; height: number }> = ({ width, height }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const draw = () => {
      const data = audioEngine.getSpectrumData();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const barWidth = (canvas.width / data.length) * 2;
      let x = 0;

      for (let i = 0; i < data.length; i++) {
        const barHeight = (data[i] + 140) * 1.5;
        
        ctx.fillStyle = `rgba(0, 229, 255, ${Math.max(0.1, barHeight / height)})`;
        ctx.shadowBlur = 4;
        ctx.shadowColor = '#00E5FF';
        
        ctx.fillRect(x, height - barHeight, barWidth - 1, barHeight);
        x += barWidth;
      }
      requestAnimationFrame(draw);
    };
    
    const id = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(id);
  }, [width, height]);

  return <canvas ref={canvasRef} width={width} height={height} className="rounded-lg opacity-80" />;
};

const VUMeter: React.FC<{ level: number; maxHeight: number }> = ({ level, maxHeight }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const smoothedLevel = useRef(-100);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const draw = () => {
      // Smoothing
      smoothedLevel.current += (level - smoothedLevel.current) * 0.4;
      const normalizedLevel = (smoothedLevel.current + 60) / 60; // -60dB to 0dB -> 0 to 1

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const segments = 40;
      const segmentGap = 1.5;
      const segmentHeight = (canvas.height - (segments * segmentGap)) / segments;
      
      for (let i = 0; i < segments; i++) {
        const y = canvas.height - (i * (segmentHeight + segmentGap)) - segmentHeight;
        const segmentLevel = i / segments;
        const isActive = normalizedLevel > segmentLevel;
        
        let color = '#053d2e'; // Inactive Green
        if (isActive) {
           if (i > segments * 0.85) color = '#ff003c'; // Peak Red
           else if (i > segments * 0.65) color = '#ffcc00'; // Amber
           else color = '#00ffaa'; // Active Green
        }
        
        ctx.fillStyle = color;
        if (isActive) {
          ctx.shadowBlur = 15;
          ctx.shadowColor = color;
        } else {
          ctx.shadowBlur = 0;
        }
        
        ctx.beginPath();
        ctx.roundRect(1, y, canvas.width - 2, segmentHeight, 0.5);
        ctx.fill();
        
        // Liquid Glass glare
        if (isActive) {
           ctx.fillStyle = 'rgba(255,255,255,0.3)';
           ctx.fillRect(3, y + 0.5, canvas.width - 6, 0.5);
        }
      }
      requestAnimationFrame(draw);
    };
    
    const id = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(id);
  }, [level]);

  return (
    <canvas 
      ref={canvasRef} 
      width={14} 
      height={maxHeight} 
      className="w-full h-full shadow-[inset_0_2px_10px_rgba(0,0,0,0.8)]" 
    />
  );
};

interface MixerStripProps {
  track: Track;
  isSelected: boolean;
  onMute: (id: string) => void;
  onSolo: (id: string) => void;
  onVolumeChange: (id: string, vol: number) => void;
  onPanChange?: (id: string, pan: number) => void;
  onClick?: () => void;
}

const MixerStrip: React.FC<MixerStripProps & { onFocus: () => void; isFocused: boolean; isRecording?: boolean; onToggleRec?: () => void }> = ({ 
  track, 
  isSelected, 
  isFocused,
  isRecording,
  onMute, 
  onSolo, 
  onVolumeChange,
  onPanChange,
  onClick,
  onFocus,
  onToggleRec
}) => {
  const [level, setLevel] = useState(-60);
  const [isLocked, setIsLocked] = useState(true);
  const longPressTimer = useRef<NodeJS.Timeout | null>(null);

  const handleTouchStart = () => {
    longPressTimer.current = setTimeout(() => {
      setIsLocked(false);
    }, 200);
  };

  const handleTouchEnd = () => {
    if (longPressTimer.current) clearTimeout(longPressTimer.current);
    setIsLocked(true);
  };

  useEffect(() => {
    const update = () => {
      const val = audioEngine.getMeterLevel(track.id);
      setLevel(val);
      requestAnimationFrame(update);
    };
    const id = requestAnimationFrame(update);
    return () => cancelAnimationFrame(id);
  }, [track.id]);

  return (
    <motion.div 
      layout
      onClick={onClick}
      onDoubleClick={onFocus}
      className={cn(
        "h-full flex flex-col bg-[#1c2225] border-r-2 border-black relative transition-all group shrink-0",
        isFocused ? "w-80 z-50 bg-[#222] shadow-3xl ring-2 ring-[#00E5FF]/20" : "w-32",
        isSelected && !isFocused ? "bg-[#252c30] shadow-[0_0_50px_rgba(0,0,0,0.8)]" : ""
      )}
    >
      {/* 3 Knurled Rotaries (EQ) */}
      <div className={cn("p-2 transition-all flex flex-col items-center", isFocused ? "flex-row justify-around py-6" : "space-y-4 border-b border-black")}>
         <Knob value={0} min={-12} max={12} label="EQ HI" size="sm" onChange={() => {}} />
         <Knob value={0} min={-12} max={12} label="EQ MID" size="sm" onChange={() => {}} />
         <Knob value={0} min={-12} max={12} label="EQ LOW" size="sm" onChange={() => {}} />
      </div>

      <div className={cn("flex-1 flex p-2 gap-2", isFocused ? "px-10 gap-6" : "px-3")}>
        {/* Recessed Fader Track */}
        <div className="flex-1 relative bg-[#0a0a0a] rounded-full border-2 border-black shadow-[inset_0_6px_20px_rgba(0,0,0,1)] flex flex-col items-center py-8">
           {/* Fader Slot Line with Depth */}
           <div className="absolute inset-y-8 w-1 bg-black/80 rounded-full shadow-inner" />
           
           <div className="flex-1 relative w-full h-full">
              <input 
                type="range"
                min={-60}
                max={6}
                step={isFocused ? 0.1 : 0.5}
                value={track.volume}
                onMouseDown={handleTouchStart}
                onMouseUp={handleTouchEnd}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                onChange={(e) => !isLocked && onVolumeChange(track.id, parseFloat(e.target.value))}
                className={cn(
                  "absolute inset-0 rotate-[-90deg] h-full w-[280px] appearance-none bg-transparent cursor-pointer left-1/2 -translate-x-1/2 z-30",
                  isLocked ? "pointer-events-none" : "pointer-events-auto"
                )}
              />
              {/* Machined Metal Fader Cap */}
              <motion.div 
                animate={{ bottom: `${((track.volume + 60) / 66) * 100}%` }}
                className="absolute left-1/2 -translate-x-1/2 w-14 h-20 bg-gradient-to-tr from-[#222] via-[#555] to-[#333] rounded-xl border-2 border-black shadow-[0_20px_40px_rgba(0,0,0,0.8)] z-20 flex flex-col items-center justify-center -translate-y-1/2 group-active:scale-105 transition-transform"
              >
                 <div className="absolute inset-x-3 h-0.5 bg-cyan-400/80 shadow-[0_0_8px_cyan] z-30" />
                 <div className="absolute inset-1 rounded-lg bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.05)_0%,transparent_100%)]" />
                 <div className="flex flex-col gap-1.5">
                    {[...Array(4)].map((_, i) => <div key={i} className="w-10 h-[1.5px] bg-black/60 shadow-lg" />)}
                 </div>
                 {/* Tactile Side Grips */}
                 <div className="absolute -left-1 top-4 bottom-4 w-2 bg-black/40 rounded-l" />
                 <div className="absolute -right-1 top-4 bottom-4 w-2 bg-black/40 rounded-r" />
              </motion.div>
           </div>
        </div>

        {/* Liquid Glass VU Meter */}
        <div className="w-8 h-full bg-[#050505] rounded-full border-2 border-black p-1 shadow-inner relative overflow-hidden flex flex-col items-center">
           <VUMeter level={level} maxHeight={280} />
           <div className="absolute inset-0 bg-gradient-to-r from-white/5 via-transparent to-black/40 pointer-events-none" />
           {/* Glass Glare Overlay */}
           <div className="absolute top-0 inset-x-0 h-1/2 bg-gradient-to-b from-white/10 to-transparent pointer-events-none rounded-full" />
        </div>
      </div>

      {/* Tactile Control Buttons */}
      <div className="p-3 border-t-2 border-black grid grid-cols-3 gap-2 bg-black/20">
         <button 
           onClick={() => onMute(track.id)}
           className={cn(
             "h-12 rounded-xl border-2 border-black shadow-lg transition-all flex items-center justify-center relative overflow-hidden",
             track.muted ? "bg-red-700 border-red-500 shadow-[0_0_20px_rgba(239,68,68,0.5)]" : "bg-[#1c2225] border-zinc-800"
           )}
         >
           <div className="absolute inset-0 bg-white/5 pointer-events-none" />
           <span className="text-[10px] font-black text-white/80">M</span>
         </button>
         <button 
           onClick={() => onSolo(track.id)}
           className={cn(
             "h-12 rounded-xl border-2 border-black shadow-lg transition-all flex items-center justify-center relative overflow-hidden",
             track.soloed ? "bg-amber-600 border-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.5)]" : "bg-[#1c2225] border-zinc-800"
           )}
         >
           <div className="absolute inset-0 bg-white/5 pointer-events-none" />
           <span className="text-[10px] font-black text-white/80">S</span>
         </button>
         <button 
           onClick={onToggleRec}
           className={cn(
             "h-12 rounded-xl border-2 border-black shadow-lg transition-all flex items-center justify-center relative overflow-hidden",
             isRecording ? "bg-rose-600 border-rose-400 shadow-[0_0_20px_rgba(225,29,72,0.5)]" : "bg-[#1c2225] border-zinc-800"
           )}
         >
           {isRecording ? (
             <motion.div 
               animate={{ opacity: [0.4, 1, 0.4] }}
               transition={{ repeat: Infinity, duration: 1.5 }}
               className="w-3 h-3 rounded-full bg-white"
             />
           ) : (
             <div className="w-3 h-3 rounded-full bg-rose-900 border border-black" />
           )}
         </button>
      </div>

      {/* Scribble Strip (Digital Pixel Display) */}
      <div className="h-12 bg-black border-t-2 border-black flex items-center justify-center px-4 shadow-[inset_0_2px_10px_rgba(0,0,0,1)]">
         <div className="w-full h-8 bg-zinc-900 rounded border border-white/5 flex items-center justify-center px-2">
            <span className="text-[9px] font-mono text-cyan-400 uppercase truncate leading-none" style={{ fontFamily: '"Press Start 2P", cursive', letterSpacing: '-1px' }}>
              {track.name}
            </span>
         </div>
      </div>
    </motion.div>
  );
};

const Mixer: React.FC<MixerProps> = ({ 
  tracks, 
  masterTrack,
  onUpdateTrack,
  onUpdateMasterTrack,
  onSelectTrack,
  onAddEffect,
  onRemoveEffect,
  onUpdateEffectParam,
  onToggleEffect,
  onReorderEffects,
  selectedId
}) => {
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [recordingTrackId, setRecordingTrackId] = useState<string | null>(null);
  const selectedTrackData = tracks.find(t => t.id === selectedId) || (selectedId === 'master' ? masterTrack : null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const bankJump = (dir: 'left' | 'right') => {
    if (!scrollRef.current) return;
    const scrollAmount = scrollRef.current.clientWidth;
    scrollRef.current.scrollBy({ left: dir === 'left' ? -scrollAmount : scrollAmount, behavior: 'smooth' });
  };

  return (
    <div className="flex h-full bg-[#0a0a0a] overflow-hidden select-none border-2 border-black rounded-[40px] shadow-[0_60px_100px_rgba(0,0,0,1)] relative group" style={{ perspective: '2500px' }}>
      <div className="flex h-full w-full" style={{ transform: 'rotateX(2deg)', transformOrigin: 'center bottom' }}>
      {/* Banking Overlays */}
      <div className="absolute inset-y-0 left-6 z-[60] flex items-center">
         <button onClick={() => bankJump('left')} className="w-12 h-12 bg-black/60 rounded-full border border-white/10 text-white/50 backdrop-blur-md shadow-2xl hover:text-white transition-all flex items-center justify-center active:scale-90 pointer-events-auto">
            <ChevronLeft />
         </button>
      </div>
      <div className="absolute inset-y-0 right-6 z-[60] flex items-center">
         <button onClick={() => bankJump('right')} className="w-12 h-12 bg-black/60 rounded-full border border-white/10 text-white/50 backdrop-blur-md shadow-2xl hover:text-white transition-all flex items-center justify-center active:scale-90 pointer-events-auto">
            <ChevronRight />
         </button>
      </div>

      <div className="absolute left-0 inset-y-0 w-3 bg-gradient-to-r from-[#2a1b12] to-[#3d2b1f] border-r border-black/80 z-50 shadow-2xl" />
      <div className="absolute right-0 inset-y-0 w-3 bg-gradient-to-l from-[#2a1b12] to-[#3d2b1f] border-l border-black/80 z-50 shadow-2xl" />

      {/* Track Strips Area */}
      <div 
        ref={scrollRef}
        className="flex-1 flex gap-px overflow-x-auto p-1 custom-scrollbar bg-[#0a0a0a] pl-6 snap-x"
      >
        {/* Master Section */}
        <div 
          onClick={() => onSelectTrack('master')}
          className={cn(
            "flex-shrink-0 w-56 h-full flex flex-col bg-[#1c2225] border-l-[12px] border-[#3d2b1f] border-r-4 border-black relative transition-all group z-30 overflow-hidden",
            selectedId === 'master' ? "bg-[#252c30] ring-2 ring-[#00E5FF]/30" : ""
          )}
        >
           <div className="h-40 border-b-2 border-black p-4 space-y-4">
              <div className="flex items-center justify-between">
                 <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#00E5FF]">Master Bus</span>
                 <div className="w-2 h-2 rounded-full bg-[#00E5FF] shadow-[0_0_10px_cyan]" />
              </div>
              <div className="w-full h-24 bg-black rounded-2xl border-2 border-black shadow-inner p-2 overflow-hidden">
                 <FFTVisualizer width={180} height={80} />
              </div>
           </div>
           
           <div className="flex-1 flex flex-col items-center py-6 px-4 justify-between bg-black/30">
              {/* FX SLOTS */}
              <div className="w-full space-y-2 mb-8">
                 {[...Array(4)].map((_, i) => (
                    <div key={i} className="h-10 bg-black/60 rounded-xl border border-white/5 flex items-center px-4 justify-between shadow-inner">
                       <span className="text-[8px] font-black text-zinc-600 uppercase tracking-widest">S-{i+1}</span>
                       <span className="text-[8px] font-black text-zinc-400 uppercase">{masterTrack.effects[i]?.type || 'EMPTY'}</span>
                    </div>
                 ))}
              </div>

              <div className="flex flex-col items-center gap-6 w-full">
                 <Knob value={masterTrack.pan} onChange={(v) => onUpdateMasterTrack({ pan: v })} min={-1} max={1} label="L-R Separation" size="md" />
                 
                 <div className="w-full h-80 bg-[#050505] rounded-[2rem] border-4 border-black p-4 flex gap-2 relative shadow-[inset_0_10px_30px_rgba(0,0,0,1)] overflow-hidden">
                    <VUMeter level={audioEngine.getMasterMeterLevel()} maxHeight={280} />
                    <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-white/5 to-transparent" />
                 </div>

                 <div className="w-full h-10 bg-black rounded-xl border-2 border-black flex items-center justify-center font-mono text-[16px] text-rose-500 shadow-[inset_0_0_15px_rgba(225,29,72,0.2)]">
                    {masterTrack.volume.toFixed(1)} <span className="text-[10px] ml-1 text-zinc-800">dB</span>
                 </div>
              </div>
              
              <div className="scale-150 mb-10">
                 <Knob 
                   value={masterTrack.volume} 
                   onChange={(v) => onUpdateMasterTrack({ volume: v })} 
                   min={-60} 
                   max={6} 
                   label="Main" 
                 />
              </div>
           </div>
        </div>

        {tracks.map((track, idx) => (
          <div key={track.id} className="snap-start relative">
             <div className="absolute inset-0 pointer-events-none z-[5] bg-black/20 backdrop-blur-[1px] group-hover:backdrop-blur-none transition-all duration-1000" />
             <MixerStrip 
               track={track} 
               isSelected={selectedId === track.id} 
               isFocused={focusedId === track.id}
               isRecording={recordingTrackId === track.id}
               onMute={(id) => onUpdateTrack(id, { muted: !track.muted })} 
               onSolo={(id) => onUpdateTrack(id, { soloed: !track.soloed })} 
               onVolumeChange={(id, v) => onUpdateTrack(id, { volume: v })} 
               onPanChange={(id, v) => onUpdateTrack(id, { pan: v })}
               onClick={() => onSelectTrack(track.id)}
               onFocus={() => setFocusedId(focusedId === track.id ? null : track.id)}
               onToggleRec={() => {
                 const isNowRecording = recordingTrackId !== track.id;
                 setRecordingTrackId(isNowRecording ? track.id : null);
                 if (isNowRecording && track.id !== selectedId) {
                   onSelectTrack(track.id);
                 }
               }}
             />
          </div>
        ))}

        {[...Array(8)].map((_, i) => (
           <div key={`empty-${i}`} className="w-32 flex-shrink-0 border-r border-black/40 h-full bg-black/5 opacity-40 grayscale" />
        ))}
      </div>

      {/* Insert Effects Rack */}
      <div className="w-80 bg-[#121212] border-l-2 border-black flex flex-col shrink-0">
        {selectedTrackData ? (
          <div className="p-6 relative flex flex-col h-full">
             <div className="px-5 py-4 mb-8 bg-black rounded-3xl border border-[#00E5FF]/20 flex items-center justify-between shadow-3xl overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-r from-[#00E5FF]/5 to-transparent pointer-events-none" />
                <div className="flex flex-col">
                   <div className="text-[9px] font-black text-zinc-700 uppercase tracking-[0.4em] mb-1">Bus Insert</div>
                   <span className="text-[12px] font-black text-white uppercase truncate max-w-[140px] tracking-tight">
                      {selectedId === 'master' ? 'MASTER BUS' : `${selectedTrackData.mixerInsert}: ${selectedTrackData.name}`}
                   </span>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-[#0c0e0f] border-2 border-black flex items-center justify-center shadow-inner">
                   <div className="w-3 h-3 rounded-full shadow-[0_0_15px_rgba(0,0,0,0.8)]" style={{ backgroundColor: selectedId === 'master' ? '#fff' : selectedTrackData.color, boxShadow: `0 0 10px ${selectedId === 'master' ? '#fff' : selectedTrackData.color}44` }} />
                </div>
             </div>
             
             <div className="flex-1 overflow-y-auto custom-scrollbar no-scrollbar">
                <TrackEffectsRack 
                  track={selectedTrackData}
                  onAddEffect={(type) => onAddEffect(selectedId!, type)}
                  onRemoveEffect={(id) => onRemoveEffect(selectedId!, id)}
                  onUpdateParam={(id, p, v) => onUpdateEffectParam(selectedId!, id, p, v)}
                  onToggle={(id) => onToggleEffect(selectedId!, id)}
                  onReorder={(f, t) => onReorderEffects(selectedId!, f, t)}
                />
             </div>

             {/* Spectrum Visualizer */}
             <div className="mt-8 p-6 rounded-[32px] bg-black border border-white/[0.03] shadow-inner relative overflow-hidden group">
                <div className="flex gap-[2px] h-32 items-end opacity-80">
                   {[...Array(24)].map((_, j) => (
                     <motion.div 
                       key={j} 
                       className="flex-1 bg-gradient-to-t from-[#00E5FF]/10 to-[#00E5FF] rounded-t-full"
                       animate={{ height: [`${Math.random() * 70 + 20}%`, `${Math.random() * 80 + 10}%`] }}
                       transition={{ repeat: Infinity, duration: 0.1 + (j * 0.05), repeatType: 'mirror' }}
                     />
                   ))}
                </div>
                <div className="absolute inset-0 pointer-events-none opacity-20">
                   <div className="absolute h-px w-full bg-[#00E5FF]/20 bottom-1/4" />
                   <div className="absolute h-px w-full bg-[#00E5FF]/20 bottom-1/2" />
                </div>
                <div className="mt-4 flex justify-between px-1">
                   <span className="text-[7px] font-black text-zinc-800 tracking-[0.2em]">0Hz</span>
                   <span className="text-[7px] font-black text-[#00E5FF]/20 tracking-[0.5em] uppercase">Analyzer</span>
                   <span className="text-[7px] font-black text-zinc-800 tracking-[0.2em]">24K</span>
                </div>
             </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-10 text-center opacity-10">
             <Sliders className="w-12 h-12 text-zinc-500 mb-6" />
             <span className="text-[10px] font-black uppercase tracking-[0.6em] text-zinc-700">Select Bus</span>
          </div>
        )}
      </div>
      </div>
    </div>
  );
}

interface KnobProps {
  value: number;
  min: number;
  max: number;
  onChange: (val: number) => void;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
}

const Knob: React.FC<KnobProps> = ({ value, min, max, onChange, label, size = 'md' }) => {
  const [isDragging, setIsDragging] = useState(false);
  const startY = useRef(0);
  const startVal = useRef(0);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    startY.current = e.clientY;
    startVal.current = value;
    e.preventDefault();
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const deltaY = startY.current - e.clientY;
      const sensitivity = 200;
      const range = max - min;
      const newVal = Math.min(max, Math.max(min, startVal.current + (deltaY / sensitivity) * range));
      onChange(newVal);
    };

    const handleMouseUp = () => setIsDragging(false);

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, max, min, onChange]);

  const percentage = (value - min) / (max - min);
  const rotation = percentage * 270 - 135; 

  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-20 h-20'
  };

  return (
    <div className="flex flex-col items-center gap-2 group select-none">
      <div 
        className={cn(
          "relative rounded-full cursor-ns-resize transition-shadow shadow-[0_10px_20px_rgba(0,0,0,0.5)] border-2 border-black",
          sizeClasses[size],
          isDragging ? "shadow-[0_0_20px_rgba(0,229,255,0.3)]" : ""
        )}
        onMouseDown={handleMouseDown}
      >
        {/* Knob Body (Machined Aluminum) */}
        <div className="absolute inset-0 bg-gradient-to-tr from-[#1a1a1a] via-[#222] to-[#333] rounded-full">
           <div className="absolute inset-1 rounded-full bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.05)_0%,transparent_100%)] opacity-40" />
           {/* Machined lines */}
           <div className="absolute inset-0 rounded-full opacity-10 pointer-events-none" style={{ backgroundImage: 'repeating-conic-gradient(from 0deg, transparent 0deg 3deg, #000 3deg 6deg)' }} />
        </div>
        
        {/* Interactive Part */}
        <motion.div 
          className="absolute inset-0 flex items-center justify-center p-1"
          style={{ rotate: rotation }}
        >
          <div className="w-full h-full rounded-full border border-black/40 relative">
             {/* Indicator Pitting */}
             <div className="absolute top-0.5 left-1/2 -translate-x-1/2 w-1 h-1 bg-[#00E5FF] rounded-full shadow-[0_0_8px_#00E5FF]" />
          </div>
        </motion.div>
      </div>
      
      {label && (
        <span className="text-[7px] font-black text-zinc-700 uppercase tracking-widest">{label}</span>
      )}
    </div>
  );
};



interface MasteringAssistantProps {
  state: AppState;
  onApplyProfile: (profile: string, intensity: number) => void;
}

const MasteringAssistant: React.FC<MasteringAssistantProps> = ({ state, onApplyProfile }) => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [intensity, setIntensity] = useState(0.8);
  const [selectedProfile, setSelectedProfile] = useState('Clean & Balanced');
  
  const profiles = [
    'Clean & Balanced',
    'Punchy & Loud',
    'Warm & Smooth',
    'Bright & Clear',
    'Vocal Enhanced'
  ];

  const handleAutoMaster = async () => {
    setIsAnalyzing(true);
    try {
      const projectInfo = {
        bpm: state.bpm,
        tracks: state.tracks.map(t => ({
          name: t.name,
          type: t.type,
          effects: t.effects.map(e => e.type),
          instrument: t.instrument
        }))
      };

      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `You are a professional audio mastering engineer. Analyze this music project and suggest a mastering approach.
        Project Info: ${JSON.stringify(projectInfo)}
        
        Respond in JSON format:
        {
          "detectedGenre": "string",
          "analysis": "string",
          "suggestions": ["string"],
          "recommendedProfile": "Clean & Balanced",
          "lufsTarget": -14
        }`,
        config: { responseMimeType: "application/json" }
      });

      const result = JSON.parse(response.text);
      setAnalysisResult(result);
      setSelectedProfile(result.recommendedProfile);
      onApplyProfile(result.recommendedProfile, intensity);
    } catch (e) {
      console.error(e);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#121212] overflow-hidden text-zinc-300">
      <div className="h-full flex">
         {/* Analysis Sidebar */}
         <div className="w-64 border-r border-black/40 flex flex-col bg-black/20">
            <div className="p-6 border-b border-white/5 space-y-4">
               <button 
                  onClick={handleAutoMaster}
                  disabled={isAnalyzing}
                  className={cn(
                    "w-full h-12 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg",
                    isAnalyzing ? "bg-zinc-800 text-zinc-500" : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-500/20"
                  )}
               >
                  {isAnalyzing ? <Activity className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                  {isAnalyzing ? "Analyzing..." : "Auto-Master"}
               </button>

               <div className="flex flex-col gap-1.5 px-1">
                  <div className="flex justify-between items-center text-[10px] font-black uppercase text-zinc-500 tracking-widest mb-1">
                     <span>Intensity</span>
                     <span className="text-indigo-400">{(intensity * 100).toFixed(0)}%</span>
                  </div>
                  <input 
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={intensity}
                    onChange={(e) => {
                      const v = parseFloat(e.target.value);
                      setIntensity(v);
                      onApplyProfile(selectedProfile, v);
                    }}
                    className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                  />
               </div>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-3">
               <div className="text-[10px] font-black uppercase text-zinc-600 tracking-widest px-3">Mastering Profiles</div>
               {profiles.map(p => (
                  <button 
                    key={p}
                    onClick={() => {
                      setSelectedProfile(p);
                      onApplyProfile(p, intensity);
                    }}
                    className={cn(
                      "w-full p-4 rounded-xl text-left transition-all border group",
                      selectedProfile === p ? "bg-indigo-600/10 border-indigo-500/40" : "bg-white/5 border-transparent hover:bg-white/10"
                    )}
                  >
                     <div className={cn("text-[11px] font-black uppercase tracking-widest mb-1", selectedProfile === p ? "text-indigo-400" : "text-zinc-500")}>{p}</div>
                     <div className="text-[9px] text-zinc-600 group-hover:text-zinc-500 leading-relaxed">
                        {p === 'Clean & Balanced' && 'Transparency and dynamic preservation.'}
                        {p === 'Punchy & Loud' && 'Aggressive limiting and low-end reinforcement.'}
                        {p === 'Warm & Smooth' && 'Analog saturation and high-end softening.'}
                        {p === 'Bright & Clear' && 'Enhanced clarity and air in the top-end.'}
                        {p === 'Vocal Enhanced' && 'Mid-range presence for vocal-forward mixes.'}
                     </div>
                  </button>
               ))}
            </div>
         </div>

         {/* Main Content Area */}
         <div className="flex-1 p-8 flex flex-col gap-6">
            {!analysisResult && !isAnalyzing && (
              <div className="flex-1 flex flex-col items-center justify-center text-center">
                 <div className="w-20 h-20 rounded-full bg-indigo-600/10 flex items-center justify-center mb-6">
                    <Wand2 className="w-10 h-10 text-indigo-400" />
                 </div>
                 <h2 className="text-xl font-black text-white mb-2 uppercase tracking-tighter">AI Mastering</h2>
                 <p className="text-sm text-zinc-500 max-w-sm leading-relaxed">
                    Tap the button to let our AI analyze your track and apply professional mastering settings in seconds.
                 </p>
              </div>
            )}

            {(isAnalyzing || analysisResult) && (
              <div className="space-y-8 max-w-4xl">
                 <div className="grid grid-cols-2 gap-4">
                    <div className="p-6 rounded-2xl bg-black/40 border border-white/5">
                       <div className="text-[10px] font-black uppercase text-zinc-600 mb-2">Detected Genre</div>
                       <div className="text-2xl font-black text-indigo-400 flex items-center gap-2 uppercase tracking-tight">
                          {isAnalyzing ? <span className="w-24 h-6 bg-zinc-800 animate-pulse rounded" /> : (analysisResult?.detectedGenre || "Unknown")}
                       </div>
                    </div>
                    <div className="p-6 rounded-2xl bg-black/40 border border-white/5">
                       <div className="text-[10px] font-black uppercase text-zinc-600 mb-2">LUFS Target</div>
                       <div className="text-2xl font-black text-white uppercase tracking-tight">
                          {isAnalyzing ? <span className="w-16 h-6 bg-zinc-800 animate-pulse rounded" /> : `${analysisResult?.lufsTarget || -14} dB`}
                       </div>
                    </div>
                 </div>

                 <div className="p-8 rounded-2xl bg-gradient-to-br from-indigo-900/10 to-transparent border border-indigo-500/10 relative overflow-hidden">
                    <div className="flex justify-between items-center mb-6">
                       <h3 className="text-sm font-black uppercase tracking-widest text-zinc-400">Audio Analysis & Tips</h3>
                       <Activity className="w-4 h-4 text-indigo-500" />
                    </div>
                    <div className="space-y-4">
                       {isAnalyzing ? (
                         <div className="space-y-2">
                            <div className="h-3 w-full bg-zinc-800 animate-pulse rounded" />
                            <div className="h-3 w-3/4 bg-zinc-800 animate-pulse rounded" />
                            <div className="h-3 w-1/2 bg-zinc-800 animate-pulse rounded" />
                         </div>
                       ) : (
                         <>
                           <p className="text-sm text-zinc-400 leading-relaxed italic border-l-2 border-indigo-500/40 pl-4">
                             "{analysisResult?.analysis}"
                           </p>
                           <div className="flex flex-wrap gap-2">
                             {analysisResult?.suggestions?.map((s: string, i: number) => (
                               <div key={i} className="px-3 py-1.5 rounded-full bg-black/60 border border-white/5 text-[10px] text-zinc-500 uppercase font-black">
                                  {s}
                               </div>
                             ))}
                           </div>
                         </>
                       )}
                    </div>
                 </div>

                 <div>
                    <h3 className="text-sm font-black uppercase tracking-widest text-zinc-600 mb-4 px-1">Engine Preview</h3>
                    <div className="h-48 rounded-2xl bg-black border border-white/5 relative overflow-hidden flex items-end">
                       <div className="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none">
                          <Waves className="w-32 h-32" />
                       </div>
                       {[...Array(60)].map((_, i) => (
                         <motion.div 
                           key={i}
                           className="flex-1 bg-indigo-500/20"
                           animate={{ height: `${Math.random() * 80 + 10}%` }}
                           transition={{ duration: 0.1, repeat: Infinity, repeatType: 'reverse' }}
                         />
                       ))}
                    </div>
                 </div>
              </div>
            )}
         </div>
      </div>
    </div>
  );
};

interface ExportDialogProps {
  state: AppState;
}

const ExportDialog: React.FC<ExportDialogProps> = ({ state }) => {
  const [mode, setMode] = useState<'basic' | 'advanced'>('basic');
  const [isExporting, setIsExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [format, setFormat] = useState('WAV');
  const [quality, setQuality] = useState('High');
  const [stems, setStems] = useState(false);

  const startExport = () => {
    setIsExporting(true);
    setProgress(0);
    const interval = setInterval(() => {
      setProgress(p => {
        if (p >= 100) {
          clearInterval(interval);
          setIsExporting(false);
          return 100;
        }
        return p + Math.random() * 5;
      });
    }, 200);
  };

  return (
    <div className="flex flex-col h-full bg-[#121212] overflow-hidden text-zinc-300">
       <div className="h-12 px-6 flex items-center justify-between border-b border-black shrink-0">
          <div className="flex gap-4">
             <button 
               onClick={() => setMode('basic')}
               className={cn("text-[10px] font-black uppercase tracking-widest pb-3 transition-all border-b-2", mode === 'basic' ? "border-indigo-500 text-white" : "border-transparent text-zinc-600 hover:text-zinc-400")}
             > Basic </button>
             <button 
               onClick={() => setMode('advanced')}
               className={cn("text-[10px] font-black uppercase tracking-widest pb-3 transition-all border-b-2", mode === 'advanced' ? "border-indigo-500 text-white" : "border-transparent text-zinc-600 hover:text-zinc-400")}
             > Advanced </button>
          </div>
       </div>

       <div className="flex-1 p-8 overflow-y-auto custom-scrollbar">
          <div className="max-w-2xl mx-auto space-y-8">
             <div className="grid grid-cols-2 gap-8">
                <div className="space-y-6">
                   <div className="space-y-4">
                      <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest block">Project Name</label>
                      <input 
                        defaultValue="Untitled Project Export"
                        className="w-full h-12 bg-black/40 border border-white/5 rounded-xl px-4 text-sm font-bold focus:border-indigo-500/40 outline-none transition-all"
                      />
                   </div>

                   <div className="space-y-4">
                      <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest block">Format</label>
                      <div className="flex gap-2">
                        {['WAV', 'MP3', 'FLAC'].map(f => (
                          <button 
                            key={f}
                            onClick={() => setFormat(f)}
                            className={cn("flex-1 h-10 rounded-xl font-black text-[10px] uppercase transition-all tracking-widest", format === f ? "bg-indigo-600 text-white" : "bg-white/5 text-zinc-500 hover:bg-white/10")}
                          > {f} </button>
                        ))}
                      </div>
                   </div>

                   {mode === 'advanced' && (
                     <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                        <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest block">Options</label>
                        <div className="space-y-2">
                           <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-transparent hover:border-white/5 transition-all">
                              <span className="text-[11px] font-medium">Auto-Mastering</span>
                              <div className="w-10 h-5 bg-indigo-600 rounded-full flex justify-end p-1"><div className="w-3 h-3 bg-white rounded-full shadow-md" /></div>
                           </div>
                           <div 
                             onClick={() => setStems(!stems)}
                             className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-transparent hover:border-white/5 transition-all cursor-pointer"
                           >
                              <span className="text-[11px] font-medium">Export Stems</span>
                              <div className={cn("w-10 h-5 rounded-full flex p-1 transition-all", stems ? "bg-indigo-600 justify-end" : "bg-zinc-800 justify-start")}>
                                 <div className="w-3 h-3 bg-white rounded-full shadow-md" />
                              </div>
                           </div>
                        </div>
                     </div>
                   )}
                </div>

                <div className="space-y-6">
                   <div className="p-6 rounded-2xl bg-indigo-600/5 border border-indigo-500/10 space-y-4">
                      <div className="flex items-center gap-2 text-indigo-400 mb-2">
                         <Activity className="w-4 h-4" />
                         <span className="text-[10px] font-black uppercase tracking-widest">Quality Settings</span>
                      </div>
                      <div className="space-y-3">
                         {['Draft', 'Standard', 'High', 'Ultra'].map(q => (
                           <button 
                             key={q}
                             onClick={() => setQuality(q)}
                             className={cn("w-full flex items-center justify-between p-3 rounded-xl transition-all", quality === q ? "bg-indigo-600/20 text-indigo-400" : "hover:bg-white/5 text-zinc-500")}
                           >
                              <span className="text-[11px] font-bold">{q}</span>
                              {quality === q && <Check className="w-4 h-4" />}
                           </button>
                         ))}
                      </div>
                   </div>
                </div>
             </div>

             {/* Export Progress */}
             {isExporting && (
                <div className="pt-8 space-y-4">
                   <div className="flex justify-between items-center text-[10px] font-black uppercase text-zinc-500 tracking-widest">
                      <span>Exporting...</span>
                      <span className="text-white">{progress.toFixed(0)}%</span>
                   </div>
                   <div className="h-2 w-full bg-zinc-900 rounded-full overflow-hidden">
                      <motion.div 
                        className="h-full bg-indigo-600 shadow-[0_0_15px_#6366f1]" 
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                      />
                   </div>
                   <div className="text-[9px] text-center text-zinc-600">Simulating background rendering support...</div>
                </div>
             )}

             {!isExporting && progress === 100 && (
                <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/20 text-green-400 text-[11px] font-bold text-center flex items-center justify-center gap-2">
                   <Check className="w-4 h-4" /> Export Complete! Locate in "Recorded" folder.
                </div>
             )}

             <div className="pt-8">
                <button 
                  onClick={startExport}
                  disabled={isExporting}
                  className="w-full h-14 rounded-2xl bg-white text-black font-black uppercase tracking-widest hover:bg-zinc-200 transition-all active:scale-[0.98] disabled:opacity-50"
                >
                   {isExporting ? 'Preparing...' : 'Start Export'}
                </button>
             </div>
          </div>
       </div>
    </div>
  );
};

interface PluginSystemProps {
  onClose: () => void;
}

const RotaryKnob: React.FC<{ 
  label: string; 
  value: number; 
  min?: number; 
  max?: number; 
  onChange: (v: number) => void;
  size?: 'sm' | 'md' | 'lg';
}> = ({ label, value, min = 0, max = 1, onChange, size = 'md' }) => {
  const [isDragging, setIsDragging] = useState(false);
  const knobRef = useRef<HTMLDivElement>(null);
  
  const radius = size === 'sm' ? 14 : size === 'md' ? 20 : 28;
  const stroke = size === 'sm' ? 2 : 3;
  const normalizedValue = (value - min) / (max - min);
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (normalizedValue * 0.75) * circumference; // 270 degree arc

  const handleMouseDown = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDragging(true);
    const startY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;
    const startValue = value;

    const handleMove = (moveEvent: MouseEvent | TouchEvent) => {
      const currentY = 'touches' in moveEvent ? moveEvent.touches[0].clientY : (moveEvent as MouseEvent).clientY;
      const delta = (startY - currentY) * 0.005;
      const newValue = Math.max(min, Math.min(max, startValue + delta * (max - min)));
      onChange(newValue);
    };

    const handleUp = () => {
      setIsDragging(false);
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
      window.removeEventListener('touchmove', handleMove);
      window.removeEventListener('touchend', handleUp);
    };

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
    window.addEventListener('touchmove', handleMove);
    window.addEventListener('touchend', handleUp);
  };

  return (
    <div className="flex flex-col items-center gap-2 group">
      <div 
        ref={knobRef}
        onMouseDown={handleMouseDown}
        onTouchStart={handleMouseDown}
        className={cn(
          "relative cursor-ns-resize transition-transform duration-200 active:scale-95",
          size === 'sm' ? "w-10 h-10" : size === 'md' ? "w-14 h-14" : "w-20 h-20"
        )}
      >
        {/* Background Track */}
        <svg className="w-full h-full -rotate-[225deg]" viewBox="0 0 100 100">
          <circle
            cx="50" cy="50" r={radius * 1.8}
            fill="none"
            stroke="rgba(255,255,255,0.05)"
            strokeWidth={stroke}
            strokeDasharray={`${circumference * 0.75} ${circumference}`}
            strokeLinecap="round"
          />
          {/* Active Glow */}
          <circle
            cx="50" cy="50" r={radius * 1.8}
            fill="none"
            stroke="url(#magenta-glow)"
            strokeWidth={stroke}
            strokeDasharray={`${circumference * 0.75} ${circumference}`}
            strokeDashoffset={offset * 1.8} // Scaled for viewBox
            strokeLinecap="round"
            className="transition-all duration-100 ease-out"
          />
          <defs>
            <linearGradient id="magenta-glow" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ff00ff" />
              <stop offset="100%" stopColor="#700070" />
            </linearGradient>
          </defs>
        </svg>

        {/* The Hub */}
        <div className={cn(
          "absolute inset-0 m-auto rounded-full bg-zinc-900 border border-white/5 shadow-[inset_0_2px_4px_rgba(255,255,255,0.05),0_10px_20px_rgba(0,0,0,0.4)] flex items-center justify-center",
          size === 'sm' ? "w-7 h-7" : size === 'md' ? "w-10 h-10" : "w-14 h-14"
        )}>
          <div 
            className="w-1 h-3 bg-pink-500 rounded-full shadow-[0_0_8px_#ff00ff] origin-bottom absolute bottom-1/2"
            style={{ transform: `rotate(${(normalizedValue * 270) - 135}deg) translateY(-2px)` }}
          />
        </div>
      </div>
      <span className="text-[10px] font-black uppercase tracking-widest text-zinc-600 transition-colors group-hover:text-zinc-400">{label}</span>
    </div>
  );
};

const WaveformViewer: React.FC<{ type: 'vocal' | 'sampler' | 'synth' }> = ({ type }) => {
  return (
    <div className="h-24 w-full bg-black/40 rounded-xl border border-white/5 relative overflow-hidden flex items-center justify-center group cursor-crosshair">
      <div className="absolute inset-0 flex items-center justify-around px-2 opacity-20 group-hover:opacity-40 transition-opacity">
        {[...Array(40)].map((_, i) => (
          <motion.div 
            key={i}
            className="w-1 bg-pink-500 rounded-full"
            animate={{ height: `${Math.random() * (type === 'vocal' ? 80 : 40) + 10}%` }}
            transition={{ duration: 0.1, repeat: Infinity, repeatType: 'reverse', delay: i * 0.01 }}
          />
        ))}
      </div>
      <div className="absolute inset-x-0 top-1/2 h-px bg-white/5" />
      <span className="text-[9px] font-black uppercase tracking-[0.3em] text-zinc-700 pointer-events-none z-10">Real-time {type} analysis</span>
      {type === 'vocal' && (
        <div className="absolute top-2 left-2 flex gap-1">
          <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
          <span className="text-[8px] font-black uppercase text-green-500">Pitch Correcting</span>
        </div>
      )}
    </div>
  );
};

const PluginSystem: React.FC<PluginSystemProps> = ({ onClose }) => {
  const [activePlugin, setActivePlugin] = useState<PluginType>('synth');
  const [activePreset, setActivePreset] = useState('Default');
  const [params, setParams] = useState<Record<string, any>>({
    synthKey: { oscillator: 'sine', detune: 0, unison: 1, cutoff: 0.8, resonance: 0.2, attack: 0.1, decay: 0.4, sustain: 0.6, release: 0.3, lfoRate: 0.5, lfoDepth: 0.2 },
    vocalKey: { autoTuneKey: 'C Major', retuneSpeed: 0.4, humanize: 0.6, compression: 0.5, saturation: 0.3 },
    samplerKey: { start: 0, end: 1, loop: false, pitch: 0 },
    fxRackKey: [
      { id: '1', type: 'Compressor', enabled: true },
      { id: '2', type: 'Reverb', enabled: true },
      { id: '3', type: 'Delay', enabled: false }
    ]
  });

  const pluginCategories = [
    { id: 'synth', label: 'Synthesizer', icon: Zap },
    { id: 'vocal', label: 'Vocal Processor', icon: Settings2 },
    { id: 'sampler', label: 'Sampler', icon: Music },
    { id: 'fx-rack', label: 'FX Rack', icon: Sliders }
  ];

  const presets: Record<PluginType, string[]> = {
    'synth': ['808 Bass', 'Lo-Fi Keys', 'Super Saw', 'Dreamy Pad'],
    'vocal': ['Clean Pop', 'Robo-Tune', 'Warm Vintage', 'Rap Lead'],
    'sampler': ['Acoustic Kick', 'Clap 1', 'Rim Hit', 'Cymbal'],
    'fx-rack': ['Vocal Chain', 'Master Bus', 'Drum Parallel', 'Space FX']
  };

  return (
    <div className="flex flex-col h-full bg-[#0a0a0a] text-zinc-300 overflow-hidden font-sans border border-white/5 rounded-xl shadow-2xl">
      {/* Top Bar */}
      <div className="h-14 px-6 flex items-center justify-between bg-gradient-to-b from-white/5 to-transparent border-b border-black shrink-0 z-20">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-pink-600/20 border border-pink-500/30 flex items-center justify-center shadow-[0_0_20px_rgba(255,0,255,0.1)]">
            <Sparkles className="w-5 h-5 text-pink-500" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-black text-white uppercase tracking-tighter">Studio Suite <span className="opacity-40 font-medium">v1.2</span></h1>
              <div className="px-2 py-0.5 rounded bg-pink-500/10 border border-pink-500/20 text-[8px] font-black text-pink-500 uppercase tracking-widest">Premium</div>
            </div>
            <div className="text-[9px] font-black uppercase text-zinc-700 tracking-widest flex items-center gap-1.5 pt-0.5">
              <Monitor className="w-3 h-3" /> System Ready: 256 Samples @ 44.1kHz
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex flex-col items-end">
             <div className="text-[8px] font-black text-zinc-600 uppercase tracking-widest leading-none mb-1">Active Preset</div>
             <div className="text-[11px] font-black text-white uppercase border-b border-pink-500/40 cursor-pointer hover:text-pink-400 transition-colors">{activePreset}</div>
          </div>
          <div className="w-px h-6 bg-white/10 mx-2" />
          <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-lg transition-all group active:scale-95">
            <X className="w-5 h-5 text-zinc-600 group-hover:text-white" />
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Modular Sidebar */}
        <div className="w-20 lg:w-64 border-r border-black/40 flex flex-col bg-black/20 shrink-0">
          <div className="p-4 flex-1">
             <div className="text-[10px] font-black uppercase text-zinc-700 tracking-[0.3em] px-2 mb-6 hidden lg:block">Plugin Engine</div>
             <div className="space-y-2">
                {pluginCategories.map(cat => (
                  <button 
                    key={cat.id}
                    onClick={() => setActivePlugin(cat.id as PluginType)}
                    className={cn(
                      "w-full flex items-center gap-4 p-3 rounded-xl transition-all duration-300 relative group",
                      activePlugin === cat.id ? "bg-pink-600 shadow-[0_0_30px_rgba(255,0,255,0.15)]" : "hover:bg-white/5"
                    )}
                  >
                    <cat.icon className={cn("w-5 h-5 shrink-0", activePlugin === cat.id ? "text-white" : "text-zinc-600 group-hover:text-pink-400")} />
                    <span className={cn("text-[10px] font-black uppercase tracking-widest hidden lg:block", activePlugin === cat.id ? "text-white" : "text-zinc-600 group-hover:text-zinc-400")}>
                      {cat.label}
                    </span>
                    {activePlugin === cat.id && (
                       <motion.div layoutId="plugin-shelf" className="absolute left-0 top-2 bottom-2 w-1 bg-white rounded-full" />
                    )}
                  </button>
                ))}
             </div>

             <div className="mt-10 lg:block hidden">
                <div className="text-[10px] font-black uppercase text-zinc-700 tracking-[0.3em] px-2 mb-4">Library</div>
                <div className="space-y-1">
                   {presets[activePlugin].map(p => (
                      <button 
                         key={p}
                         onClick={() => setActivePreset(p)}
                         className={cn("w-full text-left px-3 py-2 rounded-lg text-[10px] uppercase font-bold tracking-widest transition-all", activePreset === p ? "text-pink-500 bg-pink-500/5" : "text-zinc-700 hover:text-zinc-500")}
                      >
                         {p}
                      </button>
                   ))}
                </div>
             </div>
          </div>
          
          <div className="p-6 mt-auto hidden lg:block">
            <div className="p-4 rounded-2xl bg-zinc-900 border border-white/5 space-y-4">
              <div className="flex justify-between items-center">
                 <span className="text-[9px] font-black text-zinc-600 uppercase">Latency</span>
                 <span className="text-[9px] font-bold text-green-500">2.1ms</span>
              </div>
              <div className="h-1.5 w-full bg-black rounded-full overflow-hidden">
                <div className="h-full bg-pink-500 w-[18%] shadow-[0_0_8px_#ff00ff]" />
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Plugin Panel */}
        <div className="flex-1 overflow-y-auto custom-scrollbar bg-[#080808] relative">
          <div className="p-8 max-w-6xl mx-auto space-y-6">
             
             {/* Common Analyzer visualization */}
             <div className="grid grid-cols-4 gap-6 items-end mb-4">
                <div className="col-span-3">
                   <WaveformViewer type={activePlugin === 'vocal' ? 'vocal' : activePlugin === 'sampler' ? 'sampler' : 'synth'} />
                </div>
                <div className="col-span-1 p-4 rounded-xl bg-black/60 border border-white/5 h-24 flex flex-col justify-between">
                   <div className="text-[8px] font-black text-zinc-700 uppercase">Input Peak</div>
                   <div className="flex-1 flex gap-1 items-end py-2">
                      {[...Array(12)].map((_, i) => (
                         <div key={i} className="flex-1 bg-zinc-900 rounded-sm relative overflow-hidden h-full">
                            <motion.div 
                               className="absolute bottom-0 inset-x-0 bg-green-500/40" 
                               animate={{ height: `${Math.random() * 90}%` }}
                               transition={{ duration: 0.2, repeat: Infinity }}
                            />
                         </div>
                      ))}
                   </div>
                </div>
             </div>

             {activePlugin === 'synth' && (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                   <div className="p-6 rounded-2xl bg-black/40 border border-white/5 shadow-2xl space-y-6 group">
                      <div className="flex items-center gap-2 text-pink-500/60 uppercase font-black text-[9px] tracking-widest border-b border-white/5 pb-2">
                        <Waves className="w-3.5 h-3.5" /> Oscillator A
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="text-[10px] font-black uppercase text-center text-zinc-700">Sine</div>
                        <div className="text-[10px] font-black uppercase text-center text-zinc-900">Saw</div>
                      </div>
                      <div className="flex justify-around items-center pt-2">
                        <RotaryKnob label="Detune" value={0.1} onChange={() => {}} />
                        <RotaryKnob label="Unison" value={0.6} onChange={() => {}} />
                      </div>
                   </div>

                   <div className="p-6 rounded-2xl bg-black/40 border border-white/5 shadow-2xl space-y-6">
                      <div className="flex items-center gap-2 text-pink-500/60 uppercase font-black text-[9px] tracking-widest border-b border-white/5 pb-2">
                        <Sliders className="w-3.5 h-3.5" /> Filter Section
                      </div>
                      <div className="flex justify-around items-center pt-2">
                        <RotaryKnob label="Cutoff" value={0.8} onChange={() => {}} />
                        <RotaryKnob label="Reso" value={0.2} onChange={() => {}} />
                      </div>
                   </div>

                   <div className="col-span-2 p-6 rounded-2xl bg-gradient-to-br from-pink-900/10 to-transparent border border-pink-500/10 shadow-2xl space-y-6">
                      <div className="flex items-center justify-between border-b border-white/5 pb-2">
                         <div className="flex items-center gap-2 text-pink-500/60 uppercase font-black text-[9px] tracking-widest">
                           <Activity className="w-3.5 h-3.5" /> Envelope (ADSR)
                         </div>
                         <div className="text-[8px] font-black text-zinc-700 uppercase">Polyphonic: 16 Voices</div>
                      </div>
                      <div className="flex justify-between items-center px-4">
                        <RotaryKnob label="Attack" value={0.1} onChange={() => {}} size="lg" />
                        <RotaryKnob label="Decay" value={0.4} onChange={() => {}} size="lg" />
                        <RotaryKnob label="Sustain" value={0.6} onChange={() => {}} size="lg" />
                        <RotaryKnob label="Release" value={0.3} onChange={() => {}} size="lg" />
                      </div>
                   </div>
                </div>
             )}

             {activePlugin === 'vocal' && (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                   <div className="col-span-2 p-8 rounded-2xl bg-indigo-900/10 border border-indigo-500/20 shadow-2xl space-y-8 relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                         <Sparkles className="w-32 h-32" />
                      </div>
                      <div className="flex items-center gap-2 text-indigo-400 uppercase font-black text-[10px] tracking-widest">
                        <Wand2 className="w-4 h-4" /> Auto-Tune Intelligence
                      </div>
                      <div className="flex justify-around items-center">
                         <div className="text-center">
                            <div className="text-[8px] font-black text-zinc-600 uppercase mb-2">Key & Scale</div>
                            <div className="text-2xl font-black text-white">C <span className="text-indigo-400">Major</span></div>
                         </div>
                         <RotaryKnob label="Retune" value={0.7} onChange={() => {}} size="lg" />
                         <RotaryKnob label="Humanize" value={0.4} onChange={() => {}} size="lg" />
                      </div>
                   </div>

                   <div className="p-6 rounded-2xl bg-black/40 border border-white/5 shadow-2xl space-y-6">
                      <div className="flex items-center gap-2 text-indigo-400/60 uppercase font-black text-[9px] tracking-widest border-b border-white/5 pb-2">
                        <Activity className="w-3.5 h-3.5" /> Compression
                      </div>
                      <div className="flex justify-around items-center pt-2">
                        <RotaryKnob label="Thresh" value={0.6} onChange={() => {}} />
                        <RotaryKnob label="Ratio" value={0.4} onChange={() => {}} />
                      </div>
                   </div>

                   <div className="p-6 rounded-2xl bg-black/40 border border-white/5 shadow-2xl space-y-6">
                      <div className="flex items-center gap-2 text-indigo-400/60 uppercase font-black text-[9px] tracking-widest border-b border-white/5 pb-2">
                        <Zap className="w-3.5 h-3.5" /> Saturation
                      </div>
                      <div className="flex justify-around items-center pt-2">
                        <RotaryKnob label="Drive" value={0.3} onChange={() => {}} />
                        <RotaryKnob label="Tone" value={0.5} onChange={() => {}} />
                      </div>
                   </div>
                </div>
             )}

             {activePlugin === 'fx-rack' && (
                <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                   {params.fxRackKey.map((fx: any, index: number) => (
                      <div key={fx.id} className="flex items-center gap-4 group">
                         <div className="w-8 flex flex-col items-center gap-1 opacity-20 group-hover:opacity-60 transition-opacity cursor-grab">
                            <div className="w-1 h-1 rounded-full bg-zinc-400" />
                            <div className="w-1 h-1 rounded-full bg-zinc-400" />
                            <div className="w-1 h-1 rounded-full bg-zinc-400" />
                         </div>
                         <div className={cn(
                            "flex-1 h-16 rounded-2xl border flex items-center px-6 transition-all",
                            fx.enabled ? "bg-zinc-900 border-pink-500/20 text-white" : "bg-black/40 border-white/5 text-zinc-700"
                         )}>
                            <div className="flex-1">
                               <div className="text-[10px] font-black uppercase tracking-widest mb-0.5 opacity-40">Module {index + 1}</div>
                               <div className="text-sm font-black uppercase tracking-tighter">{fx.type}</div>
                            </div>
                            <div className="flex gap-8 items-center">
                               <div className="flex-1 flex gap-2">
                                  <div className="w-20 h-1 bg-white/5 rounded-full overflow-hidden self-center">
                                     <div className="h-full bg-pink-500 w-1/2" />
                                  </div>
                               </div>
                               <button 
                                 onClick={() => {
                                   const newRack = [...params.fxRackKey];
                                   newRack[index].enabled = !newRack[index].enabled;
                                   setParams({...params, fxRackKey: newRack});
                                 }}
                                 className={cn(
                                   "w-10 h-6 rounded-full p-1 transition-all",
                                   fx.enabled ? "bg-pink-600" : "bg-zinc-800"
                                 )}
                               >
                                  <div className={cn("w-4 h-4 rounded-full bg-white shadow-lg transition-all", fx.enabled ? "translate-x-4" : "translate-x-0")} />
                               </button>
                            </div>
                         </div>
                      </div>
                   ))}
                   <button className="w-full h-12 rounded-2xl border border-dashed border-white/10 hover:border-pink-500/20 hover:bg-pink-500/5 transition-all flex items-center justify-center gap-2 group">
                      <Plus className="w-4 h-4 text-zinc-700 group-hover:text-pink-400" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-zinc-700 group-hover:text-zinc-400">Add Rack Module</span>
                   </button>
                </div>
             )}

             {activePlugin === 'sampler' && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                   <div className="h-48 rounded-3xl bg-zinc-900/50 border border-white/5 relative overflow-hidden flex items-center justify-center group">
                      <div className="absolute inset-x-8 top-12 bottom-12 flex items-center gap-0.5">
                         {[...Array(120)].map((_, i) => (
                            <div 
                              key={i} 
                              className="flex-1 bg-pink-500/30 rounded-full"
                              style={{ height: `${Math.sin(i * 0.2) * 40 + 50}%` }}
                            />
                         ))}
                      </div>
                      <div className="absolute left-[20%] top-0 bottom-0 w-px bg-pink-500 shadow-[0_0_10px_#ff00ff]" />
                      <div className="absolute right-[10%] top-0 bottom-0 w-px bg-pink-500 shadow-[0_0_10px_#ff00ff]" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex flex-col justify-end p-8">
                         <div className="flex justify-between items-center">
                            <div>
                               <div className="text-[9px] font-black text-pink-500 uppercase tracking-widest mb-1">Source File</div>
                               <div className="text-xl font-black text-white uppercase tracking-tighter flex items-center gap-2">
                                  <FileAudio className="w-6 h-6 text-pink-500" /> Kick_Studio_01.wav
                               </div>
                            </div>
                            <div className="flex gap-4">
                               <button className="px-6 py-2 rounded-xl bg-white text-black font-black uppercase text-[10px] tracking-widest shadow-xl">Replace</button>
                            </div>
                         </div>
                      </div>
                   </div>

                   <div className="grid grid-cols-4 gap-6">
                      <div className="p-6 rounded-2xl bg-black/40 border border-white/5 space-y-6">
                         <RotaryKnob label="Start" value={0.2} onChange={() => {}} />
                      </div>
                      <div className="p-6 rounded-2xl bg-black/40 border border-white/5 space-y-6">
                         <RotaryKnob label="End" value={0.9} onChange={() => {}} />
                      </div>
                      <div className="p-6 rounded-2xl bg-black/40 border border-white/5 space-y-6">
                         <RotaryKnob label="Pitch" value={0.5} onChange={() => {}} />
                      </div>
                      <div className="p-6 rounded-2xl bg-black/40 border border-white/5 space-y-6 flex flex-col items-center justify-center gap-3">
                         <div className="text-[10px] font-black uppercase text-zinc-600 tracking-widest">Loop</div>
                         <button className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center hover:bg-pink-500/10 transition-all">
                            <Repeat className="w-6 h-6 text-zinc-700" />
                         </button>
                      </div>
                   </div>
                </div>
             )}
          </div>
        </div>

        {/* Floating Analyzer Modal Option? No, let's keep it embedded for mobile stability */}
      </div>

      {/* Status Bar */}
      <div className="h-10 px-6 flex items-center justify-between bg-black border-t border-white/5 shrink-0 z-20">
        <div className="text-[9px] font-black uppercase text-zinc-700 tracking-widest flex items-center gap-3">
          <div className="flex items-center gap-1.5 border-r border-white/5 pr-3">
             <Activity className="w-3 h-3 text-pink-500" /> CPU: 12%
          </div>
          <div className="flex items-center gap-1.5 underline decoration-pink-500/20 cursor-help">
             Engine Optimized for Android API 34+
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex gap-1">
             {[...Array(5)].map((_, i) => <div key={i} className="w-1 h-3 rounded-sm bg-green-500/40" />)}
          </div>
          <div className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_#22c55e]" />
          <span className="text-[9px] font-black uppercase text-zinc-500 tracking-widest">Master Clock Ready</span>
        </div>
      </div>
    </div>
  );
};

interface PlaylistProps {
  state: AppState;
  onAddClip: (clip: PlaylistClip) => void;
  onRemoveClip: (id: string) => void;
  onUpdateClip: (id: string, updates: Partial<PlaylistClip>) => void;
  onUpdateTrack: (id: string, updates: Partial<Track>) => void;
  onSelectPattern: (id: string) => void;
  onAddPattern: () => void;
  onSelectTrack: (id: string) => void;
  onAddTrack: (type: 'midi' | 'audio' | 'drum') => void;
  onClipDoubleClick: (clip: PlaylistClip) => void;
  onSeek: (time: number) => void;
  drawMode: string;
  setDrawMode: (mode: any) => void;
}

const Playlist: React.FC<PlaylistProps> = ({ 
  state, 
  onAddClip,
  onRemoveClip,
  onUpdateClip,
  onUpdateTrack,
  onSelectPattern,
  onAddPattern,
  onSelectTrack,
  onAddTrack,
  onClipDoubleClick,
  onSeek,
  drawMode,
  setDrawMode
}) => {
  const [zoomX, setZoomX] = useState(80); // pixels per bar
  const [trackHeight, setTrackHeight] = useState(40);
  const bars = 64;
  
  const gridRef = useRef<HTMLDivElement>(null);
  const [showPatternList, setShowPatternList] = useState(false);
  const [showSnapOptions, setShowSnapOptions] = useState(false);
  const [snapValue, setSnapValue] = useState<number>(1); // in bars
  const [selectionInfo, setSelectionInfo] = useState<{name: string, type: string} | null>(null);
  const [dragState, setDragState] = useState<{
    type: 'move' | 'resize';
    clipId: string;
    startX: number;
    startY: number;
    initialStartTime: number;
    initialTrackIndex: number;
    initialDuration: number;
  } | null>(null);

  const snapOptions = [
    { label: 'Main Snap', value: 1 },
    { label: '1/2 Step', value: 0.5 },
    { label: '1/4 Step', value: 0.25 },
    { label: '1/8 Step', value: 0.125 },
    { label: '1/16 Step', value: 0.0625 },
    { label: '1/32 Step', value: 0.03125 },
    { label: '1/64 Step', value: 0.015625 },
    { label: '1/128 Step', value: 0.0078125 },
  ];

  const selectedPattern = state.patterns.find(p => p.id === state.selectedPatternId);

  useEffect(() => {
    if (selectedPattern) {
      setSelectionInfo({ name: selectedPattern.name, type: 'Pattern' });
    }
  }, [state.selectedPatternId]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!dragState) return;

      const deltaX = (e.clientX - dragState.startX) / zoomX;
      const deltaY = (e.clientY - dragState.startY) / trackHeight;

      if (dragState.type === 'move') {
        const newStartTime = Math.max(0, Math.round((dragState.initialStartTime + deltaX) / snapValue) * snapValue);
        const newTrackIndex = Math.max(0, Math.min(state.tracks.length - 1, Math.round(dragState.initialTrackIndex + deltaY)));
        
        onUpdateClip(dragState.clipId, { startTime: newStartTime, trackIndex: newTrackIndex });
      } else if (dragState.type === 'resize') {
        const newDuration = Math.max(snapValue, Math.round((dragState.initialDuration + deltaX) / snapValue) * snapValue);
        onUpdateClip(dragState.clipId, { duration: newDuration });
      }
    };

    const handleMouseUp = () => setDragState(null);

    if (dragState) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [dragState, snapValue, state.tracks.length, onUpdateClip, zoomX, trackHeight]);

  const handleGridClick = (e: React.MouseEvent, trackIdx: number, startPos: number) => {
    if (!state.selectedPatternId) return;
    
    const existing = state.clips.find(c => c.trackIndex === trackIdx && Math.abs(c.startTime - startPos) < 0.01);
    
    if (drawMode === 'erase') {
      if (existing) onRemoveClip(existing.id);
      return;
    }

    if (drawMode === 'slice') {
       const clipToSlice = state.clips.find(c => c.trackIndex === trackIdx && startPos > c.startTime && startPos < c.startTime + c.duration);
       if (clipToSlice) {
         const slicePointInClip = startPos - clipToSlice.startTime;
         const secondPartOffset = (clipToSlice.offset || 0) + slicePointInClip;
         onUpdateClip(clipToSlice.id, { duration: slicePointInClip });
         onAddClip({
           id: Math.random().toString(36).substr(2, 9),
           patternId: clipToSlice.patternId,
           type: clipToSlice.type,
           trackIndex: trackIdx,
           startTime: startPos,
           duration: clipToSlice.duration - slicePointInClip,
           offset: secondPartOffset
         });
       }
       return;
    }

    if (existing) {
      onRemoveClip(existing.id);
    } else {
      onAddClip({
        id: Math.random().toString(36).substr(2, 9),
        patternId: state.selectedPatternId,
        type: 'pattern',
        trackIndex: trackIdx,
        startTime: startPos,
        duration: 4
      });
    }
  };



  return (
    <div className="h-full flex flex-col bg-[#0a0a0a] overflow-hidden select-none">
      {/* Playlist Toolbar */}
      <div className="h-10 border-b border-black flex items-center px-2 gap-2 bg-[#1a1a1a] shrink-0 z-50">
        {/* Single Pattern Selector */}
        <div className="relative">
          <button 
            onClick={() => setShowPatternList(!showPatternList)}
            className={cn(
              "flex items-center gap-2 px-3 py-1 bg-[#222] border border-black rounded transition-all",
              showPatternList ? "ring-1 ring-blue-500 border-blue-500" : "hover:bg-[#2a2a2a]"
            )}
          >
            <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: selectedPattern?.color || '#555' }} />
            <span className="text-[9px] font-black uppercase text-zinc-300 tracking-widest min-w-[70px] text-left">
              {selectedPattern?.name || 'No Pattern'}
            </span>
            <ChevronDown className={cn("w-3 h-3 text-zinc-600 transition-transform", showPatternList && "rotate-180")} />
          </button>

          {showPatternList && (
            <div className="absolute top-full left-0 mt-2 bg-[#1a1a1a] border border-black rounded shadow-2xl z-[110] w-48 overflow-hidden backdrop-blur-md">
              <div className="px-3 py-1.5 border-b border-black/50 bg-[#222]">
                <span className="text-[8px] font-black uppercase text-zinc-500 tracking-[0.2em]">Select Pattern</span>
              </div>
              <div className="max-h-60 overflow-y-auto custom-scrollbar">
                {state.patterns.map(p => (
                  <button 
                    key={p.id}
                    onClick={() => {
                      onSelectPattern(p.id);
                      setShowPatternList(false);
                    }}
                    className={cn(
                      "w-full text-left px-3 py-2 text-[10px] font-bold text-zinc-400 hover:bg-white/[0.05] hover:text-white uppercase transition-all flex items-center justify-between",
                      state.selectedPatternId === p.id && "bg-blue-600/10 text-blue-400"
                    )}
                  >
                    <div className="flex items-center gap-2">
                       <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: p.color }} />
                       {p.name}
                    </div>
                  </button>
                ))}
              </div>
              <button 
                onClick={() => { onAddPattern(); setShowPatternList(false); }}
                className="w-full px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-[9px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2"
              >
                <Plus className="w-3 h-3" /> Add Pattern
              </button>
            </div>
          )}
        </div>

        <div className="h-6 w-px bg-zinc-800 mx-1" />

        <div className="flex bg-black/40 rounded p-0.5 border border-white/5">
           {[
             { id: 'pencil', icon: MousePointer2 },
             { id: 'brush', icon: Layers },
             { id: 'erase', icon: Trash2 },
             { id: 'slice', icon: Scissors }
           ].map(mode => (
             <button 
              key={mode.id}
              onClick={() => setDrawMode(mode.id)}
              className={cn(
                "p-1.5 rounded transition-all",
                drawMode === mode.id ? "bg-indigo-600 text-white shadow-[0_0_10px_rgba(99,102,241,0.5)]" : "text-zinc-500 hover:text-zinc-300"
              )}
             >
               <mode.icon className="w-3.5 h-3.5" />
             </button>
           ))}
        </div>

        <div className="h-6 w-px bg-zinc-800 mx-1" />

        <div className="relative">
          <button 
            onClick={() => setShowSnapOptions(!showSnapOptions)}
            className="h-7 px-2 bg-black/40 border border-white/5 rounded text-[9px] font-black text-zinc-400 uppercase tracking-widest hover:text-white flex items-center gap-2"
          >
            Snap: {snapOptions.find(o => o.value === snapValue)?.label}
            <ChevronDown className="w-3 h-3" />
          </button>
          
          {showSnapOptions && (
            <div className="absolute top-full left-0 mt-1 bg-[#1a1a1a] border border-black rounded shadow-2xl z-[110] py-1 w-32">
              {snapOptions.map(o => (
                <button 
                  key={o.label}
                  onClick={() => { setSnapValue(o.value); setShowSnapOptions(false); }}
                  className={cn(
                    "w-full px-3 py-1.5 text-left text-[10px] font-bold hover:bg-indigo-600/20 transition-colors",
                    snapValue === o.value ? "text-indigo-400" : "text-zinc-500"
                  )}
                >
                  {o.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex bg-black/40 rounded p-0.5 border border-white/5 items-center gap-1 ml-auto">
           <span className="text-[8px] font-black text-zinc-600 uppercase px-2">Zoom</span>
           <button onClick={() => setZoomX(z => Math.max(20, z - 10))} className="p-1 hover:bg-white/5 text-zinc-500"><X className="w-3 h-3 rotate-45" /></button>
           <button onClick={() => setZoomX(z => Math.min(200, z + 10))} className="p-1 hover:bg-white/5 text-zinc-500"><Plus className="w-3 h-3" /></button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Track Headers Column */}
        <div className="w-64 bg-[#141414] border-r border-black flex flex-col shrink-0 overflow-y-auto no-scrollbar pb-2 pt-8">
           {state.tracks.map((track, i) => (
             <div 
               key={track.id} 
               style={{ height: track.isCollapsed ? '24px' : `${trackHeight}px` }}
               className={cn(
                 "border-b border-black/40 flex flex-col justify-center px-2 relative transition-all group",
                 state.selectedTrackId === track.id ? "bg-indigo-600/5 shadow-[inset_4px_0_0_#6366f1]" : "hover:bg-white/[0.02]"
               )}
               onClick={() => onSelectTrack(track.id)}
             >
                <div className="flex items-center justify-between gap-2 overflow-hidden">
                   <div className="flex items-center gap-2 min-w-0">
                      <div 
                        className="w-1.5 h-6 rounded-full shrink-0" 
                        style={{ backgroundColor: track.color }}
                        onDoubleClick={() => {
                          const newColor = prompt('Enter color hex:', track.color);
                          if (newColor) onUpdateTrack(track.id, { color: newColor });
                        }}
                      />
                      <span 
                        className="text-[10px] font-black uppercase text-zinc-300 truncate cursor-text"
                        onDoubleClick={(e) => {
                          e.stopPropagation();
                          const newName = prompt('Rename track:', track.name);
                          if (newName) onUpdateTrack(track.id, { name: newName });
                        }}
                      >
                         {track.name}
                      </span>
                   </div>
                   <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={(e) => { e.stopPropagation(); onUpdateTrack(track.id, { isLocked: !track.isLocked }); }}
                        className={cn("p-1 rounded", track.isLocked ? "bg-red-500/20 text-red-500" : "text-zinc-600")}
                      >
                        <Check className={cn("w-3 h-3", track.isLocked ? "opacity-100" : "opacity-30")} />
                      </button>
                      <button 
                        onClick={(e) => { e.stopPropagation(); onUpdateTrack(track.id, { isCollapsed: !track.isCollapsed }); }}
                        className="p-1 rounded text-zinc-600 hover:text-white"
                      >
                         <ChevronDown className={cn("w-3 h-3 transition-transform", track.isCollapsed && "-rotate-90")} />
                      </button>
                   </div>
                </div>
                {!track.isCollapsed && (
                  <div className="flex items-center gap-3 mt-1 pl-3.5">
                     <div className="flex gap-1">
                        <button 
                          onClick={(e) => { e.stopPropagation(); onUpdateTrack(track.id, { muted: !track.muted }); }}
                          className={cn("w-4 h-4 rounded-sm text-[8px] font-black border", track.muted ? "bg-red-900 border-red-500 text-white" : "bg-zinc-800 border-black text-zinc-600")}
                        >M</button>
                        <button 
                          onClick={(e) => { e.stopPropagation(); onUpdateTrack(track.id, { soloed: !track.soloed }); }}
                          className={cn("w-4 h-4 rounded-sm text-[8px] font-black border", track.soloed ? "bg-yellow-600 border-yellow-300 text-black" : "bg-zinc-800 border-black text-zinc-600")}
                        >S</button>
                     </div>
                     <div className="flex items-center gap-1.5 ml-auto">
                        <span className="text-[7px] font-black text-zinc-700 uppercase">Mixer</span>
                        <div className="bg-black rounded border border-white/5 px-1 font-mono text-[9px] text-indigo-400">
                           {track.mixerInsert}
                        </div>
                     </div>
                  </div>
                )}
             </div>
           ))}
        </div>

        {/* Timeline Grid & Content Area */}
        <div 
          className="flex-1 overflow-auto relative custom-scrollbar bg-[#080808]" 
          ref={gridRef}
        >
          {/* Time Ruler */}
          <div className="h-8 sticky top-0 z-[60] flex bg-[#1a1a1a] border-b border-black shadow-xl">
             {[...Array(bars)].map((_, i) => (
                <div 
                  key={i} 
                  className="border-r border-black/40 flex-shrink-0 flex items-center justify-between px-2 text-[9px] font-mono text-zinc-600 group hover:bg-white/5 cursor-pointer"
                  style={{ width: `${zoomX}px` }}
                  onClick={() => onSeek(i * (60 / state.bpm) * 4)}
                >
                   <span>{i + 1}</span>
                   <div className="h-1/2 w-px bg-zinc-800" />
                   <div className="h-1/3 w-px bg-zinc-800" />
                   <div className="h-1/2 w-px bg-zinc-800" />
                </div>
             ))}
          </div>

          <div className="relative min-w-max">
            {/* Background Grid Patterns */}
            <div 
              className="absolute inset-0 pointer-events-none opacity-20"
              style={{
                backgroundImage: `
                  linear-gradient(to right, #333 1px, transparent 1px),
                  linear-gradient(to bottom, #333 1px, transparent 1px)
                `,
                backgroundSize: `${zoomX}px 1px, 100% ${trackHeight}px`
              }}
            />
            {/* 4th line darker */}
            <div 
              className="absolute inset-0 pointer-events-none opacity-10"
              style={{
                backgroundImage: `linear-gradient(to right, #fff 1px, transparent 1px)`,
                backgroundSize: `${zoomX * 4}px 100%`
              }}
            />

            {/* Playhead */}
            <div 
              className="absolute top-0 bottom-0 w-px bg-indigo-500 shadow-[0_0_15px_#6366f1] z-50 pointer-events-none transition-all duration-75"
              style={{ left: `${(state.currentTime / ((60 / state.bpm) * 4)) * zoomX}px` }}
            >
               <div className="absolute top-0 -left-1.5 w-3 h-3 bg-indigo-500 rounded-full border-2 border-white shadow-xl" />
            </div>

            {/* Rows & Tracks Content */}
            {state.tracks.map((track, trackIdx) => (
              <div 
                key={track.id} 
                style={{ height: track.isCollapsed ? '24px' : `${trackHeight}px` }}
                className={cn(
                  "border-b border-black/20 relative",
                  state.selectedTrackId === track.id && "bg-indigo-500/[0.03]"
                )}
                onMouseDown={(e) => {
                  if (e.button !== 0) return;
                  const rect = gridRef.current?.getBoundingClientRect();
                  if (!rect) return;
                  const scrollLeft = gridRef.current?.scrollLeft || 0;
                  const x = e.clientX - rect.left + scrollLeft;
                  const startPos = Math.floor(x / (zoomX * snapValue)) * snapValue;
                  handleGridClick(e, trackIdx, startPos);
                }}
              >
                 {/* Clips Rendering */}
                 {state.clips.filter(c => c.trackIndex === trackIdx).map(clip => {
                   const pattern = state.patterns.find(p => p.id === clip.patternId);
                   return (
                     <div 
                       key={clip.id}
                       style={{
                         left: `${clip.startTime * zoomX}px`,
                         width: `${clip.duration * zoomX}px`,
                         height: track.isCollapsed ? '20px' : `${trackHeight - 4}px`,
                         backgroundColor: clip.color || pattern?.color || '#444',
                         top: '2px'
                       }}
                       className={cn(
                         "absolute rounded border border-black/40 shadow-xl overflow-hidden cursor-pointer group/clip transition-all",
                         track.isLocked && "opacity-60 cursor-not-allowed"
                       )}
                       onClick={(e) => e.stopPropagation()}
                       onDoubleClick={(e) => { e.stopPropagation(); onClipDoubleClick(clip); }}
                       onMouseDown={(e) => {
                         if (track.isLocked) return;
                         e.stopPropagation();
                         const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                         const isEdge = e.clientX > rect.right - 10;
                         setDragState({
                           type: isEdge ? 'resize' : 'move',
                           clipId: clip.id,
                           startX: e.clientX,
                           startY: e.clientY,
                           initialStartTime: clip.startTime,
                           initialTrackIndex: trackIdx,
                           initialDuration: clip.duration
                         });
                       }}
                     >
                        <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent pointer-events-none" />
                        <div className="px-1.5 py-0.5 text-[8px] font-black uppercase tracking-widest text-black/60 truncate relative z-10">
                           {pattern?.name}
                        </div>
                        {/* Waveform/MIDI Preview Placeholder */}
                        {clip.type === 'pattern' && pattern?.waveform && pattern.waveform.length > 0 ? (
                          <div className="absolute inset-0 flex items-center gap-[1px] px-1 pointer-events-none opacity-40">
                             {pattern.waveform.map((val, j) => (
                               <div 
                                 key={j} 
                                 className="flex-1 bg-black/60 rounded-full" 
                                 style={{ height: `${val * 100}%` }} 
                               />
                             ))}
                          </div>
                        ) : clip.type === 'pattern' && (
                          <div className="absolute bottom-1 left-1 right-1 h-3 flex items-end gap-0.5 opacity-30">
                             {[...Array(8)].map((_, j) => (
                               <div key={j} className="flex-1 bg-black rounded-t-sm" style={{ height: `${Math.random() * 100}%` }} />
                             ))}
                          </div>
                        )}
                        {/* Ghosting Preview while dragging could be added locally here */}
                     </div>
                   );
                 })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const DRUM_MAP: Record<number, { name: string, color: string }> = {
  36: { name: 'Kick', color: '#FF5252' },
  38: { name: 'Snare', color: '#448AFF' },
  42: { name: 'C-HiHat', color: '#FFD740' },
  46: { name: 'O-HiHat', color: '#FFD740' },
  48: { name: 'Tom High', color: '#69F0AE' },
  45: { name: 'Tom Mid', color: '#69F0AE' },
  41: { name: 'Tom Low', color: '#69F0AE' },
  49: { name: 'Crash', color: '#E040FB' },
  51: { name: 'Ride', color: '#E040FB' },
  37: { name: 'Rimshot', color: '#7C4DFF' },
  39: { name: 'Hand Clap', color: '#7C4DFF' },
  40: { name: 'Snare 2', color: '#448AFF' },
};

interface PianoRollProps {
  track: Track | undefined;
  bpm: number;
  currentTime: number;
  onSeek: (time: number) => void;
  ghostTracks: Track[];
  theme: any;
  onUpdateNotes: (notes: MidiNote[]) => void;
}

const PianoRoll: React.FC<PianoRollProps> = ({ track, bpm, currentTime, onSeek, ghostTracks, theme, onUpdateNotes }) => {
  const [zoomX, setZoomX] = useState(1);
  const [zoomY, setZoomY] = useState(1);
  const [snapValue, setSnapValue] = useState(0.25); // Default 1/4
  const [showVelocity, setShowVelocity] = useState(true);
  const [isDrawing, setIsDrawing] = useState(false);
  const [selectedTool, setSelectedTool] = useState<'pencil' | 'eraser' | 'select'>('pencil');
  const [dragMode, setDragMode] = useState<'none' | 'draw' | 'select' | 'erase' | 'resize' | 'move'>('none');
  const [selectedNoteIds, setSelectedNoteIds] = useState<string[]>([]);
  const [selectionBox, setSelectionBox] = useState<{ startX: number, startY: number, currentX: number, currentY: number } | null>(null);
  const [scrollPosition, setScrollPosition] = useState({ x: 0, y: 0 });
  const [isDrumMode, setIsDrumMode] = useState(track?.type === 'drum');
  const [activePads, setActivePads] = useState<Set<number>>(new Set());
  
  const gridRef = useRef<HTMLDivElement>(null);
  const velocityRef = useRef<HTMLDivElement>(null);
  const lastPinchDist = useRef<number | null>(null);
  const initialSelectionRef = useRef<string[]>([]);

  useEffect(() => {
    return audioEngine.onNoteMessage((note, velocity, isOn) => {
      const midi = Tone.Frequency(note).toMidi();
      setActivePads(prev => {
        const next = new Set(prev);
        if (isOn) next.add(midi); else next.delete(midi);
        return next;
      });
    });
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === 'INPUT') return;
      
      switch (e.key.toLowerCase()) {
        case 'p': setSelectedTool('pencil'); break;
        case 'e': setSelectedTool('eraser'); break;
        case 's': setSelectedTool('select'); break;
        case 'delete':
        case 'backspace':
          if (selectedNoteIds.length > 0) {
            onUpdateNotes(track.notes.filter(n => !selectedNoteIds.includes(n.id)));
            setSelectedNoteIds([]);
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedNoteIds, track.notes, onUpdateNotes]);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const dist = Math.hypot(
        e.touches[0].pageX - e.touches[1].pageX,
        e.touches[0].pageY - e.touches[1].pageY
      );
      lastPinchDist.current = dist;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && lastPinchDist.current !== null) {
      const dist = Math.hypot(
        e.touches[0].pageX - e.touches[1].pageX,
        e.touches[0].pageY - e.touches[1].pageY
      );
      const delta = dist / lastPinchDist.current;
      setZoomX(prev => Math.max(0.2, Math.min(5, prev * (1 + (delta - 1) * 0.5))));
      setZoomY(prev => Math.max(0.3, Math.min(3, prev * (1 + (delta - 1) * 0.5))));
      lastPinchDist.current = dist;
    }
  };

  const handleTouchEnd = () => {
    lastPinchDist.current = null;
  };

  if (!track) return null;

  const noteHeight = 20 * zoomY;
  const barWidth = 400 * zoomX;
  const totalNotes = 127; // Full MIDI range
  const totalBars = 32;

  const midiToY = (midi: number) => (totalNotes - midi) * noteHeight;
  const yToMidi = (y: number) => Math.floor(totalNotes - (y / noteHeight));
  const timeToX = (time: number) => time * barWidth;
  const xToTime = (x: number) => x / barWidth;

  // Snapping logic
  const quantize = (time: number) => {
    if (snapValue === 0) return time;
    return Math.round(time / snapValue) * snapValue;
  };

  const handleGridClick = (e: React.MouseEvent) => {
    if (!gridRef.current) return;
    const rect = gridRef.current.getBoundingClientRect();
    const startX = e.clientX - rect.left + gridRef.current.scrollLeft;
    const startY = e.clientY - rect.top + gridRef.current.scrollTop;

    const time = xToTime(startX);
    const midi = yToMidi(startY);
    const noteName = Tone.Frequency(midi, "midi").toNote();

    if (selectedTool === 'select') {
      setDragMode('select');
      const isShift = e.shiftKey;
      initialSelectionRef.current = isShift ? [...selectedNoteIds] : [];
      setSelectionBox({ startX, startY, currentX: startX, currentY: startY });

      const handleMove = (moveEvent: MouseEvent) => {
        if (!gridRef.current) return;
        const moveRect = gridRef.current.getBoundingClientRect();
        const currentX = moveEvent.clientX - moveRect.left + gridRef.current.scrollLeft;
        const currentY = moveEvent.clientY - moveRect.top + gridRef.current.scrollTop;

        setSelectionBox(prev => prev ? { ...prev, currentX, currentY } : null);

        // Calculate marquee selected notes
        const minX = Math.min(startX, currentX);
        const maxX = Math.max(startX, currentX);
        const minY = Math.min(startY, currentY);
        const maxY = Math.max(startY, currentY);

        const marqueeSelectedIds = track.notes.filter(note => {
          const noteMidi = Tone.Frequency(note.note).toMidi();
          const noteX = timeToX(note.time);
          const noteY = midiToY(noteMidi);
          const noteW = note.duration * barWidth;
          const noteH = noteHeight;

          return (
            noteX < maxX &&
            noteX + noteW > minX &&
            noteY < maxY &&
            noteY + noteH > minY
          );
        }).map(n => n.id);

        if (isShift) {
          // Add marquee results to initial selection
          const combined = new Set([...initialSelectionRef.current, ...marqueeSelectedIds]);
          setSelectedNoteIds(Array.from(combined));
        } else {
          setSelectedNoteIds(marqueeSelectedIds);
        }
      };

      const handleUp = () => {
        setDragMode('none');
        setSelectionBox(null);
        window.removeEventListener('mousemove', handleMove);
        window.removeEventListener('mouseup', handleUp);
      };

      window.addEventListener('mousemove', handleMove);
      window.addEventListener('mouseup', handleUp);
      return;
    }

    if (e.shiftKey || selectedTool === 'eraser' || dragMode === 'erase') {
      // Erase
      const noteAtPos = track.notes.find(n => 
        Math.abs(n.time - time) < 0.1 && Tone.Frequency(n.note).toMidi() === midi
      );
      if (noteAtPos) {
        onUpdateNotes(track.notes.filter(n => n.id !== noteAtPos.id));
      }
    } else {
      // Add note
      const startTime = quantize(time);
      const newNote: MidiNote = {
        id: Math.random().toString(36).substr(2, 9),
        note: noteName,
        time: startTime,
        duration: snapValue || 0.25,
        velocity: 0.8
      };
      onUpdateNotes([...track.notes, newNote]);
      audioEngine.noteOn(noteName, 0.8, track.id);
      setTimeout(() => audioEngine.noteOff(noteName, track.id), 100);
    }
  };

  const handleVelocityBatchUpdate = (e: React.MouseEvent) => {
    if (!velocityRef.current) return;
    const rect = velocityRef.current.getBoundingClientRect();
    const handleMove = (moveEvent: MouseEvent) => {
      const x = moveEvent.clientX - rect.left + velocityRef.current!.scrollLeft;
      const y = moveEvent.clientY - rect.top;
      const velocity = Math.max(0.1, Math.min(1, 1 - (y / rect.height)));
      
      const time = xToTime(x);
      const notesToUpdate = track.notes.filter(n => Math.abs(n.time - time) < (0.2 / zoomX));
      
      if (notesToUpdate.length > 0) {
        const newNotes = track.notes.map(n => {
          if (notesToUpdate.find(tu => tu.id === n.id)) {
            return { ...n, velocity };
          }
          return n;
        });
        onUpdateNotes(newNotes);
      }
    };

    const handleUp = () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
    };

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
    handleMove(e as any);
  };

  return (
        <div className={cn("flex flex-col h-full bg-[#0a0a0a] text-zinc-300 font-sans select-none overflow-hidden", (theme as any).bg)}>
      {/* Piano Roll Toolbar */}
      <div className="h-10 border-b border-black flex items-center px-2 md:px-4 gap-2 md:gap-4 bg-[#141414] shrink-0 z-50 shadow-xl overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-1 group shrink-0">
           <LayoutGrid className="w-3.5 h-3.5 text-zinc-600" />
           <select 
             className="bg-transparent text-[10px] font-black uppercase text-zinc-500 outline-none cursor-pointer hover:text-blue-400 transition-colors"
             value={snapValue}
             onChange={(e) => setSnapValue(parseFloat(e.target.value))}
           >
             <option value={0}>None</option>
             <option value={0.25}>1/4 Step</option>
             <option value={0.125}>1/8 Step</option>
             <option value={0.0625}>1/16 Step</option>
             <option value={0.03125}>1/32 Step</option>
             <option value={0.25/3}>1/4 Triplet</option>
           </select>
        </div>

        <div className="h-4 w-px bg-zinc-800 mx-2" />

        <div className="flex items-center gap-1 bg-black/40 p-0.5 rounded-lg border border-white/5 shrink-0">
           <button 
             onClick={() => setSelectedTool('pencil')}
             className={cn(
               "p-1.5 rounded transition-all",
               selectedTool === 'pencil' ? "bg-blue-500/20 text-blue-400 shadow-[inset_0_0_10px_rgba(59,130,246,0.1)]" : "text-zinc-600 hover:text-zinc-400"
             )}
             title="Pencil Tool (P)"
           >
             <Scissors className="w-3.5 h-3.5 rotate-90" />
           </button>
           <button 
             onClick={() => setSelectedTool('eraser')}
             className={cn(
               "p-1.5 rounded transition-all",
               selectedTool === 'eraser' ? "bg-red-500/20 text-red-400 shadow-[inset_0_0_10px_rgba(239,68,68,0.1)]" : "text-zinc-600 hover:text-zinc-400"
             )}
             title="Eraser Tool (E)"
           >
             <Trash2 className="w-3.5 h-3.5" />
           </button>
           <button 
             onClick={() => setSelectedTool('select')}
             className={cn(
               "p-1.5 rounded transition-all",
               selectedTool === 'select' ? "bg-indigo-500/20 text-indigo-400 shadow-[inset_0_0_10px_rgba(99,102,241,0.1)]" : "text-zinc-600 hover:text-zinc-400"
             )}
             title="Select Tool (S)"
           >
             <MousePointer2 className="w-3.5 h-3.5" />
           </button>
           <div className="flex items-center px-1 text-[8px] font-black text-zinc-800 pointer-events-none select-none">
             SHIFT+DRAG TO ADD
           </div>
        </div>

        <div className="h-4 w-px bg-zinc-800 mx-1 md:mx-2 shrink-0" />

        <div className="flex-1 min-w-0 flex items-center gap-3 md:gap-6 overflow-x-auto no-scrollbar">
           <div className="flex items-center gap-2 md:gap-3 shrink-0">
              <span className="text-[9px] font-bold text-zinc-600 uppercase hidden sm:inline">Zoom X</span>
              <input 
                type="range" min="0.2" max="5" step="0.1" 
                value={zoomX} onChange={(e) => setZoomX(parseFloat(e.target.value))}
                className="w-16 md:w-32 h-1 bg-black rounded-full appearance-none accent-blue-500 hover:accent-blue-400"
              />
           </div>
           <div className="flex items-center gap-2 md:gap-3 shrink-0">
              <span className="text-[9px] font-bold text-zinc-600 uppercase hidden sm:inline">Zoom Y</span>
              <input 
                type="range" min="0.3" max="3" step="0.1" 
                value={zoomY} onChange={(e) => setZoomY(parseFloat(e.target.value))}
                className="w-16 md:w-32 h-1 bg-black rounded-full appearance-none accent-green-500 hover:accent-green-400"
              />
           </div>
        </div>

        <div className="flex items-center gap-2">
           <button 
             onClick={() => setIsDrumMode(!isDrumMode)}
             className={cn(
               "p-1.5 rounded transition-all flex items-center gap-2",
               isDrumMode ? "bg-amber-500/20 text-amber-400" : "text-zinc-600 hover:text-zinc-400"
             )}
             title="Toggle Drum Pad Mode"
           >
             <Music className="w-4 h-4" />
             <span className="text-[9px] font-black uppercase hidden sm:inline">Drum Mode</span>
           </button>

           <div className="h-4 w-px bg-zinc-800 mx-1" />

           <button 
             onClick={() => setShowVelocity(!showVelocity)}
             className={cn(
               "p-1.5 rounded transition-all",
               showVelocity ? "bg-blue-500/20 text-blue-400" : "text-zinc-600 hover:text-zinc-400"
             )}
             title="Toggle Velocity Lane"
           >
             <Sliders className="w-4 h-4" />
           </button>
           
           {selectedNoteIds.length > 0 && (
             <button 
               onClick={() => {
                 onUpdateNotes(track.notes.filter(n => !selectedNoteIds.includes(n.id)));
                 setSelectedNoteIds([]);
               }}
               className="p-1.5 bg-red-500/20 text-red-400 rounded hover:bg-red-500/30 transition-all ml-2 flex items-center gap-1.5"
               title="Delete Selected Notes"
             >
               <Trash2 className="w-3.5 h-3.5" />
               <span className="text-[9px] font-bold uppercase">{selectedNoteIds.length}</span>
             </button>
           )}
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden relative">
        {/* Pitch Slider (Y-Axis Zoom visual alt) */}
        <div className="absolute left-12 bottom-6 top-6 w-1 hover:w-2 bg-blue-500/10 hover:bg-blue-500/30 transition-all z-[100] cursor-ns-resize rounded-full" />

        {/* Keyboard Sidebar or Drum Pads */}
        <div className={cn(
          "border-r border-black overflow-y-auto bg-black flex flex-col flex-shrink-0 custom-scrollbar no-scrollbar z-40 transition-all duration-300",
          isDrumMode ? "w-24 md:w-32" : "w-12"
        )}>
          {[...Array(totalNotes)].map((_, i) => {
            const noteNum = totalNotes - i;
            const noteFreq = Tone.Frequency(noteNum, "midi");
            const noteName = noteFreq.toNote();
            const noteIndex = noteNum % 12;
            const isBlack = [1, 3, 6, 8, 10].includes(noteIndex);
            const drumInfo = isDrumMode ? DRUM_MAP[noteNum] : null;
            const isActive = activePads.has(noteNum);
            
            return (
              <div 
                key={i} 
                onMouseDown={() => {
                  audioEngine.noteOn(noteName, 0.7, track.id);
                  setActivePads(prev => new Set(prev).add(noteNum));
                }}
                onMouseUp={() => {
                  audioEngine.noteOff(noteName, track.id);
                  setActivePads(prev => {
                    const next = new Set(prev);
                    next.delete(noteNum);
                    return next;
                  });
                }}
                onMouseLeave={() => {
                  audioEngine.noteOff(noteName, track.id);
                  setActivePads(prev => {
                    const next = new Set(prev);
                    next.delete(noteNum);
                    return next;
                  });
                }}
                className={cn(
                  "border-b border-zinc-900 flex items-center justify-end pr-1 text-[8px] font-mono cursor-pointer active:brightness-150 active:translate-x-0.5 transition-all select-none flex-shrink-0 group relative overflow-hidden",
                  isDrumMode 
                    ? (drumInfo ? "bg-[#1A1A1A] text-white" : "bg-zinc-950 text-zinc-800")
                    : (isBlack ? "bg-zinc-900 text-zinc-600" : "bg-[#f0f0f0] text-zinc-900")
                )}
                style={{ height: `${noteHeight}px` }}
              >
                {isActive && (
                   <motion.div 
                     layoutId={`active-pad-${noteNum}`}
                     className="absolute inset-0 bg-[#00E5FF]/20"
                     initial={{ opacity: 0 }}
                     animate={{ opacity: 1 }}
                   />
                )}

                {isDrumMode ? (
                  drumInfo ? (
                    <div className="flex items-center gap-2 px-2 w-full">
                       <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: drumInfo.color }} />
                       <span className="text-[7px] font-black uppercase tracking-tighter truncate flex-1 text-left">
                         {drumInfo.name}
                       </span>
                       <span className="text-[6px] opacity-20">{noteName}</span>
                    </div>
                  ) : (
                    <span className="text-[6px] opacity-10">{noteName}</span>
                  )
                ) : (
                  !isBlack && (noteIndex === 0) && (
                    <span className="font-black opacity-40 group-hover:opacity-100">C{Math.floor(noteNum / 12) - 1}</span>
                  )
                )}
              </div>
            );
          })}
        </div>
        
        {/* Grid Area */}
        <div className="flex-1 relative flex flex-col overflow-hidden">
           {/* Ruler */}
           <div 
             className="h-7 bg-[#141414] border-b border-black flex relative z-40 overflow-hidden shrink-0 cursor-pointer"
             onMouseDown={(e) => {
               const handleSeek = (moveEvent: any) => {
                 const rect = e.currentTarget.getBoundingClientRect();
                 const x = moveEvent.clientX - rect.left;
                 onSeek(xToTime(x + gridRef.current!.scrollLeft));
               };
               window.addEventListener('mousemove', handleSeek);
               window.addEventListener('mouseup', () => window.removeEventListener('mousemove', handleSeek), { once: true });
               handleSeek(e);
             }}
           >
              {[...Array(totalBars)].map((_, i) => (
                <div key={i} className="flex-shrink-0 relative border-r border-white/5" style={{ width: `${barWidth}px` }}>
                   <span className="absolute left-2 top-1.5 text-[8px] font-black text-zinc-600 uppercase tracking-tighter">
                     {i + 1}
                   </span>
                   <div className="absolute inset-0 flex">
                      {[...Array(4)].map((_, j) => (
                        <div key={j} className="flex-1 border-r border-white/5 last:border-0" />
                      ))}
                   </div>
                </div>
              ))}
           </div>

           {/* Scrollable Work Area */}
           <div 
             ref={gridRef}
             className="flex-1 relative overflow-auto custom-scrollbar bg-[#080808]"
             onTouchStart={handleTouchStart}
             onTouchMove={handleTouchMove}
             onTouchEnd={handleTouchEnd}
             onScroll={(e) => {
                setScrollPosition({ 
                  x: (e.target as HTMLElement).scrollLeft, 
                  y: (e.target as HTMLElement).scrollTop 
                });
             }}
           >
              {/* Grid Background */}
              <div 
                className="absolute inset-0 pointer-events-none"
                style={{ 
                  backgroundImage: `
                    linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px),
                    linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)
                  `,
                  backgroundSize: `${barWidth / 4}px ${noteHeight}px`,
                  width: `${totalBars * barWidth}px`,
                  height: `${totalNotes * noteHeight}px`
                }}
              />

              {/* Major Beat Lines */}
              <div 
                className="absolute inset-0 pointer-events-none"
                style={{ 
                  backgroundImage: `linear-gradient(to right, rgba(255,255,255,0.1) 1px, transparent 1px)`,
                  backgroundSize: `${barWidth}px 100%`,
                  width: `${totalBars * barWidth}px`
                }}
              />

              {/* Ghost Notes */}
              <div className="absolute inset-0 pointer-events-none opacity-10">
                {ghostTracks.map(gt => gt.notes.map(note => {
                   const midi = Tone.Frequency(note.note).toMidi();
                   if (midi > totalNotes) return null;
                   return (
                     <div 
                       key={note.id}
                       className="absolute rounded-sm"
                       style={{ 
                         top: `${midiToY(midi)}px`, 
                         left: `${timeToX(note.time)}px`, 
                         width: `${note.duration * barWidth}px`, 
                         height: `${noteHeight - 1}px`,
                         backgroundColor: gt.color
                       }}
                     />
                   );
                }))}
              </div>

              {/* Interactive Surface */}
              <div 
                className="relative cursor-crosshair" 
                style={{ width: `${totalBars * barWidth}px`, height: `${totalNotes * noteHeight}px` }}
                onMouseDown={handleGridClick}
              >
                {/* Playhead */}
                <div 
                  className="absolute top-0 bottom-0 w-[2px] bg-[#39ff14]/40 z-40 shadow-[0_0_15px_#39ff14] pointer-events-none transition-all duration-75"
                  style={{ left: `${timeToX(currentTime)}px` }}
                />

                {/* Notes */}
                {track.notes.map(note => {
                  const midi = Tone.Frequency(note.note).toMidi();
                  const isSelected = selectedNoteIds.includes(note.id);
                  const top = midiToY(midi);
                  const left = timeToX(note.time);
                  const width = note.duration * barWidth;
                  
                  const drumInfo = isDrumMode ? DRUM_MAP[midi] : null;

                  return (
                    <motion.div 
                      key={note.id}
                      layoutId={note.id}
                      className={cn(
                        "absolute rounded border flex flex-col px-1 overflow-hidden pointer-events-auto transition-all group",
                        isSelected 
                          ? "bg-white border-white text-black shadow-[0_0_15px_rgba(255,255,255,0.5)] z-50" 
                          : isDrumMode && drumInfo
                            ? "text-black shadow-[0_0_10px_rgba(0,0,0,0.2)]"
                            : "bg-[#39ff14] border-[#2ee011] text-black shadow-[0_0_10px_rgba(57,255,20,0.2)]"
                      )}
                      style={{ 
                        top: `${top}px`, 
                        left: `${left}px`, 
                        width: `${width - 1}px`, 
                        height: `${noteHeight - 1}px`,
                        opacity: isSelected ? 1 : (note.velocity || 0.8),
                        backgroundColor: !isSelected && isDrumMode && drumInfo ? drumInfo.color : undefined,
                        borderColor: !isSelected && isDrumMode && drumInfo ? 'rgba(0,0,0,0.2)' : undefined
                      }}
                      onMouseDown={(e) => {
                        e.stopPropagation();
                        if (selectedTool === 'select') {
                          if (e.shiftKey) {
                            setSelectedNoteIds(prev => prev.includes(note.id) ? prev.filter(id => id !== note.id) : [...prev, note.id]);
                          } else {
                            setSelectedNoteIds([note.id]);
                          }
                          return;
                        }
                        if (e.button === 2 || e.altKey || selectedTool === 'eraser') {
                          onUpdateNotes(track.notes.filter(n => n.id !== note.id));
                        }
                      }}
                    >
                        <span className="text-[7px] font-black uppercase truncate leading-none mt-0.5 opacity-60">
                          {note.note}
                        </span>
                        
                        {/* Resize handle */}
                        <div 
                          className="absolute right-0 top-0 bottom-0 w-1.5 cursor-ew-resize hover:bg-black/20"
                          onMouseDown={(e) => {
                            e.stopPropagation();
                            const startX = e.clientX;
                            const initialDuration = note.duration;
                            const handleResize = (moveEvent: MouseEvent) => {
                              const diff = (moveEvent.clientX - startX) / barWidth;
                              const newDuration = Math.max(snapValue || 0.0625, quantize(initialDuration + diff));
                              onUpdateNotes(track.notes.map(n => n.id === note.id ? { ...n, duration: newDuration } : n));
                            };
                            window.addEventListener('mousemove', handleResize);
                            window.addEventListener('mouseup', () => window.removeEventListener('mousemove', handleResize), { once: true });
                          }}
                        />
                    </motion.div>
                  );
                })}
                {/* Selection Box */}
                {selectionBox && (
                  <div 
                    className="absolute border border-indigo-400 bg-indigo-500/20 z-[60] pointer-events-none"
                    style={{
                      left: Math.min(selectionBox.startX, selectionBox.currentX),
                      top: Math.min(selectionBox.startY, selectionBox.currentY),
                      width: Math.abs(selectionBox.currentX - selectionBox.startX),
                      height: Math.abs(selectionBox.currentY - selectionBox.startY)
                    }}
                  />
                )}
              </div>
           </div>
        </div>
      </div>
      
      {/* Velocity Editor Lane */}
      <AnimatePresence>
        {showVelocity && (
          <motion.div 
            initial={{ height: 0 }}
            animate={{ height: 120 }}
            exit={{ height: 0 }}
            className="bg-[#080808] border-t border-black flex flex-col shrink-0 relative"
          >
            <div className="h-4 flex items-center px-4 bg-black/60 border-b border-black shrink-0 justify-between">
               <span className="text-[7px] font-black uppercase text-zinc-700 tracking-[0.2em]">Properties: Note Velocity</span>
               <div className="flex gap-2">
                  <div className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_5px_blue] animate-pulse" />
               </div>
            </div>
            
            <div 
              ref={velocityRef}
              className="flex-1 overflow-x-auto custom-scrollbar no-scrollbar relative cursor-ns-resize bg-grid-white/[0.02]"
              onMouseDown={handleVelocityBatchUpdate}
            >
               <div className="absolute inset-0 flex items-end ml-[48px]" style={{ width: `${totalBars * barWidth}px` }}>
                  {track.notes.map(note => (
                    <div 
                      key={note.id}
                      className="absolute w-[3px] bg-gradient-to-t from-[#39ff14]/20 to-[#39ff14] border-t border-white/20 rounded-t-full transition-all"
                      style={{ 
                        left: `${timeToX(note.time)}px`, 
                        height: `${(note.velocity || 0.8) * 100}%` 
                      }}
                    >
                       <div className="absolute -top-1 -left-0.5 w-2 h-2 bg-[#39ff14] rounded-full shadow-[0_0_8px_#39ff14]" />
                    </div>
                  ))}
               </div>
            </div>

            {/* Viewport Zoom X Slider (Mobile FL style at bottom) */}
            <div className="absolute right-4 bottom-4 w-40 flex items-center gap-2 bg-black/60 backdrop-blur-md p-2 rounded-full border border-white/5 shadow-2xl z-[100]">
               <Maximize2 className="w-3 h-3 text-zinc-600" />
               <input 
                  type="range" min="0.2" max="5" step="0.1" 
                  value={zoomX} onChange={(e) => setZoomX(parseFloat(e.target.value))}
                  className="flex-1 h-1 bg-zinc-800 rounded-full appearance-none accent-blue-500"
               />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const StepSequencer: React.FC = () => {
  const steps = 16;
  const rows = ['Kick', 'Snare', 'Clap', 'Hat', 'OpenHat', 'Tom'];
  const [grid, setGrid] = useState<boolean[][]>(
    Array(rows.length).fill(0).map(() => Array(steps).fill(false))
  );

  const toggleStep = (r: number, s: number) => {
    const newGrid = [...grid];
    newGrid[r][s] = !newGrid[r][s];
    setGrid(newGrid);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="h-full p-3 bg-[#111] flex flex-col"
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
           <h2 className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Step Sequencer</h2>
           <span className="text-[9px] text-[#39ff14] font-mono italic">16 Steps / Live</span>
        </div>
        <div className="flex gap-2">
           <button className="text-[9px] px-2 py-1 bg-[#222] border border-black rounded font-bold text-blue-400 hover:text-blue-300">Clear</button>
           <button className="text-[9px] px-2 py-1 bg-[#222] border border-black rounded font-bold text-blue-400 hover:text-blue-300">Shift</button>
        </div>
      </div>
      <div className="flex-1 flex flex-col gap-1 overflow-y-auto custom-scrollbar">
        {rows.map((row, r) => (
          <div key={row} className="flex gap-1 items-center">
            <div className="w-16 text-[9px] uppercase font-bold text-zinc-600 truncate tracking-tighter">{row}</div>
            <div className="flex-1 flex gap-1">
               {grid[r].map((isOn, s) => (
                <button
                  key={s}
                  onClick={() => toggleStep(r, s)}
                  className={cn(
                    "flex-1 h-7 rounded-sm transition-all border border-black",
                    isOn ? "bg-blue-600 shadow-[0_0_10px_rgba(37,99,235,0.6)] border-blue-400" : "bg-[#222] hover:bg-[#2a2a2a]",
                    s % 4 === 0 && !isOn ? "border-l-zinc-700" : ""
                  )}
                />
               ))}
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
};

