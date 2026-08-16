import { PerformanceRating } from '../types';

export function calculateGrossWPM(totalCharacters: number, timeInSeconds: number): number {
  if (timeInSeconds <= 0 || totalCharacters <= 0) return 0;
  const timeInMinutes = timeInSeconds / 60;
  const wpm = (totalCharacters / 5) / timeInMinutes;
  return Math.max(0, Math.round(wpm * 10) / 10);
}

export function calculateNetWPM(
  correctCharacters: number,
  errors: number,
  timeInSeconds: number
): number {
  if (timeInSeconds <= 0) return 0;
  const timeInMinutes = timeInSeconds / 60;
  const rawWpm = (correctCharacters / 5) / timeInMinutes;
  const errorPenalty = errors / timeInMinutes;
  const net = Math.max(0, rawWpm - (errorPenalty * 0.5));
  return Math.round(net);
}

export function calculateWPM(correctCharacters: number, timeInSeconds: number): number {
  if (timeInSeconds <= 0 || correctCharacters <= 0) return 0;
  const timeInMinutes = timeInSeconds / 60;
  const wpm = (correctCharacters / 5) / timeInMinutes;
  return Math.round(wpm);
}

export function calculateAccuracy(correctCharacters: number, totalCharacters: number): number {
  if (totalCharacters <= 0) return 100;
  const accuracy = (correctCharacters / totalCharacters) * 100;
  const clamped = Math.max(0, Math.min(100, accuracy));
  return Math.round(clamped * 10) / 10;
}

export function calculatePerformanceRating(wpm: number): PerformanceRating {
  if (wpm >= 111) {
    return {
      tier: 'Master',
      title: 'Master Typist ⚡',
      description: 'Incredible speed! You belong to the top 1% of typists worldwide.',
      color: 'text-amber-400 border-amber-500/30 bg-amber-500/10'
    };
  }
  if (wpm >= 91) {
    return {
      tier: 'Expert',
      title: 'Expert Speed 🚀',
      description: 'Outstanding performance! You are typing faster than most software developers and professional writers.',
      color: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10'
    };
  }
  if (wpm >= 71) {
    return {
      tier: 'Fast',
      title: 'Fast & Fluent 🌟',
      description: 'Excellent! Your typing speed is well above average.',
      color: 'text-cyan-400 border-cyan-500/30 bg-cyan-500/10'
    };
  }
  if (wpm >= 51) {
    return {
      tier: 'Good',
      title: 'Good & Steady 👍',
      description: 'Solid typing pace! Consistent practice will push you into the fast tier.',
      color: 'text-blue-400 border-blue-500/30 bg-blue-500/10'
    };
  }
  if (wpm >= 36) {
    return {
      tier: 'Average',
      title: 'Average Pace 🎯',
      description: 'Right in the global average sweet spot (~40 WPM). Keep practicing touch typing!',
      color: 'text-purple-400 border-purple-500/30 bg-purple-500/10'
    };
  }
  if (wpm >= 21) {
    return {
      tier: 'Novice',
      title: 'Novice Builder 🌱',
      description: 'Good foundation. Focus on finger positioning and accuracy over raw speed.',
      color: 'text-orange-400 border-orange-500/30 bg-orange-500/10'
    };
  }
  return {
    tier: 'Beginner',
    title: 'Beginner Explorer 🐣',
    description: 'Every pro started here! Keep your eyes on the screen and practice daily.',
    color: 'text-neutral-400 border-neutral-500/30 bg-neutral-500/10'
  };
}

export function formatTime(seconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safeSeconds / 60);
  const secs = safeSeconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export function formatDurationHuman(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const mins = seconds / 60;
  return Number.isInteger(mins) ? `${mins}m` : `${seconds}s`;
}
