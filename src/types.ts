export type TestMode = 'time' | 'words';

export type TestDifficulty = 'easy' | 'medium' | 'hard';

export type TestCategory = 
  | 'random' 
  | 'sentences' 
  | 'paragraphs' 
  | 'quotes' 
  | 'programming' 
  | 'numbers' 
  | 'mixed';

export type CaretStyle = 'line' | 'block' | 'underline';

export type ThemeMode = 'light' | 'dark' | 'system';

export type SoundProfile = 'clicky' | 'thock' | 'soft' | 'beep' | 'off';

export type PerformanceMode = 'high' | 'balanced' | 'low';

export interface UserSettings {
  theme: ThemeMode;
  soundEnabled: boolean;
  soundVolume: number; // 0 to 1
  soundProfile: SoundProfile;
  caretStyle: CaretStyle;
  defaultDifficulty: TestDifficulty;
  defaultMode: TestMode;
  defaultDuration: number; // seconds
  defaultWordCount: number;
  defaultCategory: TestCategory;
  autoFocus: boolean;
  showLiveWpm: boolean;
  showLiveAccuracy: boolean;
  showTimerProgress: boolean;
  smoothCaret: boolean;
  fontSize: 'sm' | 'base' | 'lg' | 'xl';
  dailyGoalMinutes: number;
  effects3DEnabled: boolean;
  performanceMode: PerformanceMode;
  animationsEnabled: boolean;
}

export interface ChartDataPoint {
  second: number;
  wpm: number;
  rawWpm: number;
  accuracy: number;
  errors: number;
}

export interface TestResult {
  id: string;
  date: string; // ISO string
  timestamp: number;
  wpm: number;
  netWpm: number;
  grossWpm: number;
  accuracy: number;
  characters: {
    total: number;
    correct: number;
    incorrect: number;
    extra: number;
    missed: number;
    correctSpaces: number;
    incorrectSpaces: number;
  };
  words: {
    total: number;
    correct: number;
    incorrect: number;
  };
  duration: number; // in seconds
  elapsedSeconds: number;
  difficulty: TestDifficulty;
  mode: TestMode;
  category: TestCategory;
  targetWordCount?: number;
  timeSeriesData: ChartDataPoint[];
  rating: PerformanceRating;
  isPersonalBest?: boolean;
}

export interface PerformanceRating {
  tier: 'Master' | 'Expert' | 'Fast' | 'Good' | 'Average' | 'Novice' | 'Beginner';
  title: string;
  description: string;
  color: string;
}

export interface PersonalBests {
  highestWpm: number;
  highestWpmDate?: string;
  bestAccuracy: number;
  best1MinWpm: number;
  best2MinWpm: number;
  best5MinWpm: number;
  best10MinWpm?: number;
  bestEasyWpm: number;
  bestMediumWpm: number;
  bestHardWpm: number;
}

export interface DailyGoalProgress {
  date: string; // YYYY-MM-DD
  minutesPracticed: number;
  testsCompleted: number;
  goalMinutes: number;
}

export interface StreakInfo {
  currentStreak: number;
  bestStreak: number;
  lastActiveDate: string; // YYYY-MM-DD
  activeDays: string[]; // List of YYYY-MM-DD
}

export interface OverallStats {
  testsCompleted: number;
  totalTimePracticedSeconds: number;
  totalWordsTyped: number;
  totalCharactersTyped: number;
  averageWpm: number;
  averageAccuracy: number;
  bestWpm: number;
  bestAccuracy: number;
}
