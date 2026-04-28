import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const THEMES = {
  black: {
    bg: 'bg-[#111111]',
    sidebar: 'bg-[#1a1a1a]',
    border: 'border-black',
    text: 'text-[#E0E0E0]',
    accent: 'bg-blue-600',
    panel: 'bg-[#1e1e1e]',
    lcd: 'bg-[#0d0d0d]',
    neon: 'text-[#39ff14]'
  },
  blue: {
    bg: 'bg-slate-950',
    sidebar: 'bg-slate-900',
    border: 'border-slate-800',
    text: 'text-slate-200',
    accent: 'bg-blue-500',
    panel: 'bg-slate-900',
    lcd: 'bg-black',
    neon: 'text-blue-400'
  },
  red: {
    bg: 'bg-stone-950',
    sidebar: 'bg-stone-900',
    border: 'border-stone-800',
    text: 'text-stone-200',
    accent: 'bg-red-600',
    panel: 'bg-stone-900',
    lcd: 'bg-black',
    neon: 'text-red-400'
  },
  green: {
    bg: 'bg-emerald-950',
    sidebar: 'bg-emerald-900',
    border: 'border-emerald-800',
    text: 'text-emerald-200',
    accent: 'bg-emerald-600',
    panel: 'bg-emerald-900',
    lcd: 'bg-black',
    neon: 'text-emerald-400'
  },
  white: {
    bg: 'bg-zinc-50',
    sidebar: 'bg-zinc-100',
    border: 'border-zinc-200',
    text: 'text-zinc-900',
    accent: 'bg-blue-600',
    panel: 'bg-zinc-100',
    lcd: 'bg-zinc-200',
    neon: 'text-blue-600'
  }
};

export const OBSIDIAN_THEME = {
  bg: '#121212',
  surface: '#1A1A1A',
  primary: '#00E5FF',
  accent: '#FF5722',
  border: 'rgba(255,255,255,0.1)',
  text: '#E0E0E0',
  muted: '#666666'
};

