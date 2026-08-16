import {
  DailyGoalProgress,
  OverallStats,
  PersonalBests,
  StreakInfo,
  TestResult,
  UserSettings
} from '../types';

const STORAGE_KEYS = {
  SETTINGS: 'typemaster_settings',
  HISTORY: 'typemaster_history',
  PERSONAL_BESTS: 'typemaster_personal_bests',
  STREAK: 'typemaster_streak',
  DAILY_GOAL: 'typemaster_daily_goal',
  ACTIVE_TEST: 'typemaster_active_session'
};

export const DEFAULT_SETTINGS: UserSettings = {
  theme: 'dark',
  soundEnabled: true,
  soundVolume: 0.6,
  soundProfile: 'clicky',
  caretStyle: 'line',
  defaultDifficulty: 'medium',
  defaultMode: 'time',
  defaultDuration: 60,
  defaultWordCount: 25,
  defaultCategory: 'sentences',
  autoFocus: true,
  showLiveWpm: true,
  showLiveAccuracy: true,
  showTimerProgress: true,
  smoothCaret: true,
  fontSize: 'lg',
  dailyGoalMinutes: 10,
  effects3DEnabled: true,
  performanceMode: 'balanced',
  animationsEnabled: true
};

export const DEFAULT_PERSONAL_BESTS: PersonalBests = {
  highestWpm: 0,
  bestAccuracy: 0,
  best1MinWpm: 0,
  best2MinWpm: 0,
  best5MinWpm: 0,
  best10MinWpm: 0,
  bestEasyWpm: 0,
  bestMediumWpm: 0,
  bestHardWpm: 0
};

function safeGet<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch (e) {
    console.error(`Error reading ${key} from localStorage:`, e);
    return fallback;
  }
}

function safeSet<T>(key: string, value: T): boolean {
  if (typeof window === 'undefined') return false;
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (e) {
    console.error(`Error writing ${key} to localStorage:`, e);
    return false;
  }
}

// User Settings
export function loadSettings(): UserSettings {
  const loaded = safeGet<Partial<UserSettings>>(STORAGE_KEYS.SETTINGS, {});
  return { ...DEFAULT_SETTINGS, ...loaded };
}

export function saveSettings(settings: UserSettings): void {
  safeSet(STORAGE_KEYS.SETTINGS, settings);
}

// Test History
export function getTestHistory(): TestResult[] {
  return safeGet<TestResult[]>(STORAGE_KEYS.HISTORY, []);
}

export function saveTestResult(result: TestResult): {
  isNewBestWpm: boolean;
  isNewBestAccuracy: boolean;
  history: TestResult[];
  personalBests: PersonalBests;
} {
  const history = getTestHistory();
  const updatedHistory = [result, ...history];
  safeSet(STORAGE_KEYS.HISTORY, updatedHistory);

  // Update Personal Bests
  const pb = getPersonalBests();
  let isNewBestWpm = false;
  let isNewBestAccuracy = false;

  const newPb: PersonalBests = { ...pb };

  if (result.wpm > pb.highestWpm) {
    newPb.highestWpm = result.wpm;
    newPb.highestWpmDate = result.date;
    isNewBestWpm = true;
  }

  if (result.accuracy > pb.bestAccuracy && result.wpm >= 20) {
    newPb.bestAccuracy = result.accuracy;
    isNewBestAccuracy = true;
  }

  if (result.mode === 'time') {
    if (result.duration === 60 && result.wpm > pb.best1MinWpm) {
      newPb.best1MinWpm = result.wpm;
    } else if (result.duration === 120 && result.wpm > pb.best2MinWpm) {
      newPb.best2MinWpm = result.wpm;
    } else if (result.duration === 300 && result.wpm > pb.best5MinWpm) {
      newPb.best5MinWpm = result.wpm;
    } else if (result.duration === 600 && result.wpm > (pb.best10MinWpm || 0)) {
      newPb.best10MinWpm = result.wpm;
    }
  }

  if (result.difficulty === 'easy' && result.wpm > pb.bestEasyWpm) {
    newPb.bestEasyWpm = result.wpm;
  } else if (result.difficulty === 'medium' && result.wpm > pb.bestMediumWpm) {
    newPb.bestMediumWpm = result.wpm;
  } else if (result.difficulty === 'hard' && result.wpm > pb.bestHardWpm) {
    newPb.bestHardWpm = result.wpm;
  }

  safeSet(STORAGE_KEYS.PERSONAL_BESTS, newPb);

  // Update Streak and Daily Progress
  updateStreak();
  updateDailyGoalProgress(result.elapsedSeconds);

  return {
    isNewBestWpm,
    isNewBestAccuracy,
    history: updatedHistory,
    personalBests: newPb
  };
}

export function deleteTestResult(id: string): TestResult[] {
  const history = getTestHistory();
  const filtered = history.filter((item) => item.id !== id);
  safeSet(STORAGE_KEYS.HISTORY, filtered);
  return filtered;
}

export function clearHistory(): void {
  safeSet(STORAGE_KEYS.HISTORY, []);
}

// Personal Bests
export function getPersonalBests(): PersonalBests {
  return safeGet<PersonalBests>(STORAGE_KEYS.PERSONAL_BESTS, DEFAULT_PERSONAL_BESTS);
}

// Streak Calculation
function getTodayDateStr(): string {
  const today = new Date();
  return today.toISOString().split('T')[0];
}

