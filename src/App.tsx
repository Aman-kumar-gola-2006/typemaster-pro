import React, { Suspense, lazy, useState, useEffect, useCallback } from 'react';
import {
  DailyGoalProgress,
  OverallStats,
  PersonalBests,
  StreakInfo,
  TestCategory,
  TestDifficulty,
  TestMode,
  TestResult,
  UserSettings
} from './types';
import {
  clearHistory,
  DEFAULT_SETTINGS,
  deleteTestResult,
  getDailyGoalProgress,
  getOverallStats,
  getPersonalBests,
  getStreak,
  getTestHistory,
  loadSettings,
  resetAllData,
  saveSettings,
  saveTestResult,
} from './utils/storage';
import { Header } from './components/Header';
import { TestSetup } from './components/TestSetup';
import { TypingTest } from './components/TypingTest';
import { ResultScreen } from './components/ResultScreen';
import { KeyboardShortcutsModal } from './components/KeyboardShortcutsModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import ThreeBackground from './components/ThreeBackground';

const Dashboard = lazy(() => import('./components/Dashboard').then(m => ({ default: m.Dashboard })));
const History   = lazy(() => import('./components/History').then(m => ({ default: m.History })));
const Settings  = lazy(() => import('./components/Settings').then(m => ({ default: m.Settings })));

