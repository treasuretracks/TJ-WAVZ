import * as Tone from 'tone';
import { Track } from '../types';

class AudioEngine {
  private instruments: Map<string, Tone.PolySynth | Tone.Sampler | Tone.Player> = new Map();
  private effects: Map<string, Tone.ToneAudioNode[]> = new Map();
  private channelStrips: Map<string, Tone.Channel> = new Map();
  private meters: Map<string, Tone.Meter> = new Map();
  private masterBus: Tone.Channel;
  private masterEffects: Tone.ToneAudioNode[] = [];
  private masterMeter: Tone.Meter;
  private masterAnalyser: Tone.Analyser;
  private metronomeSynth: Tone.MembraneSynth | null = null;
  private metronomeLoop: Tone.Loop | null = null;
  private recorder: MediaRecorder | null = null;
  private audioChunks: Blob[] = [];
  private userMedia: Tone.UserMedia | null = null;
  private recordedNotes: Map<string, { note: string, startTime: number, velocity: number }[]> = new Map();
  private recordingTrackId: string | null = null;
  private monitoredTrackId: string | null = null;
  private recordingType: 'midi' | 'audio' = 'midi';
  private activeNotes: Map<string, number> = new Map(); // trackId_note -> startTime
  private midiAccess: any = null;
  private selectedMidiInputId: string | null = null;
  private midiInputsChangedListeners: ((inputs: any[]) => void)[] = [];
  private noteListeners: ((note: string, velocity: number, isOn: boolean) => void)[] = [];
 
  constructor() {
    this.masterMeter = new Tone.Meter();
    this.masterAnalyser = new Tone.Analyser('fft', 512);
    this.masterBus = new Tone.Channel().connect(this.masterMeter).connect(this.masterAnalyser).toDestination();
    this.setupMidi();
  }
 
  public getSpectrumData(): Float32Array {
    return this.masterAnalyser.getValue() as Float32Array;
  }

  private async setupMidi() {
    if (navigator.requestMIDIAccess) {
      try {
        this.midiAccess = await navigator.requestMIDIAccess();
        this.midiAccess.onstatechange = () => {
          this.notifyMidiInputsChanged();
        };
        this.refreshMidiBindings();
      } catch (e) {
        console.warn('MIDI not supported', e);
      }
    }
  }

  private refreshMidiBindings() {
    if (!this.midiAccess) return;
    
    for (const input of this.midiAccess.inputs.values()) {
      input.onmidimessage = (message: any) => {
        if (this.selectedMidiInputId === null || input.id === this.selectedMidiInputId || this.selectedMidiInputId === 'all') {
          this.handleMidiMessage(message);
        }
      };
    }
  }

  public getMidiInputs(): any[] {
    if (!this.midiAccess) return [];
    return Array.from(this.midiAccess.inputs.values());
  }

  public setSelectedMidiInput(id: string | null) {
    this.selectedMidiInputId = id;
    this.refreshMidiBindings();
  }

  public getSelectedMidiInputId(): string | null {
    return this.selectedMidiInputId;
  }

  public onMidiInputsChanged(callback: (inputs: any[]) => void) {
    this.midiInputsChangedListeners.push(callback);
    callback(this.getMidiInputs());
    return () => {
      this.midiInputsChangedListeners = this.midiInputsChangedListeners.filter(l => l !== callback);
    };
  }

  public onNoteMessage(callback: (note: string, velocity: number, isOn: boolean) => void) {
    this.noteListeners.push(callback);
    return () => {
      this.noteListeners = this.noteListeners.filter(l => l !== callback);
    };
  }

  public setMonitoredTrackId(id: string | null) {
    this.monitoredTrackId = id;
  }

  private notifyMidiInputsChanged() {
    const inputs = this.getMidiInputs();
    this.midiInputsChangedListeners.forEach(l => l(inputs));
  }