function getYesterdayDateStr(): string {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return yesterday.toISOString().split('T')[0];
}

export function getStreak(): StreakInfo {
  return safeGet<StreakInfo>(STORAGE_KEYS.STREAK, {
    currentStreak: 0,
    bestStreak: 0,
    lastActiveDate: '',
    activeDays: []
  });
}

export function updateStreak(): StreakInfo {
  const streak = getStreak();
  const today = getTodayDateStr();
  const yesterday = getYesterdayDateStr();

  let current = streak.currentStreak;
  const activeDays = Array.from(new Set([...streak.activeDays, today]));

  if (streak.lastActiveDate === today) {
    // Already counted today
  } else if (streak.lastActiveDate === yesterday) {
    // Consecutive day
    current += 1;
  } else {
    // Reset streak to 1
    current = 1;
  }

  const best = Math.max(streak.bestStreak, current);

  const updated: StreakInfo = {
    currentStreak: current,
    bestStreak: best,
    lastActiveDate: today,
    activeDays
  };

  safeSet(STORAGE_KEYS.STREAK, updated);
  return updated;
}

// Daily Goal Progress
export function getDailyGoalProgress(goalMinutes: number = 10): DailyGoalProgress {
  const today = getTodayDateStr();
  const stored = safeGet<DailyGoalProgress>(STORAGE_KEYS.DAILY_GOAL, {
    date: today,
    minutesPracticed: 0,
    testsCompleted: 0,
    goalMinutes
  });

  if (stored.date !== today) {
    // Reset for new day
    const fresh: DailyGoalProgress = {
      date: today,
      minutesPracticed: 0,
      testsCompleted: 0,
      goalMinutes
    };
    safeSet(STORAGE_KEYS.DAILY_GOAL, fresh);
    return fresh;
  }

  return { ...stored, goalMinutes };
}

export function updateDailyGoalProgress(addedSeconds: number): DailyGoalProgress {
  const current = getDailyGoalProgress();
  const addedMinutes = addedSeconds / 60;

  const updated: DailyGoalProgress = {
    ...current,
    minutesPracticed: Math.round((current.minutesPracticed + addedMinutes) * 10) / 10,
    testsCompleted: current.testsCompleted + 1
  };

  safeSet(STORAGE_KEYS.DAILY_GOAL, updated);
  return updated;
}

// Overall Cumulative Stats
export function getOverallStats(): OverallStats {
  const history = getTestHistory();
  const pb = getPersonalBests();

  if (history.length === 0) {
    return {
      testsCompleted: 0,
      totalTimePracticedSeconds: 0,
      totalWordsTyped: 0,
      totalCharactersTyped: 0,
      averageWpm: 0,
      averageAccuracy: 0,
      bestWpm: pb.highestWpm,
      bestAccuracy: pb.bestAccuracy
    };
  }

  const totalTime = history.reduce((acc, curr) => acc + (curr.elapsedSeconds || curr.duration), 0);
  const totalWords = history.reduce((acc, curr) => acc + curr.words.total, 0);
  const totalChars = history.reduce((acc, curr) => acc + curr.characters.total, 0);
  const sumWpm = history.reduce((acc, curr) => acc + curr.wpm, 0);
  const sumAcc = history.reduce((acc, curr) => acc + curr.accuracy, 0);

  return {
    testsCompleted: history.length,
    totalTimePracticedSeconds: totalTime,
    totalWordsTyped: totalWords,
    totalCharactersTyped: totalChars,
    averageWpm: Math.round(sumWpm / history.length),
    averageAccuracy: Math.round((sumAcc / history.length) * 10) / 10,
    bestWpm: pb.highestWpm || Math.max(...history.map((h) => h.wpm)),
    bestAccuracy: pb.bestAccuracy || Math.max(...history.map((h) => h.accuracy))
  };
}

// CSV Export
export function exportHistoryAsCSV(): void {
  const history = getTestHistory();
  if (history.length === 0) {
    alert('No test history available to export.');
    return;
  }

  const headers = [
    'ID',
    'Date',
    'WPM',
    'Net_WPM',
    'Gross_WPM',
    'Accuracy_%',
    'Total_Characters',
    'Correct_Characters',
    'Errors',
    'Words_Typed',
    'Duration_Seconds',
    'Elapsed_Seconds',
    'Difficulty',
    'Mode',
    'Category'
  ];

  const rows = history.map((item) => [
    item.id,
    item.date,
    item.wpm,
    item.netWpm,
    item.grossWpm,
    item.accuracy,
    item.characters.total,
    item.characters.correct,
    item.characters.incorrect,
    item.words.total,
    item.duration,
    item.elapsedSeconds,
    item.difficulty,
    item.mode,
    item.category
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map((r) => r.map((cell) => `"${cell}"`).join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `typemaster_history_${getTodayDateStr()}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// Reset Everything
export function resetAllData(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEYS.SETTINGS);
  localStorage.removeItem(STORAGE_KEYS.HISTORY);
  localStorage.removeItem(STORAGE_KEYS.PERSONAL_BESTS);
  localStorage.removeItem(STORAGE_KEYS.STREAK);
  localStorage.removeItem(STORAGE_KEYS.DAILY_GOAL);
  localStorage.removeItem(STORAGE_KEYS.ACTIVE_TEST);
}
