import React, { useState } from 'react';
import {
  Trophy,
  Flame,
  Target,
  BarChart3,
  Zap,
  Clock,
  ArrowRight,
  Calendar,
  Sparkles,
  Award,
  TrendingUp,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
} from 'recharts';
import {
  DailyGoalProgress,
  OverallStats,
  PersonalBests,
  StreakInfo,
  TestResult
} from '../types';
import { formatTime } from '../utils/typingCalculations';
import { use3DCardTilt } from '../hooks/use3DCardTilt';
import { useAnimatedNumber } from '../hooks/useAnimatedNumber';

interface DashboardProps {
  stats: OverallStats;
  personalBests: PersonalBests;
  streak: StreakInfo;
  dailyGoal: DailyGoalProgress;
  recentHistory: TestResult[];
  onStartTest: () => void;
  onUpdateDailyGoal: (minutes: number) => void;
}

/** A 3D-tilting stat card */
function MetricCard({
  label,
  value,
  sub,
  icon: Icon,
  accentColor = 'var(--acc-bright)',
  style,
}: {
  label: string;
  value: string | number;
  sub?: string;
  icon?: React.FC<{ className?: string; style?: React.CSSProperties }>;
  accentColor?: string;
  style?: React.CSSProperties;
}) {
  const { cardRef, onMouseMove, onMouseLeave } = use3DCardTilt();
  return (
    <div
      ref={cardRef}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      className="card-premium rounded-2xl p-5 animate-float-up"
      style={style}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="stat-label">{label}</span>
        {Icon && (
          <Icon
            className="w-4 h-4"
            style={{ color: accentColor, opacity: 0.7 }}
          />
        )}
      </div>
      <span
        className="stat-number font-bold text-3xl leading-none block"
        style={{ color: accentColor }}
      >
        {value}
      </span>
      {sub && (
        <span className="text-[11px] mt-2 block" style={{ color: 'var(--txt-muted)' }}>
          {sub}
        </span>
      )}
    </div>
  );
}