  private handleMidiMessage(message: any) {
    const [status, noteNumber, velocity] = message.data;
    const type = status & 0xf0;
    const note = Tone.Frequency(noteNumber, "midi").toNote();

    if (type === 0x90 && velocity > 0) { // Note On
      this.noteOn(note, velocity / 127, this.monitoredTrackId || undefined);
      this.noteListeners.forEach(l => l(note, velocity / 127, true));
    } else if (type === 0x80 || (type === 0x90 && velocity === 0)) { // Note Off
      this.noteOff(note, this.monitoredTrackId || undefined);
      this.noteListeners.forEach(l => l(note, 0, false));
    }
  }

  public noteOn(note: string, velocity: number = 0.7, trackId?: string) {
    const tid = trackId || this.recordingTrackId;
    if (tid) {
      if (this.recordingTrackId === tid) {
        const time = Tone.getTransport().seconds;
        this.activeNotes.set(`${tid}_${note}`, time);
      }
      
      // Play sound for monitoring
      this.playNote(tid, note, '8n', undefined, velocity);
    }
  }

  public noteOff(note: string, trackId?: string) {
    const tid = trackId || this.recordingTrackId;
    if (this.recordingTrackId && tid === this.recordingTrackId) {
      const startTime = this.activeNotes.get(`${tid}_${note}`);
      if (startTime !== undefined) {
        const endTime = Tone.getTransport().seconds;
        const duration = endTime - startTime;
        
        if (!this.recordedNotes.has(tid)) {
          this.recordedNotes.set(tid, []);
        }
        
        this.recordedNotes.get(tid)?.push({
          note,
          startTime,
          velocity: 0.7
        });
        
        this.activeNotes.delete(`${tid}_${note}`);
      }
    }
  }

  async startRecording(trackId: string, type: 'midi' | 'audio' = 'midi') {
    this.recordingTrackId = trackId;
    this.recordingType = type;
    if (type === 'midi') {
      this.recordedNotes.set(trackId, []);
      this.activeNotes.clear();
    } else {
      try {
        if (!this.userMedia) {
          this.userMedia = new Tone.UserMedia();
        }
        await this.userMedia.open();
        
        // Monitoring: Connect UserMedia to the track's channel strip
        const channel = this.channelStrips.get(trackId);
        if (channel) {
          this.userMedia.connect(channel);
        }

        // Use the stream from Tone.UserMedia for MediaRecorder
        const stream = (this.userMedia as any)._stream;
        if (stream) {
          const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus') 
            ? 'audio/webm;codecs=opus' 
            : 'audio/ogg;codecs=opus';
            
          this.recorder = new MediaRecorder(stream, { mimeType });
          this.audioChunks = [];
          this.recorder.ondataavailable = (e) => {
            if (e.data.size > 0) this.audioChunks.push(e.data);
          };
          this.recorder.start();
        }
      } catch (e) {
        console.error('Error starting audio recording:', e);
      }
    }
  }

  async stopRecording(trackId: string): Promise<{ midi?: any[], audioBlob?: Blob, audioBuffer?: AudioBuffer }> {
    if (this.recordingType === 'midi') {
      const notes = this.recordedNotes.get(trackId) || [];
      this.recordingTrackId = null;
      return { midi: notes };
    } else {
      return new Promise((resolve) => {
        if (!this.recorder) {
          resolve({});
          return;
        }

        // Stop monitoring
        if (this.userMedia) {
          this.userMedia.disconnect();
          this.userMedia.close();
        }

        this.recorder.onstop = async () => {
          const blob = new Blob(this.audioChunks, { type: this.recorder?.mimeType || 'audio/webm' });
          try {
            const arrayBuffer = await blob.arrayBuffer();
            const audioBuffer = await Tone.getContext().decodeAudioData(arrayBuffer);
            this.recordingTrackId = null;
            this.recorder = null;
            this.audioChunks = [];
            resolve({ audioBlob: blob, audioBuffer });
          } catch (e) {
            console.error('Error decoding recorded audio:', e);
            resolve({});
          }
        };
        this.recorder.stop();
      });
    }
  }