function TabSkeleton() {
  return (
    <div className="w-full space-y-4 animate-pulse">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="rounded-2xl h-32"
          style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}
        />
      ))}
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState<'test' | 'dashboard' | 'history' | 'settings'>('test');
  const [settings, setSettings] = useState<UserSettings>(() => loadSettings());
  const [streak, setStreak]     = useState<StreakInfo>(() => getStreak());
  const [dailyGoal, setDailyGoal] = useState<DailyGoalProgress>(() => getDailyGoalProgress(loadSettings().dailyGoalMinutes));
  const [history, setHistory]   = useState<TestResult[]>(() => getTestHistory());
  const [personalBests, setPersonalBests] = useState<PersonalBests>(() => getPersonalBests());
  const [overallStats, setOverallStats]   = useState<OverallStats>(() => getOverallStats());

  const [mode, setMode]           = useState<TestMode>(() => settings.defaultMode || 'time');
  const [duration, setDuration]   = useState<number>(() => settings.defaultDuration || 60);
  const [wordCount, setWordCount] = useState<number>(() => settings.defaultWordCount || 25);
  const [difficulty, setDifficulty] = useState<TestDifficulty>(() => settings.defaultDifficulty || 'medium');
  const [category, setCategory]   = useState<TestCategory>(() => settings.defaultCategory || 'sentences');

  const [activeResult, setActiveResult] = useState<TestResult | null>(null);
  const [testSessionKey, setTestSessionKey] = useState<number>(0);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState<boolean>(false);

  useEffect(() => {
    const root = document.documentElement;
    const isDark =
      settings.theme === 'dark' ||
      (settings.theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);

    if (isDark) {
      root.classList.add('dark');
      root.classList.remove('light');
      document.body.style.backgroundColor = '#08090D';
      document.body.style.color = '#F0F2FF';
    } else {
      root.classList.remove('dark');
      root.classList.add('light');
      document.body.style.backgroundColor = '#F4F6FB';
      document.body.style.color = '#0F1225';
    }
  }, [settings.theme]);

  const handleUpdateSettings = (newPartial: Partial<UserSettings>) => {
    const updated = { ...settings, ...newPartial };
    setSettings(updated);
    saveSettings(updated);
    if (newPartial.dailyGoalMinutes !== undefined) {
      setDailyGoal(getDailyGoalProgress(newPartial.dailyGoalMinutes));
    }
  };

  const handleCompleteTest = useCallback((rawResult: TestResult) => {
    const { isNewBestWpm, isNewBestAccuracy, history: newHistory, personalBests: newPb } = saveTestResult(rawResult);

    const enrichedResult: TestResult = {
      ...rawResult,
      isPersonalBest: isNewBestWpm || isNewBestAccuracy
    };

    setActiveResult(enrichedResult);
    setHistory(newHistory);
    setPersonalBests(newPb);
    setStreak(getStreak());
    setDailyGoal(getDailyGoalProgress(settings.dailyGoalMinutes));
    setOverallStats(getOverallStats());
  }, [settings.dailyGoalMinutes]);

  const handleTryAgain = () => {
    setActiveResult(null);
    setTestSessionKey((prev) => prev + 1);
    setActiveTab('test');
  };

  const handleNewTest = () => {
    setActiveResult(null);
    setTestSessionKey((prev) => prev + 1);
    setActiveTab('test');
  };

  const handleStartFreshTest = () => {
    setActiveResult(null);
    setTestSessionKey((prev) => prev + 1);
  };

  const handleDeleteResult = (id: string) => {
    const updated = deleteTestResult(id);
    setHistory(updated);
    setOverallStats(getOverallStats());
    setPersonalBests(getPersonalBests());
  };

  const handleClearAllHistory = () => {
    clearHistory();
    setHistory([]);
    setOverallStats(getOverallStats());
    setPersonalBests(getPersonalBests());
  };

  const handleResetAllData = () => {
    resetAllData();
    setSettings(DEFAULT_SETTINGS);
    setHistory([]);
    setStreak({ currentStreak: 0, bestStreak: 0, lastActiveDate: '', activeDays: [] });
    setDailyGoal({ date: new Date().toISOString().split('T')[0], minutesPracticed: 0, testsCompleted: 0, goalMinutes: 10 });
    setPersonalBests({
      highestWpm: 0, bestAccuracy: 0, best1MinWpm: 0,
      best2MinWpm: 0, best5MinWpm: 0, bestEasyWpm: 0,
      bestMediumWpm: 0, bestHardWpm: 0
    });
    setOverallStats(getOverallStats());
    setActiveResult(null);
    setTestSessionKey((prev) => prev + 1);
  };

  const effects3DEnabled = settings.effects3DEnabled ?? true;
  const performanceMode  = settings.performanceMode  ?? 'balanced';

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col relative" style={{ zIndex: 1 }}>
        <div className="ambient-top"          aria-hidden="true" />
        <div className="ambient-bottom-right" aria-hidden="true" />
        <div className="ambient-bottom-left"  aria-hidden="true" />

        <ThreeBackground enabled={effects3DEnabled} performanceMode={performanceMode} />

        <Header
          activeTab={activeTab}
          setActiveTab={(tab) => setActiveTab(tab)}
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          streak={streak}
          dailyGoal={dailyGoal}
          onOpenShortcuts={() => setIsShortcutsOpen(true)}
        />

        <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 w-full flex-grow flex flex-col items-center">
          {activeTab === 'test' && (
            <div className="w-full max-w-4xl space-y-6">
              {activeResult ? (
                <ResultScreen
                  result={activeResult}
                  onTryAgain={handleTryAgain}
                  onNewTest={handleNewTest}
                />
              ) : (
                <>
                  <TestSetup
                    mode={mode}
                    setMode={setMode}
                    duration={duration}
                    setDuration={setDuration}
                    wordCount={wordCount}
                    setWordCount={setWordCount}
                    difficulty={difficulty}
                    setDifficulty={setDifficulty}
                    category={category}
                    setCategory={setCategory}
                    onStartFreshTest={handleStartFreshTest}
                  />
                  <TypingTest
                    key={`test_key_${testSessionKey}_${mode}_${duration}_${wordCount}_${difficulty}_${category}`}
                    mode={mode}
                    duration={duration}
                    wordCount={wordCount}
                    difficulty={difficulty}
                    category={category}
                    settings={settings}
                    onCompleteTest={handleCompleteTest}
                    onOpenShortcuts={() => setIsShortcutsOpen(true)}
                    onResetTestSetup={handleNewTest}
                  />
                </>
              )}
            </div>
          )}

          <Suspense fallback={<TabSkeleton />}>
            {activeTab === 'dashboard' && (
              <Dashboard
                stats={overallStats}
                personalBests={personalBests}
                streak={streak}
                dailyGoal={dailyGoal}
                recentHistory={history}
                onStartTest={() => { setActiveResult(null); setActiveTab('test'); }}
                onUpdateDailyGoal={(minutes) => handleUpdateSettings({ dailyGoalMinutes: minutes })}
              />
            )}

            {activeTab === 'history' && (
              <History
                history={history}
                onDeleteResult={handleDeleteResult}
                onClearAllHistory={handleClearAllHistory}
                onStartNewTest={() => { setActiveResult(null); setActiveTab('test'); }}
              />
            )}

            {activeTab === 'settings' && (
              <Settings
                settings={settings}
                onUpdateSettings={handleUpdateSettings}
                onResetAllData={handleResetAllData}
              />
            )}
          </Suspense>
        </main>

        <footer
          className="relative z-10 w-full py-4 text-xs mt-8"
          style={{
            borderTop: '1px solid rgba(255,255,255,0.05)',
            background: 'rgba(8,9,13,0.6)',
            backdropFilter: 'blur(12px)',
            color: 'var(--txt-muted)',
          }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-sm" style={{ color: 'var(--txt-secondary)' }}>
                TypeMaster
              </span>
              <span style={{ color: 'rgba(255,255,255,0.15)' }}>·</span>
              <span>Premium Typing Platform</span>
            </div>
            <div className="flex items-center gap-1 text-[11px]">
              <span>Press</span>
              <kbd
                className="px-1.5 py-0.5 rounded font-mono"
                style={{
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  color: 'var(--txt-secondary)',
                }}
              >
                Tab
              </kbd>
              <span>to restart anytime</span>
            </div>
          </div>
        </footer>

        <KeyboardShortcutsModal
          isOpen={isShortcutsOpen}
          onClose={() => setIsShortcutsOpen(false)}
        />
      </div>
    </ErrorBoundary>
  );
}