export const Dashboard: React.FC<DashboardProps> = ({
  stats,
  personalBests,
  streak,
  dailyGoal,
  recentHistory,
  onStartTest,
  onUpdateDailyGoal
}) => {
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [customGoalInput, setCustomGoalInput] = useState(dailyGoal.goalMinutes.toString());

  const goalPercent = Math.min(
    100,
    Math.round((dailyGoal.minutesPracticed / (dailyGoal.goalMinutes || 10)) * 100)
  );

  const handleSaveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseInt(customGoalInput, 10);
    if (!isNaN(val) && val > 0 && val <= 180) {
      onUpdateDailyGoal(val);
      setIsEditingGoal(false);
    }
  };

  // Chart data from history (last 15 tests)
  const chartHistory = [...recentHistory].reverse().slice(-15);
  const wpmChartData = chartHistory.map((r, i) => ({
    test: `#${i + 1}`,
    wpm: r.wpm,
    accuracy: r.accuracy,
  }));

  const animTests  = useAnimatedNumber(stats.testsCompleted, 600);
  const animAvgWpm = useAnimatedNumber(stats.averageWpm, 700);

  return (
    <div className="w-full space-y-8 animate-fade-in select-none">

      {/* Hero Banner */}
      <div
        className="card-premium rounded-[24px] p-8 sm:p-10 relative overflow-hidden"
        style={{ boxShadow: '0 20px 60px rgba(0,0,0,0.4)' }}
      >
        {/* Ambient */}
        <div
          className="absolute top-0 right-0 w-96 h-96 rounded-full blur-3xl pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(124,95,255,0.12) 0%, transparent 70%)', transform: 'translate(30%,-30%)' }}
        />

        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
          <div className="max-w-xl">
            <div
              className="badge-acc mb-4 inline-flex"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Performance Analytics
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight font-display" style={{ color: 'var(--txt-primary)' }}>
              Your Typing Dashboard
            </h1>
            <p className="mt-2 leading-relaxed text-sm sm:text-base" style={{ color: 'var(--txt-secondary)' }}>
              Track consistency, personal records, and granular performance across all your sessions.
            </p>
          </div>

          <button
            onClick={onStartTest}
            id="dashboard-start-btn"
            className="btn-primary flex items-center gap-3 px-8 py-4 rounded-xl text-base font-bold"
          >
            <Zap className="w-5 h-5 fill-current" />
            Practice Now
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Daily Goal + Streak row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* Daily Goal */}
        <div
          className="card-premium rounded-[24px] p-6 sm:p-8"
          style={{ boxShadow: '0 8px 40px rgba(0,0,0,0.3)' }}
        >
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <div
                className="p-3 rounded-xl"
                style={{ background: 'var(--acc-dim)', border: '1px solid var(--acc-border)' }}
              >
                <Target className="w-5 h-5" style={{ color: 'var(--acc-bright)' }} />
              </div>
              <div>
                <h3 className="font-bold text-base" style={{ color: 'var(--txt-primary)' }}>Today&apos;s Goal</h3>
                <p className="text-xs" style={{ color: 'var(--txt-muted)' }}>
                  {dailyGoal.testsCompleted} session(s) completed
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsEditingGoal(!isEditingGoal)}
              className="text-xs font-semibold transition-colors hover:opacity-80"
              style={{ color: 'var(--acc-bright)' }}
            >
              {isEditingGoal ? 'Cancel' : 'Edit'}
            </button>
          </div>

          {isEditingGoal ? (
            <form onSubmit={handleSaveGoal} className="flex items-center gap-2 mb-4">
              <input
                type="number"
                min="1"
                max="180"
                value={customGoalInput}
                onChange={(e) => setCustomGoalInput(e.target.value)}
                className="rounded-xl px-3 py-1.5 text-sm w-24 focus:outline-none"
                style={{
                  background: 'rgba(0,0,0,0.5)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  color: 'var(--txt-primary)',
                }}
                onFocus={(e) => (e.target.style.borderColor = 'var(--acc-border)')}
                onBlur={(e)  => (e.target.style.borderColor = 'rgba(255,255,255,0.1)')}
              />
              <span className="text-xs" style={{ color: 'var(--txt-muted)' }}>min/day</span>
              <button type="submit" className="btn-primary px-3.5 py-1.5 rounded-xl text-xs font-bold">
                Save
              </button>
            </form>
          ) : (
            <div className="space-y-3">
              <div className="flex justify-between items-baseline text-sm">
                <span className="font-mono font-bold" style={{ color: 'var(--txt-secondary)' }}>
                  {dailyGoal.minutesPracticed} / {dailyGoal.goalMinutes} min
                </span>
                <span className="font-mono font-bold" style={{ color: 'var(--acc-bright)' }}>
                  {goalPercent}%
                </span>
              </div>
              <div className="progress-track" style={{ height: '8px' }}>
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: `${goalPercent}%`,
                    background: goalPercent >= 100
                      ? 'linear-gradient(90deg, var(--success) 0%, #34D399 100%)'
                      : 'linear-gradient(90deg, var(--acc) 0%, var(--acc2) 100%)',
                    boxShadow: '0 0 10px var(--acc-glow)',
                  }}
                />
              </div>
              <p className="text-xs" style={{ color: 'var(--txt-muted)' }}>
                {goalPercent >= 100
                  ? '✓ Daily target accomplished!'
                  : `${Math.max(0, Math.round((dailyGoal.goalMinutes - dailyGoal.minutesPracticed) * 10) / 10)} more minutes to reach your goal.`}
              </p>
            </div>
          )}
        </div>

        {/* Streak */}
        <div
          className="card-premium rounded-[24px] p-6 sm:p-8"
          style={{ boxShadow: '0 8px 40px rgba(0,0,0,0.3)' }}
        >
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <div
                className="p-3 rounded-xl"
                style={{ background: 'rgba(242, 125, 38, 0.1)', border: '1px solid rgba(242, 125, 38, 0.25)' }}
              >
                <Flame className="w-5 h-5" style={{ color: '#F27D26' }} />
              </div>
              <div>
                <h3 className="font-bold text-base" style={{ color: 'var(--txt-primary)' }}>Practice Streak</h3>
                <p className="text-xs" style={{ color: 'var(--txt-muted)' }}>Consistency builds speed</p>
              </div>
            </div>
            <div className="text-right">
              <span className="font-mono font-bold text-3xl block" style={{ color: '#F27D26' }}>
                {streak.currentStreak}
              </span>
              <span className="text-xs" style={{ color: 'var(--txt-muted)' }}>Day Streak</span>
            </div>
          </div>

          <div
            className="flex items-center justify-between rounded-xl p-3.5"
            style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.04)' }}
          >
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" style={{ color: 'var(--txt-muted)' }} />
              <span className="text-xs" style={{ color: 'var(--txt-secondary)' }}>All-time longest:</span>
            </div>
            <span className="font-mono font-bold text-sm" style={{ color: 'var(--txt-primary)' }}>
              {streak.bestStreak} days
            </span>
          </div>
        </div>
      </div>

      {/* Overall Stats Cards */}
      <div>
        <h2 className="text-base font-bold mb-4 flex items-center gap-2" style={{ color: 'var(--txt-primary)' }}>
          <BarChart3 className="w-4 h-4" style={{ color: 'var(--acc-bright)' }} />
          Overall Statistics
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <MetricCard
            label="Tests Completed"
            value={animTests}
            sub={`${Math.round(stats.totalTimePracticedSeconds / 60)} min practiced`}
            icon={Award}
            accentColor="var(--txt-primary)"
          />
          <MetricCard
            label="Average Speed"
            value={`${animAvgWpm}`}
            sub="words per minute"
            icon={Zap}
            accentColor="var(--acc-bright)"
          />
          <MetricCard
            label="Avg Accuracy"
            value={`${stats.averageAccuracy}%`}
            sub="Target: >95%"
            icon={Target}
            accentColor={stats.averageAccuracy >= 95 ? 'var(--success)' : '#F59E0B'}
          />
          <MetricCard
            label="Total Typed"
            value={stats.totalWordsTyped.toLocaleString()}
            sub={`${stats.totalCharactersTyped.toLocaleString()} chars`}
            icon={TrendingUp}
            accentColor="#818CF8"
          />
        </div>
      </div>

      {/* WPM Over Time Chart */}
      {wpmChartData.length > 1 && (
        <div
          className="card-premium rounded-[24px] p-6"
          style={{ boxShadow: '0 8px 40px rgba(0,0,0,0.3)' }}
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold flex items-center gap-2" style={{ color: 'var(--txt-primary)' }}>
                <TrendingUp className="w-4 h-4" style={{ color: 'var(--acc-bright)' }} />
                WPM Over Time
              </h3>
              <p className="text-xs mt-0.5" style={{ color: 'var(--txt-muted)' }}>
                Last {wpmChartData.length} sessions
              </p>
            </div>
          </div>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={wpmChartData} margin={{ top: 5, right: 10, left: -30, bottom: 0 }}>
                <defs>
                  <linearGradient id="wpmGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#7C5FFF" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#7C5FFF" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="accGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#22D3EE" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#22D3EE" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis
                  dataKey="test"
                  stroke="transparent"
                  tick={{ fill: 'var(--txt-muted)', fontSize: 10 }}
                />
                <YAxis
                  stroke="transparent"
                  tick={{ fill: 'var(--txt-muted)', fontSize: 10 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--glass-border)',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: 'var(--txt-primary)',
                    boxShadow: '0 8px 30px rgba(0,0,0,0.5)',
                  }}
                  labelStyle={{ color: 'var(--txt-secondary)' }}
                />
                <Area
                  type="monotone"
                  dataKey="wpm"
                  name="WPM"
                  stroke="#7C5FFF"
                  strokeWidth={2.5}
                  fill="url(#wpmGradient)"
                  dot={false}
                  activeDot={{ r: 5, fill: '#7C5FFF' }}
                />
                <Area
                  type="monotone"
                  dataKey="accuracy"
                  name="Accuracy %"
                  stroke="#22D3EE"
                  strokeWidth={1.5}
                  fill="url(#accGradient)"
                  dot={false}
                  activeDot={{ r: 4, fill: '#22D3EE' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Personal Records */}
      <div>
        <h2 className="text-base font-bold mb-4 flex items-center gap-2" style={{ color: 'var(--txt-primary)' }}>
          <Trophy className="w-4 h-4" style={{ color: 'var(--acc-bright)' }} />
          Personal Records
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          <MetricCard
            label="🏆 Top WPM"
            value={personalBests.highestWpm}
            sub="All-time record"
            accentColor="#F59E0B"
            style={{ borderColor: 'rgba(245,158,11,0.2)', background: 'rgba(245,158,11,0.05)' }}
          />
          <MetricCard
            label="🎯 Best Accuracy"
            value={`${personalBests.bestAccuracy}%`}
            sub="High precision"
            accentColor="#10B981"
            style={{ borderColor: 'rgba(16,185,129,0.2)', background: 'rgba(16,185,129,0.05)' }}
          />
          <MetricCard
            label="⚡ 1 Minute"
            value={`${personalBests.best1MinWpm}`}
            sub="WPM benchmark"
            icon={Clock}
          />
          <MetricCard
            label="⏱ 2 Minutes"
            value={`${personalBests.best2MinWpm}`}
            sub="Endurance"
            icon={Clock}
          />
          <MetricCard
            label="🌱 Best Easy"
            value={`${personalBests.bestEasyWpm}`}
            sub="WPM"
            accentColor="#10B981"
          />
          <MetricCard
            label="⚖️ Best Normal"
            value={`${personalBests.bestMediumWpm}`}
            sub="WPM"
            accentColor="var(--acc-bright)"
          />
          <MetricCard
            label="🔥 Best Hard"
            value={`${personalBests.bestHardWpm}`}
            sub="WPM"
            accentColor="#F43F5E"
          />
          <MetricCard
            label="⏱ 5 Minutes"
            value={`${personalBests.best5MinWpm}`}
            sub="WPM"
            accentColor="#818CF8"
          />
        </div>
      </div>

      {/* Recent Sessions Table */}
      {recentHistory.length > 0 && (
        <div>
          <h2 className="text-base font-bold mb-4 flex items-center gap-2" style={{ color: 'var(--txt-primary)' }}>
            <Clock className="w-4 h-4" style={{ color: 'var(--acc-bright)' }} />
            Recent Sessions
          </h2>
          <div
            className="rounded-2xl overflow-hidden"
            style={{
              border: '1px solid var(--glass-border)',
              boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
            }}
          >
            <table className="w-full text-left text-xs sm:text-sm">
              <thead
                className="text-[10px] uppercase tracking-wider border-b"
                style={{
                  background: 'rgba(0,0,0,0.4)',
                  color: 'var(--txt-muted)',
                  borderColor: 'rgba(255,255,255,0.04)',
                }}
              >
                <tr>
                  {['Date', 'Speed', 'Accuracy', 'Mode', 'Difficulty'].map((h) => (
                    <th key={h} className="px-5 py-3.5">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody
                className="divide-y"
                style={{ divideColor: 'rgba(255,255,255,0.03)' } as React.CSSProperties}
              >
                {recentHistory.slice(0, 5).map((item) => (
                  <tr
                    key={item.id}
                    className="transition-colors"
                    style={{ borderColor: 'rgba(255,255,255,0.03)' }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.02)')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  >
                    <td className="px-5 py-4 whitespace-nowrap" style={{ color: 'var(--txt-muted)' }}>
                      {new Date(item.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="px-5 py-4 font-mono font-bold" style={{ color: 'var(--acc-bright)' }}>
                      {item.wpm} WPM
                    </td>
                    <td className="px-5 py-4 font-mono font-bold" style={{ color: 'var(--txt-primary)' }}>
                      {item.accuracy}%
                    </td>
                    <td className="px-5 py-4 capitalize" style={{ color: 'var(--txt-secondary)' }}>
                      {item.mode === 'time' ? `${item.duration}s` : `${item.targetWordCount || item.words.total}w`}
                    </td>
                    <td className="px-5 py-4 capitalize">
                      <span
                        className="px-2.5 py-1 rounded-lg text-xs font-semibold"
                        style={{
                          background: item.difficulty === 'easy'
                            ? 'rgba(16,185,129,0.1)' : item.difficulty === 'medium'
                            ? 'var(--acc-dim)' : 'rgba(244,63,94,0.1)',
                          color: item.difficulty === 'easy'
                            ? '#10B981' : item.difficulty === 'medium'
                            ? 'var(--acc-bright)' : '#F43F5E',
                          border: `1px solid ${item.difficulty === 'easy'
                            ? 'rgba(16,185,129,0.2)' : item.difficulty === 'medium'
                            ? 'var(--acc-border)' : 'rgba(244,63,94,0.2)'}`,
                        }}
                      >
                        {item.difficulty}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
