import React, { useEffect, useState, useRef } from 'react';
import {
  Trophy,
  RotateCcw,
  PlusCircle,
  Share2,
  Download,
  CheckCircle2,
  Sparkles,
  Zap,
  Target,
  Clock,
  AlertTriangle,
  Hash,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  ReferenceLine,
} from 'recharts';
import { TestResult } from '../types';
import { formatTime } from '../utils/typingCalculations';
import { exportHistoryAsCSV } from '../utils/storage';
import { useAnimatedNumber } from '../hooks/useAnimatedNumber';
import { use3DCardTilt } from '../hooks/use3DCardTilt';

interface ResultScreenProps {
  result: TestResult;
  onTryAgain: () => void;
  onNewTest: () => void;
}

/** Animated WPM ring */
function WpmRing({ wpm, maxWpm = 120 }: { wpm: number; maxWpm?: number }) {
  const RADIUS = 54;
  const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
  const progress = Math.min(wpm / maxWpm, 1);
  const offset = CIRCUMFERENCE * (1 - progress);

  const color =
    wpm >= 91 ? '#10B981'
    : wpm >= 71 ? '#7C5FFF'
    : wpm >= 51 ? '#22D3EE'
    : '#F59E0B';

  return (
    <div className="relative flex items-center justify-center">
      <svg width="140" height="140" viewBox="0 0 140 140">
        <circle
          cx="70" cy="70" r={RADIUS}
          fill="none"
          stroke="rgba(255,255,255,0.04)"
          strokeWidth="10"
        />
        <circle
          cx="70" cy="70" r={RADIUS}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={offset}
          transform="rotate(-90 70 70)"
          style={{
            transition: 'stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1)',
            filter: `drop-shadow(0 0 8px ${color}80)`,
          }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span
          className="stat-number font-bold leading-none"
          style={{ fontSize: '2.5rem', color }}
        >
          {wpm}
        </span>
        <span className="stat-label mt-1">WPM</span>
      </div>
    </div>
  );
}

/** Small stat card with 3D tilt */
function StatCard({
  label,
  value,
  sub,
  accent = false,
}: {
  label: string;
  value: string | number;
  sub?: string;
  accent?: boolean;
}) {
  const { cardRef, onMouseMove, onMouseLeave } = use3DCardTilt();
  return (
    <div
      ref={cardRef}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      className="card-premium rounded-2xl p-4 flex flex-col animate-float-up"
      style={accent ? { borderColor: 'var(--acc-border)', background: 'var(--acc-dim)' } : {}}
    >
      <span className="stat-label">{label}</span>
      <span
        className="stat-number font-bold text-xl mt-1"
        style={{ color: accent ? 'var(--acc-bright)' : 'var(--txt-primary)' }}
      >
        {value}
      </span>
      {sub && (
        <span className="text-[11px] mt-0.5" style={{ color: 'var(--txt-muted)' }}>
          {sub}
        </span>
      )}
    </div>
  );
}

export const ResultScreen: React.FC<ResultScreenProps> = ({
  result,
  onTryAgain,
  onNewTest,
}) => {
  const [copiedToast, setCopiedToast] = useState(false);

  const animWpm      = useAnimatedNumber(result.wpm,      800);
  const animAccuracy = useAnimatedNumber(result.accuracy, 900);

  // Personal best confetti — premium subtle effect
  useEffect(() => {
    if (result.isPersonalBest || result.wpm >= 60) {
      try {
        // Premium subtle confetti: small particles, low count
        confetti({
          particleCount: result.isPersonalBest ? 100 : 50,
          spread: 60,
          startVelocity: 25,
          gravity: 0.8,
          ticks: 200,
          colors: ['#7C5FFF', '#9D85FF', '#22D3EE', '#FFFFFF', '#B8A7FF'],
          origin: { y: 0.55 },
          scalar: 0.8,
          shapes: ['circle'],
        });
      } catch {
        // ignore
      }
    }
  }, [result.isPersonalBest, result.wpm]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); onTryAgain(); }
      else if (e.key === 'Escape') { e.preventDefault(); onNewTest(); }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onTryAgain, onNewTest]);

  const handleShare = async () => {
    const shareText = `⚡ ${result.wpm} WPM · ${result.accuracy}% accuracy · ${result.difficulty} mode on TypeMaster!`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'TypeMaster Result', text: shareText, url: window.location.href });
        return;
      } catch { /* fallback */ }
    }
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(shareText);
      setCopiedToast(true);
      setTimeout(() => setCopiedToast(false), 2500);
    }
  };

  // Rating glow color
  const ratingColors: Record<string, string> = {
    Master:   '#F59E0B',
    Expert:   '#10B981',
    Fast:     '#7C5FFF',
    Good:     '#22D3EE',
    Average:  '#818CF8',
    Novice:   '#F97316',
    Beginner: '#94A3B8',
  };
  const ratingColor = ratingColors[result.rating.tier] || '#7C5FFF';

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 animate-fade-in select-none">

      {/* Copied Toast */}
      {copiedToast && (
        <div
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2 text-sm font-semibold px-4 py-2.5 rounded-xl animate-scale-in"
          style={{
            background: 'var(--bg-elevated)',
            border: '1px solid var(--acc-border)',
            color: 'var(--acc-bright)',
            boxShadow: '0 8px 30px rgba(0,0,0,0.5)',
          }}
        >
          <CheckCircle2 className="w-4 h-4" />
          Result copied to clipboard!
        </div>
      )}

      {/* Hero Card */}
      <div
        className="card-premium rounded-[24px] p-6 sm:p-10 relative overflow-hidden"
        style={{ boxShadow: '0 20px 60px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.05)' }}
      >
        {/* Ambient glow */}
        <div
          className="absolute top-0 right-0 w-80 h-80 rounded-full blur-3xl pointer-events-none"
          style={{ background: `radial-gradient(circle, ${ratingColor}18 0%, transparent 70%)`, transform: 'translate(30%, -30%)' }}
        />

        {/* Personal Best Banner */}
        {result.isPersonalBest && (
          <div
            className="mb-6 inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest animate-scale-in"
            style={{
              background: 'rgba(245, 158, 11, 0.1)',
              border: '1px solid rgba(245, 158, 11, 0.35)',
              color: '#F59E0B',
              boxShadow: '0 0 20px rgba(245, 158, 11, 0.15)',
            }}
          >
            <Trophy className="w-4 h-4" />
            <span>New Personal Best!</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center relative z-10">

          {/* WPM Ring */}
          <div
            className="flex flex-col items-start gap-4 md:border-r"
            style={{ borderColor: 'rgba(255,255,255,0.06)' }}
          >
            <div>
              <span className="stat-label block mb-3">Net Typing Speed</span>
              <WpmRing wpm={result.wpm} maxWpm={130} />
            </div>
            <div
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold"
              style={{
                background: `${ratingColor}18`,
                border: `1px solid ${ratingColor}40`,
                color: ratingColor,
              }}
            >
              <Zap className="w-3.5 h-3.5" />
              {result.rating.title}
            </div>
          </div>

          {/* Accuracy */}
          <div
            className="flex flex-col md:border-r"
            style={{ borderColor: 'rgba(255,255,255,0.06)' }}
          >
            <span className="stat-label block mb-2">Accuracy</span>
            <div
              className="stat-number font-bold leading-none"
              style={{ fontSize: 'clamp(3rem, 6vw, 4.5rem)', color: 'var(--txt-primary)' }}
            >
              {animAccuracy}
              <span style={{ fontSize: '2rem', color: 'var(--txt-muted)' }}>%</span>
            </div>
            {/* Accuracy Bar */}
            <div
              className="mt-4 w-full rounded-full overflow-hidden"
              style={{ height: '6px', background: 'rgba(255,255,255,0.06)' }}
            >
              <div
                className="h-full rounded-full"
                style={{
                  width: `${result.accuracy}%`,
                  background: result.accuracy >= 95
                    ? 'linear-gradient(90deg, var(--success) 0%, #34D399 100%)'
                    : result.accuracy >= 80
                    ? 'linear-gradient(90deg, #F59E0B 0%, #FCD34D 100%)'
                    : 'linear-gradient(90deg, #F43F5E 0%, #FB7185 100%)',
                  transition: 'width 1.2s cubic-bezier(0.4,0,0.2,1)',
                  boxShadow: '0 0 8px rgba(124,95,255,0.3)',
                }}
              />
            </div>
            <p className="text-xs mt-2" style={{ color: 'var(--txt-muted)' }}>
              {result.characters.correct} correct · {result.characters.incorrect} errors
            </p>
          </div>

          {/* Insight */}
          <div className="flex flex-col justify-center">
            <h4 className="text-sm font-bold flex items-center gap-2 mb-2" style={{ color: 'var(--txt-primary)' }}>
              <Sparkles className="w-4 h-4" style={{ color: 'var(--acc-bright)' }} />
              Performance Insight
            </h4>
            <p className="text-xs leading-relaxed mb-4" style={{ color: 'var(--txt-secondary)' }}>
              {result.rating.description}
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                { label: 'Net WPM',   value: `${result.netWpm}` },
                { label: 'Gross WPM', value: `${result.grossWpm}` },
                { label: 'Time',      value: formatTime(result.elapsedSeconds) },
              ].map((item) => (
                <span
                  key={item.label}
                  className="text-[11px] px-2.5 py-1 rounded-lg font-mono"
                  style={{
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.06)',
                    color: 'var(--txt-secondary)',
                  }}
                >
                  {item.label}: {item.value}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Performance Graph */}
      {result.timeSeriesData && result.timeSeriesData.length > 1 && (
        <div
          className="card-premium rounded-[24px] p-6"
          style={{ boxShadow: '0 8px 40px rgba(0,0,0,0.4)' }}
        >
          <div className="mb-4">
            <h3 className="text-base font-bold flex items-center gap-2" style={{ color: 'var(--txt-primary)' }}>
              <Target className="w-4 h-4" style={{ color: 'var(--acc-bright)' }} />
              Performance Timeline
            </h3>
            <p className="text-xs mt-0.5" style={{ color: 'var(--txt-muted)' }}>
              Speed (WPM) and Accuracy (%) throughout the session
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={result.timeSeriesData} margin={{ top: 10, right: 20, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis
                  dataKey="second"
                  stroke="rgba(255,255,255,0.2)"
                  tickFormatter={(sec) => `${sec}s`}
                  fontSize={10}
                  tick={{ fill: 'var(--txt-muted)' }}
                />
                <YAxis
                  stroke="rgba(255,255,255,0.2)"
                  fontSize={10}
                  tick={{ fill: 'var(--txt-muted)' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--glass-border)',
                    borderRadius: '12px',
                    color: 'var(--txt-primary)',
                    fontSize: '12px',
                    boxShadow: '0 8px 30px rgba(0,0,0,0.5)',
                  }}
                  labelStyle={{ color: 'var(--txt-secondary)', marginBottom: '4px' }}
                />
                <Legend
                  wrapperStyle={{ fontSize: '11px', paddingTop: '8px', color: 'var(--txt-muted)' }}
                />
                <Line
                  type="monotone"
                  dataKey="wpm"
                  name="WPM"
                  stroke="#7C5FFF"
                  strokeWidth={2.5}
                  dot={false}
                  activeDot={{ r: 5, fill: '#7C5FFF' }}
                />
                <Line
                  type="monotone"
                  dataKey="accuracy"
                  name="Accuracy %"
                  stroke="#22D3EE"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4, fill: '#22D3EE' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Stat Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 result-card-stagger">
        <StatCard
          label="Characters"
          value={result.characters.total}
          sub={`${result.characters.correct}✓ · ${result.characters.incorrect}✗`}
        />
        <StatCard
          label="Errors"
          value={result.characters.incorrect}
          sub={`${result.characters.incorrectSpaces} space errors`}
          accent={result.characters.incorrect > 0}
        />
        <StatCard
          label="Words"
          value={result.words.total}
          sub={`${result.words.correct} perfect words`}
        />
        <StatCard
          label="Mode"
          value={result.mode}
          sub={result.category}
        />
        <StatCard
          label="Difficulty"
          value={result.difficulty}
          sub={`${result.duration}s target`}
        />
        <StatCard
          label="Time"
          value={formatTime(result.elapsedSeconds)}
          sub={new Date(result.date).toLocaleDateString()}
        />
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-3">
          <button
            id="result-try-again-btn"
            onClick={onTryAgain}
            className="btn-primary flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold group"
          >
            <RotateCcw className="w-4 h-4 group-hover:-rotate-90 transition-transform duration-300" />
            Try Again
            <kbd className="ml-1 px-1.5 py-0.5 bg-black/20 rounded text-[10px] font-mono">Enter</kbd>
          </button>

          <button
            id="result-new-test-btn"
            onClick={onNewTest}
            className="btn-secondary flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold"
            style={{ color: 'var(--txt-secondary)' }}
          >
            <PlusCircle className="w-4 h-4" />
            New Setup
            <kbd className="ml-1 px-1.5 py-0.5 rounded text-[10px] font-mono" style={{ background: 'rgba(0,0,0,0.4)', color: 'var(--txt-muted)' }}>Esc</kbd>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            id="result-share-btn"
            onClick={handleShare}
            className="btn-secondary flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold"
            style={{ color: 'var(--txt-secondary)' }}
          >
            <Share2 className="w-4 h-4" style={{ color: 'var(--acc-bright)' }} />
            Share
          </button>

          <button
            id="result-export-csv-btn"
            onClick={exportHistoryAsCSV}
            className="btn-secondary flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold"
            style={{ color: 'var(--txt-secondary)' }}
          >
            <Download className="w-4 h-4" style={{ color: 'var(--acc-bright)' }} />
            <span className="hidden sm:inline">Export CSV</span>
          </button>
        </div>
      </div>
    </div>
  );
};
