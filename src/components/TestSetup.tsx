import React, { useState } from 'react';
import {
  Clock,
  Code2,
  Quote,
  Hash,
  Shuffle,
  FileText,
  AlignLeft,
  Sliders,
  Settings2,
  ChevronRight,
} from 'lucide-react';
import { TestCategory, TestDifficulty, TestMode } from '../types';

interface TestSetupProps {
  mode: TestMode;
  setMode: (mode: TestMode) => void;
  duration: number;
  setDuration: (duration: number) => void;
  wordCount: number;
  setWordCount: (count: number) => void;
  difficulty: TestDifficulty;
  setDifficulty: (diff: TestDifficulty) => void;
  category: TestCategory;
  setCategory: (cat: TestCategory) => void;
  onStartFreshTest: () => void;
}

const PILL_STYLE = {
  base: 'px-3 py-1.5 text-xs font-semibold rounded-lg transition-all duration-200 cursor-pointer border border-transparent',
  active: 'border-[var(--acc-border)] text-[var(--acc-bright)] shadow-[0_0_10px_var(--acc-glow)]',
  inactive: 'text-[var(--txt-muted)] hover:text-[var(--txt-secondary)] hover:bg-white/[0.03]',
};

function activeBg(): React.CSSProperties {
  return { background: 'var(--acc-dim)' };
}

