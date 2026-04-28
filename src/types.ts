export type TrackType = 'midi' | 'audio' | 'drum';

export interface MidiNote {
  id: string;
  note: string;
  time: number; // in ticks or seconds (using Tone.Time)
  duration: number;
  velocity: number;
}

export interface AudioRegion {
  id: string;
  startTime: number;
  duration: number;
  buffer?: AudioBuffer;
  offset: number;
}

export interface Pattern {
  id: string;
  name: string;
  color: string;
  audioUrl?: string;
  waveform?: number[]; // simplified waveform for rendering
  durationInBars?: number;
}

export interface PlaylistClip {
  id: string;
  patternId: string;
  type: 'pattern' | 'audio' | 'automation';
  trackIndex: number;
  startTime: number; // in bars
  duration: number; // in bars
  offset?: number; // offset within pattern (in bars)
  color?: string; // individual override
}

export interface Effect {
  id: string;
  type: 'reverb' | 'delay' | 'eq' | 'chorus' | 'distortion' | 'compressor' | 'limiter';
  enabled: boolean;
  params: Record<string, number>;
}

export type PluginType = 'synth' | 'sampler' | 'vocal' | 'fx-rack';

export interface PluginState {
  id: string;
  type: PluginType;
  name: string;
  params: Record<string, any>;
}

export interface Track {
  id: string;
  name: string;
  type: TrackType;
  color: string;
  muted: boolean;
  soloed: boolean;
  isLocked?: boolean;
  isCollapsed?: boolean;
  mixerInsert: number; // linked mixer channel
  volume: number; // dB
  pan: number; // -1 to 1
  instrument: string; // 'sampler' | 'synth' etc
  instrumentParameters?: Record<string, any>;
  presetId?: string;
  effects: Effect[];
  notes: MidiNote[];
  regions: AudioRegion[];
}

export type ThemeColor = 'red' | 'green' | 'blue' | 'white' | 'black';

export interface WindowState {
  id: string;
  title: string;
  x: number;
  y: number;
  width: number;
  height: number;
  z: number;
  isMinimized: boolean;
}

export interface AppState {
  bpm: number;
  isPlaying: boolean;
  isRecording: boolean;
  isMetronomeEnabled: boolean;
  recordingTrackId: string | null;
  currentTime: number;
  tracks: Track[];
  masterTrack: Track;
  selectedTrackId: string | null;
  theme: ThemeColor;
  patterns: Pattern[];
  clips: PlaylistClip[];
  selectedPatternId: string | null;
  openWindows: WindowState[];
  bootStatus: 'off' | 'booting' | 'ready';
  activeTab: 'reels' | 'arranger' | 'mixer' | 'rack' | 'settings';
  isSplitView: boolean;
}