  async initTrack(track: Track) {
    if (this.channelStrips.has(track.id)) return;

    const meter = new Tone.Meter();
    const channel = new Tone.Channel({
      volume: track.volume,
      pan: track.pan
    }).connect(meter).connect(this.masterBus);
    
    this.channelStrips.set(track.id, channel);
    this.meters.set(track.id, meter);

    // Initial state
    channel.mute = track.muted;
    channel.solo = track.soloed;

    await this.updateEffectsChain(track.id, track.effects);

    if (track.type === 'midi') {
      const synth = new Tone.PolySynth(Tone.Synth);
      this.instruments.set(track.id, synth);
      if (track.instrumentParameters) {
        synth.set(track.instrumentParameters);
      }
      this.reconnectInstrument(track.id);
    }
  }

  updateInstrument(trackId: string, settings: any) {
    const inst = this.instruments.get(trackId);
    if (inst instanceof Tone.PolySynth) {
      inst.set(settings);
    }
  }

  async updateEffectsChain(trackId: string, effects: Track['effects']) {
    const channel = this.channelStrips.get(trackId);
    if (!channel) return;

    // Dispose old nodes
    const oldRack = this.effects.get(trackId) || [];
    oldRack.forEach(node => node.dispose());

    const newRack: Tone.ToneAudioNode[] = [];
    
    // Create new nodes based on definitions
    for (const eff of effects) {
      let node: Tone.ToneAudioNode | null = null;
      
      switch (eff.type) {
        case 'reverb':
          node = new Tone.Reverb({
            decay: eff.params.decay || 2,
            wet: eff.enabled ? (eff.params.wet ?? 0.5) : 0
          });
          await (node as Tone.Reverb).generate();
          break;
        case 'delay':
          node = new Tone.FeedbackDelay({
            delayTime: eff.params.delayTime || 0.5,
            feedback: eff.params.feedback || 0.3,
            wet: eff.enabled ? (eff.params.wet ?? 0.5) : 0
          });
          break;
        case 'distortion':
          node = new Tone.Distortion({
            distortion: eff.params.distortion || 0.4,
            wet: eff.enabled ? (eff.params.wet ?? 0.5) : 0
          });
          break;
        case 'eq':
          node = new Tone.EQ3({
            low: eff.params.low || 0,
            mid: eff.params.mid || 0,
            high: eff.params.high || 0
          });
          break;
        case 'compressor':
          node = new Tone.Compressor({
            threshold: eff.params.threshold || -24,
            ratio: eff.params.ratio || 4,
            attack: eff.params.attack || 0.003,
            release: eff.params.release || 0.25,
            knee: eff.params.knee || 30
          });
          break;
        case 'limiter':
          node = new Tone.Limiter({
            threshold: eff.params.threshold || -1
          });
          break;
      }

      if (node) {
        newRack.push(node);
      }
    }

    this.effects.set(trackId, newRack);

    // Chain them: Instrument -> Rack[0] -> Rack[1] -> ... -> Rack[N] -> Channel
    this.reconnectInstrument(trackId);
  }

  private reconnectInstrument(trackId: string) {
    const inst = this.instruments.get(trackId);
    const rack = this.effects.get(trackId) || [];
    const channel = this.channelStrips.get(trackId);

    if (!inst || !channel) return;

    inst.disconnect();
    rack.forEach(node => node.disconnect());

    if (rack.length > 0) {
      inst.connect(rack[0]);
      for (let i = 0; i < rack.length - 1; i++) {
        rack[i].connect(rack[i + 1]);
      }
      rack[rack.length - 1].connect(channel);
    } else {
      inst.connect(channel);
    }
  }

  updateTrackVolume(trackId: string, volume: number) {
    const channel = this.channelStrips.get(trackId);
    if (channel) channel.volume.value = volume;
  }

  updateTrackMute(trackId: string, muted: boolean) {
    const channel = this.channelStrips.get(trackId);
    if (channel) channel.mute = muted;
  }

  updateTrackSolo(trackId: string, soloed: boolean) {
    const channel = this.channelStrips.get(trackId);
    if (channel) channel.solo = soloed;
  }

  updateTrackPan(trackId: string, pan: number) {
    const channel = this.channelStrips.get(trackId);
    if (channel) channel.pan.value = pan;
  }

