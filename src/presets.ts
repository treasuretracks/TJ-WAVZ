export interface Preset {
  id: string;
  name: string;
  category: string;
  settings: any;
}

export const INSTRUMENT_PRESETS: Preset[] = [
  {
    id: 'basic-synth',
    name: 'Basic Synth',
    category: 'Synths',
    settings: {
      oscillator: { type: 'triangle' },
      envelope: { attack: 0.05, decay: 0.2, sustain: 0.4, release: 0.8 }
    }
  },
  {
    id: 'sub-bass',
    name: 'Sub Bass',
    category: 'Bass',
    settings: {
      oscillator: { type: 'sine' },
      envelope: { attack: 0.1, decay: 0.3, sustain: 0.7, release: 1.0 }
    }
  },
  {
    id: 'bright-lead',
    name: 'Bright Lead',
    category: 'Synths',
    settings: {
      oscillator: { type: 'sawtooth' },
      envelope: { attack: 0.01, decay: 0.1, sustain: 0.3, release: 0.1 }
    }
  },
  {
    id: 'soft-pad',
    name: 'Soft Pad',
    category: 'Pads',
    settings: {
      oscillator: { type: 'sine' },
      envelope: { attack: 1.5, decay: 0.5, sustain: 0.8, release: 2.0 }
    }
  }
];