export const TestSetup: React.FC<TestSetupProps> = ({
  mode,
  setMode,
  duration,
  setDuration,
  wordCount,
  setWordCount,
  difficulty,
  setDifficulty,
  category,
  setCategory,
  onStartFreshTest,
}) => {
  const [showCustomDurationModal, setShowCustomDurationModal] = useState(false);
  const [customMinutesInput, setCustomMinutesInput] = useState('');
  const [customSecondsInput, setCustomSecondsInput] = useState('');
  const [customDurationError, setCustomDurationError] = useState('');

  const timeOptions = [
    { label: '15s',  value: 15  },
    { label: '30s',  value: 30  },
    { label: '60s',  value: 60  },
    { label: '2m',   value: 120 },
    { label: '5m',   value: 300 },
    { label: '10m',  value: 600 },
  ];

  const wordOptions = [10, 25, 50, 100, 200, 500];

  const categories: { id: TestCategory; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'random',      label: 'Random',    icon: Shuffle   },
    { id: 'sentences',   label: 'Sentences', icon: AlignLeft },
    { id: 'paragraphs',  label: 'Paragraphs',icon: FileText  },
    { id: 'quotes',      label: 'Quotes',    icon: Quote     },
    { id: 'programming', label: 'Code',      icon: Code2     },
    { id: 'numbers',     label: 'Numbers',   icon: Hash      },
    { id: 'mixed',       label: 'Mixed',     icon: Sliders   },
  ];

  const handleCustomDurationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const mins = parseInt(customMinutesInput || '0', 10);
    const secs = parseInt(customSecondsInput || '0', 10);
    const totalSeconds = (mins * 60) + secs;

    if (isNaN(totalSeconds) || totalSeconds < 10 || totalSeconds > 3600) {
      setCustomDurationError('Duration must be between 10 seconds and 60 minutes.');
      return;
    }

    setDuration(totalSeconds);
    setShowCustomDurationModal(false);
    setCustomDurationError('');
    onStartFreshTest();
  };

  const isCustomDuration = !timeOptions.some((opt) => opt.value === duration);

  const SEPARATOR = (
    <span style={{ color: 'rgba(255,255,255,0.12)', fontSize: '12px' }}>│</span>
  );

  return (
    <div className="w-full flex flex-col items-center gap-3">

      {/* Unified Config Bar */}
      <div
        className="w-full flex flex-wrap items-center justify-center gap-x-1 gap-y-2 px-3 py-2.5 rounded-2xl glass-pill-group"
        id="test-config-bar"
      >

        {/* Mode Group */}
        <div className="flex items-center gap-0.5" id="mode-selector">
          <span
            className="text-[9px] font-extrabold uppercase tracking-widest mr-1.5 select-none"
            style={{ color: 'var(--txt-muted)' }}
          >
            Mode
          </span>
          {(['time', 'words'] as TestMode[]).map((m) => (
            <button
              key={m}
              id={`mode-${m}`}
              onClick={() => { setMode(m); onStartFreshTest(); }}
              className={`${PILL_STYLE.base} ${mode === m ? PILL_STYLE.active : PILL_STYLE.inactive} capitalize`}
              style={mode === m ? activeBg() : {}}
            >
              {m}
            </button>
          ))}
        </div>

        {SEPARATOR}

        {/* Duration / Word Count */}
        {mode === 'time' ? (
          <div className="flex items-center gap-0.5 overflow-x-auto" id="duration-selector">
            <span
              className="text-[9px] font-extrabold uppercase tracking-widest mr-1.5 select-none"
              style={{ color: 'var(--txt-muted)' }}
            >
              Time
            </span>
            {timeOptions.map((opt) => (
              <button
                key={opt.value}
                id={`duration-${opt.value}`}
                onClick={() => { setDuration(opt.value); onStartFreshTest(); }}
                className={`${PILL_STYLE.base} ${duration === opt.value ? PILL_STYLE.active : PILL_STYLE.inactive}`}
                style={duration === opt.value ? activeBg() : {}}
              >
                {opt.label}
              </button>
            ))}
            <button
              id="duration-custom"
              onClick={() => setShowCustomDurationModal(true)}
              className={`${PILL_STYLE.base} ${isCustomDuration ? PILL_STYLE.active : PILL_STYLE.inactive} flex items-center gap-1`}
              style={isCustomDuration ? activeBg() : {}}
            >
              <Settings2 className="w-3 h-3" />
              <span>{isCustomDuration ? `${duration}s` : 'Custom'}</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-0.5 overflow-x-auto" id="wordcount-selector">
            <span
              className="text-[9px] font-extrabold uppercase tracking-widest mr-1.5 select-none"
              style={{ color: 'var(--txt-muted)' }}
            >
              Words
            </span>
            {wordOptions.map((count) => (
              <button
                key={count}
                id={`word-count-${count}`}
                onClick={() => { setWordCount(count); onStartFreshTest(); }}
                className={`${PILL_STYLE.base} ${wordCount === count ? PILL_STYLE.active : PILL_STYLE.inactive}`}
                style={wordCount === count ? activeBg() : {}}
              >
                {count}
              </button>
            ))}
          </div>
        )}

        {SEPARATOR}

        {/* Difficulty */}
        <div className="flex items-center gap-0.5" id="difficulty-selector">
          <span
            className="text-[9px] font-extrabold uppercase tracking-widest mr-1.5 select-none"
            style={{ color: 'var(--txt-muted)' }}
          >
            Diff
          </span>
          {(['easy', 'medium', 'hard'] as TestDifficulty[]).map((diff) => (
            <button
              key={diff}
              id={`difficulty-${diff}`}
              onClick={() => { setDifficulty(diff); onStartFreshTest(); }}
              className={`${PILL_STYLE.base} ${difficulty === diff ? PILL_STYLE.active : PILL_STYLE.inactive} capitalize`}
              style={difficulty === diff ? activeBg() : {}}
            >
              {diff === 'medium' ? 'Normal' : diff}
            </button>
          ))}
        </div>

        {SEPARATOR}

        {/* Category */}
        <div className="flex items-center gap-0.5 overflow-x-auto" id="category-selector">
          <span
            className="text-[9px] font-extrabold uppercase tracking-widest mr-1.5 select-none"
            style={{ color: 'var(--txt-muted)' }}
          >
            Type
          </span>
          {categories.map((cat) => {
            const isSelected = category === cat.id;
            return (
              <button
                key={cat.id}
                id={`category-${cat.id}`}
                onClick={() => { setCategory(cat.id); onStartFreshTest(); }}
                className={`${PILL_STYLE.base} ${isSelected ? PILL_STYLE.active : PILL_STYLE.inactive} whitespace-nowrap flex items-center gap-1`}
                style={isSelected ? activeBg() : {}}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom Duration Modal */}
      {showCustomDurationModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(16px)' }}>
          <div
            className="glass-strong rounded-2xl max-w-md w-full p-6 space-y-4 animate-scale-in"
            style={{ boxShadow: '0 20px 60px rgba(0,0,0,0.7), 0 0 0 1px rgba(124,95,255,0.15)' }}
          >
            <h3 className="text-lg font-bold flex items-center gap-2" style={{ color: 'var(--txt-primary)' }}>
              <Clock className="w-5 h-5" style={{ color: 'var(--acc-bright)' }} />
              Custom Duration
            </h3>
            <p className="text-xs" style={{ color: 'var(--txt-secondary)' }}>
              Enter any duration from 10 seconds to 60 minutes.
            </p>

            <form onSubmit={handleCustomDurationSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Minutes (0–60)', key: 'min', value: customMinutesInput, setter: setCustomMinutesInput, max: 60, placeholder: '1' },
                  { label: 'Seconds (0–59)', key: 'sec', value: customSecondsInput, setter: setCustomSecondsInput, max: 59, placeholder: '30' },
                ].map(({ label, key, value, setter, max, placeholder }) => (
                  <div key={key}>
                    <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--txt-secondary)' }}>
                      {label}
                    </label>
                    <input
                      type="number"
                      min="0"
                      max={max}
                      placeholder={placeholder}
                      value={value}
                      onChange={(e) => setter(e.target.value)}
                      className="w-full rounded-xl px-3 py-2 text-sm focus:outline-none"
                      style={{
                        background: 'rgba(0,0,0,0.5)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        color: 'var(--txt-primary)',
                      }}
                      onFocus={(e) => (e.target.style.borderColor = 'var(--acc-border)')}
                      onBlur={(e)  => (e.target.style.borderColor = 'rgba(255,255,255,0.1)')}
                    />
                  </div>
                ))}
              </div>

              {customDurationError && (
                <p className="text-xs text-rose-400 font-medium">{customDurationError}</p>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCustomDurationModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold transition-colors hover:bg-white/[0.04]"
                  style={{ color: 'var(--txt-muted)' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary px-5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
                >
                  Apply <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