  getMeterLevel(trackId: string): number {
    const meter = this.meters.get(trackId);
    if (meter) {
      const level = meter.getValue();
      return Array.isArray(level) ? level[0] : level;
    }
    return -Infinity;
  }

  playNote(trackId: string, note: string, duration: string = '8n', time?: number, velocity: number = 0.7) {
    const inst = this.instruments.get(trackId);
    if (inst instanceof Tone.PolySynth || inst instanceof Tone.Sampler) {
      inst.triggerAttackRelease(note, duration, time, velocity);
    }
  }

  async updateMasterEffectsChain(effects: Track['effects']) {
    // Dispose old master nodes
    this.masterEffects.forEach(node => node.dispose());
    this.masterEffects = [];

    const newRack: Tone.ToneAudioNode[] = [];
    
    for (const eff of effects) {
      if (!eff.enabled) continue;
      let node: Tone.ToneAudioNode | null = null;
      
      switch (eff.type) {
        case 'reverb':
          node = new Tone.Reverb({ decay: eff.params.decay || 2, wet: eff.params.wet ?? 0.5 });
          await (node as Tone.Reverb).generate();
          break;
        case 'delay':
          node = new Tone.FeedbackDelay({ delayTime: eff.params.delayTime || 0.5, feedback: eff.params.feedback || 0.3, wet: eff.params.wet ?? 0.5 });
          break;
        case 'distortion':
          node = new Tone.Distortion({ distortion: eff.params.distortion || 0.4, wet: eff.params.wet ?? 0.5 });
          break;
        case 'eq':
          node = new Tone.EQ3({ low: eff.params.low || 0, mid: eff.params.mid || 0, high: eff.params.high || 0 });
          break;
        case 'compressor':
          node = new Tone.Compressor({ 
            threshold: eff.params.threshold || -24, 
            ratio: eff.params.ratio || 4,
            attack: eff.params.attack || 0.003,
            release: eff.params.release || 0.25
          });
          break;
        case 'limiter':
          node = new Tone.Limiter({ threshold: eff.params.threshold || -1 });
          break;
      }

      if (node) newRack.push(node);
    }

    this.masterEffects = newRack;

    // MasterBus -> MasterRack[0] -> ... -> Destination
    this.masterBus.disconnect();
    this.masterEffects.forEach(node => node.disconnect());

    if (this.masterEffects.length > 0) {
      this.masterBus.connect(this.masterEffects[0]);
      for (let i = 0; i < this.masterEffects.length - 1; i++) {
        this.masterEffects[i].connect(this.masterEffects[i + 1]);
      }
      this.masterEffects[this.masterEffects.length - 1].toDestination();
    } else {
      this.masterBus.toDestination();
    }
  }

  getMasterMeterLevel(): number {
    const level = this.masterMeter.getValue();
    return Array.isArray(level) ? level[0] : level;
  }

  async startTransport() {
    await Tone.start();
    Tone.getTransport().start();
  }

  stopTransport() {
    Tone.getTransport().stop();
  }

  setMetronome(enabled: boolean) {
    if (enabled) {
      if (!this.metronomeSynth) {
        this.metronomeSynth = new Tone.MembraneSynth({
          pitchDecay: 0.05,
          octaves: 2,
          oscillator: { type: "sine" },
          envelope: { attack: 0.001, decay: 0.1, sustain: 0.1, release: 0.1 }
        }).toDestination();
      }

      if (!this.metronomeLoop) {
        this.metronomeLoop = new Tone.Loop((time) => {
          const beat = Math.floor(Tone.getTransport().getTicksAtTime(time) / Tone.getTransport().PPQ) % 4;
          this.metronomeSynth?.triggerAttackRelease(beat === 0 ? "C5" : "C4", "32n", time, beat === 0 ? 0.8 : 0.4);
        }, "4n");
      }
      this.metronomeLoop.start(0);
    } else {
      this.metronomeLoop?.stop();
    }
  }
}

export const audioEngine = new AudioEngine();
