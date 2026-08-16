import React, { useEffect, useRef } from 'react';
import { formatTime } from '../utils/typingCalculations';
import { TestMode } from '../types';
import { useAnimatedNumber } from '../hooks/useAnimatedNumber';

interface StatsBarProps {
  mode: TestMode;
  timeLeft: number;
  timeElapsed: number;
  totalDuration: number;
  wpm: number;
  accuracy: number;
  totalCharacters: number;
  correctCharacters: number;
  errors: number;
  wordsCompleted: number;
  targetWordCount?: number;
  isActive: boolean;
  showLiveWpm?: boolean;
  showLiveAccuracy?: boolean;
}

export const StatsBar: React.FC<StatsBarProps> = ({
  mode,
  timeLeft,
  timeElapsed,
  totalDuration,
  wpm,
  accuracy,
  totalCharacters,
  correctCharacters,
  errors,
  wordsCompleted,
  targetWordCount,
  isActive,
  showLiveWpm = true,
  showLiveAccuracy = true,
}) => {
  const displayTime = mode === 'time' ? timeLeft : timeElapsed;
  const progressPercent =
    mode === 'time'
      ? Math.max(0, Math.min(100, ((totalDuration - timeLeft) / totalDuration) * 100))
      : targetWordCount
      ? Math.max(0, Math.min(100, (wordsCompleted / targetWordCount) * 100))
      : 0;

  // Animated numbers
  const animWpm      = useAnimatedNumber(showLiveWpm ? (isActive || totalCharacters > 0 ? wpm : 0) : 0, 400);
  const animAccuracy = useAnimatedNumber(showLiveAccuracy ? (totalCharacters > 0 ? accuracy : 100) : 100, 400);
  const animErrors   = useAnimatedNumber(errors, 300);

  // Detect when time is critically low (≤10s)
  const isLow = mode === 'time' && timeLeft <= 10 && isActive;

  // Pop animation ref on WPM change
  const wpmRef = useRef<HTMLDivElement>(null);
  const prevWpm = useRef(wpm);
  useEffect(() => {
    if (wpm !== prevWpm.current && wpmRef.current && isActive) {
      wpmRef.current.classList.remove('animate-number-pop');
      void wpmRef.current.offsetWidth; // reflow
      wpmRef.current.classList.add('animate-number-pop');
    }
    prevWpm.current = wpm;
  }, [wpm, isActive]);

  // SVG timer ring
  const RADIUS = 22;
  const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
  const ringProgress =
    mode === 'time'
      ? Math.max(0, Math.min(1, timeLeft / totalDuration))
      : targetWordCount
      ? Math.max(0, Math.min(1, 1 - wordsCompleted / targetWordCount))
      : 1;
  const strokeDashoffset = CIRCUMFERENCE * (1 - ringProgress);

  const timerColor = isLow
    ? '#F43F5E'
    : mode === 'time'
    ? '#7C5FFF'
    : '#22D3EE';

  return (
    <div className="w-full max-w-4xl mx-auto space-y-4 select-none">

      {/* Progress Line */}
      <div className="progress-track">
        <div
          className="progress-fill"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-8 items-end px-1" id="stats-grid">

        {/* 1. WPM */}
        <div className="flex flex-col">
          <div
            ref={wpmRef}
            className="stat-number font-bold leading-none tracking-tight"
            style={{
              fontSize: 'clamp(2.5rem, 5vw, 3.75rem)',
              color: showLiveWpm ? 'var(--acc-bright)' : 'var(--txt-muted)',
            }}
          >
            {showLiveWpm ? (isActive || totalCharacters > 0 ? animWpm : '--') : '•••'}
          </div>
          <span className="stat-label mt-2">Net WPM</span>
        </div>

        {/* 2. Accuracy */}
        <div className="flex flex-col">
          <div
            className="stat-number font-bold leading-none tracking-tight"
            style={{
              fontSize: 'clamp(2.5rem, 5vw, 3.75rem)',
              color: showLiveAccuracy
                ? animAccuracy >= 95
                  ? 'var(--txt-primary)'
                  : animAccuracy >= 80
                  ? '#F59E0B'
                  : '#F43F5E'
                : 'var(--txt-muted)',
            }}
          >
            {showLiveAccuracy ? (
              <>
                {totalCharacters > 0 ? animAccuracy : 100}
                <span style={{ fontSize: '1.5rem', color: 'var(--txt-muted)', marginLeft: '2px' }}>%</span>
              </>
            ) : '•••'}
          </div>
          <span className="stat-label mt-2">Accuracy</span>
        </div>

        {/* 3. Timer with Ring */}
        <div className="flex flex-col">
          <div className="flex items-center gap-3">
            {/* SVG Ring */}
            <svg width="56" height="56" viewBox="0 0 56 56" className="flex-shrink-0">
              <circle
                cx="28" cy="28" r={RADIUS}
                fill="none"
                stroke="rgba(255,255,255,0.06)"
                strokeWidth="4"
              />
              <circle
                cx="28" cy="28" r={RADIUS}
                fill="none"
                stroke={timerColor}
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={CIRCUMFERENCE}
                strokeDashoffset={strokeDashoffset}
                transform="rotate(-90 28 28)"
                style={{
                  transition: 'stroke-dashoffset 0.9s cubic-bezier(0.4,0,0.2,1), stroke 0.3s ease',
                  filter: `drop-shadow(0 0 6px ${timerColor}60)`,
                }}
              />
            </svg>
            <div className="flex flex-col">
              <div
                className="stat-number font-bold leading-none"
                style={{
                  fontSize: 'clamp(1.6rem, 3vw, 2.25rem)',
                  color: isLow ? '#F43F5E' : 'var(--txt-primary)',
                  transition: 'color 0.3s ease',
                }}
              >
                {formatTime(displayTime)}
              </div>
              <span className="stat-label mt-1">
                {mode === 'time' ? 'Time Left' : 'Elapsed'}
              </span>
            </div>
          </div>
        </div>

        {/* 4. Errors & Words */}
        <div className="flex flex-col">
          <div
            className="stat-number font-bold leading-none tracking-tight flex items-baseline gap-2"
            style={{
              fontSize: 'clamp(2.5rem, 5vw, 3.75rem)',
              color: errors > 0 ? '#F43F5E' : 'var(--success)',
            }}
          >
            <span>{String(animErrors).padStart(2, '0')}</span>
            <span
              className="text-xs font-mono font-medium"
              style={{ color: 'var(--txt-muted)' }}
            >
              ({wordsCompleted}
              {mode === 'words' && targetWordCount ? `/${targetWordCount}` : 'w'})
            </span>
          </div>
          <span className="stat-label mt-2">Errors</span>
        </div>
      </div>
    </div>
  );
};
