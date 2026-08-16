import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  RotateCcw,
  Keyboard as KeyboardIcon,
  HelpCircle,
  Zap,
} from 'lucide-react';
import {
  ChartDataPoint,
  TestCategory,
  TestDifficulty,
  TestMode,
  TestResult,
  UserSettings
} from '../types';
import {
  calculateAccuracy,
  calculateGrossWPM,
  calculateNetWPM,
  calculatePerformanceRating,
  calculateWPM
} from '../utils/typingCalculations';
import { appendMoreText, generateTestText } from '../utils/randomText';
import { playKeySound } from '../utils/audio';
import { StatsBar } from './StatsBar';

interface TypingTestProps {
  mode: TestMode;
  duration: number; // in seconds
  wordCount: number;
  difficulty: TestDifficulty;
  category: TestCategory;
  settings: UserSettings;
  onCompleteTest: (result: TestResult) => void;
  onOpenShortcuts: () => void;
  onResetTestSetup: () => void;
}

export const TypingTest: React.FC<TypingTestProps> = ({
  mode,
  duration,
  wordCount,
  difficulty,
  category,
  settings,
  onCompleteTest,
  onOpenShortcuts,
  onResetTestSetup
}) => {
  // Test State
  const [targetText, setTargetText] = useState<string>('');
  const [userInput, setUserInput] = useState<string>('');
  const [isActive, setIsActive] = useState<boolean>(false);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);

  // Time & Intervals
  const [timeLeft, setTimeLeft] = useState<number>(duration);
  const [timeElapsed, setTimeElapsed] = useState<number>(0);

  // Time-series metrics for charts
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);

  // Detailed Character / Error tracking
  const [errorCount, setErrorCount] = useState<number>(0);
  const [totalKeyStrokes, setTotalKeyStrokes] = useState<number>(0);
  const [correctCharCount, setCorrectCharCount] = useState<number>(0);
  const [correctSpaces, setCorrectSpaces] = useState<number>(0);
  const [incorrectSpaces, setIncorrectSpaces] = useState<number>(0);

  // Refs
  const inputRef = useRef<HTMLInputElement>(null);
  const textContainerRef = useRef<HTMLDivElement>(null);
  const activeCharRef = useRef<HTMLSpanElement>(null);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number | null>(null);

  // Generate / Reset Target Text
  const initTest = useCallback(() => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }

    const text = generateTestText({
      mode,
      difficulty,
      category,
      wordCount,
      durationSeconds: duration
    });

    setTargetText(text);
    setUserInput('');
    setIsActive(false);
    setIsCompleted(false);
    setTimeLeft(duration);
    setTimeElapsed(0);
    setChartData([]);
    setErrorCount(0);
    setTotalKeyStrokes(0);
    setCorrectCharCount(0);
    setCorrectSpaces(0);
    setIncorrectSpaces(0);
    startTimeRef.current = null;

    setTimeout(() => {
      if (settings.autoFocus && inputRef.current) {
        inputRef.current.focus();
      }
    }, 50);
  }, [mode, difficulty, category, wordCount, duration, settings.autoFocus]);

  useEffect(() => {
    initTest();
  }, [initTest]);

  const handleContainerClick = () => {
    if (inputRef.current && !isCompleted) {
      inputRef.current.focus();
    }
  };

  // Finish test handler
  const handleFinishTest = useCallback((finalInput: string, finalElapsed: number) => {
    if (isCompleted) return;
    setIsCompleted(true);
    setIsActive(false);

    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }

    const safeElapsed = Math.max(1, finalElapsed);

    let correct = 0;
    let errors = 0;
    let correctSp = 0;
    let incorrectSp = 0;

    for (let i = 0; i < finalInput.length; i++) {
      const typed = finalInput[i];
      const target = targetText[i];
      if (typed === target) {
        correct++;
        if (typed === ' ') correctSp++;
      } else {
        errors++;
        if (target === ' ' || typed === ' ') incorrectSp++;
      }
    }

    const typedWords = finalInput.trim().split(/\s+/).filter(Boolean);
    const targetWords = targetText.slice(0, finalInput.length).trim().split(/\s+/).filter(Boolean);
    let correctWords = 0;
    typedWords.forEach((word, idx) => {
      if (word === targetWords[idx]) correctWords++;
    });

    const netWpm   = calculateNetWPM(correct, errors, safeElapsed);
    const grossWpm = calculateGrossWPM(finalInput.length, safeElapsed);
    const accuracy = calculateAccuracy(correct, finalInput.length);
    const primaryWpm = calculateWPM(correct, safeElapsed);
    const rating   = calculatePerformanceRating(primaryWpm);

    const result: TestResult = {
      id: `test_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      date: new Date().toISOString(),
      timestamp: Date.now(),
      wpm: primaryWpm,
      netWpm,
      grossWpm,
      accuracy,
      characters: {
        total: finalInput.length,
        correct,
        incorrect: errors,
        extra: 0,
        missed: Math.max(0, targetText.length - finalInput.length),
        correctSpaces: correctSp,
        incorrectSpaces: incorrectSp
      },
      words: {
        total: typedWords.length,
        correct: correctWords,
        incorrect: Math.max(0, typedWords.length - correctWords)
      },
      duration,
      elapsedSeconds: safeElapsed,
      difficulty,
      mode,
      category,
      targetWordCount: mode === 'words' ? wordCount : undefined,
      timeSeriesData: chartData.length > 0 ? chartData : [
        { second: safeElapsed, wpm: primaryWpm, rawWpm: grossWpm, accuracy, errors }
      ],
      rating
    };

    onCompleteTest(result);
  }, [
    isCompleted,
    targetText,
    duration,
    difficulty,
    mode,
    category,
    wordCount,
    chartData,
    onCompleteTest
  ]);

  // Main Timer & Metrics Sampler loop
  useEffect(() => {
    if (!isActive || isCompleted) return;

    timerIntervalRef.current = setInterval(() => {
      setTimeElapsed((prevElapsed) => {
        const nextElapsed = prevElapsed + 1;

        setUserInput((currentInput) => {
          let currCorrect = 0;
          let currErrors = 0;
          for (let i = 0; i < currentInput.length; i++) {
            if (currentInput[i] === targetText[i]) currCorrect++;
            else currErrors++;
          }

          const currentWpm   = calculateWPM(currCorrect, nextElapsed);
          const currentGross = calculateGrossWPM(currentInput.length, nextElapsed);
          const currentAcc   = calculateAccuracy(currCorrect, currentInput.length);

          setChartData((prevData) => [
            ...prevData,
            {
              second:   nextElapsed,
              wpm:      currentWpm,
              rawWpm:   currentGross,
              accuracy: currentAcc,
              errors:   currErrors
            }
          ]);

          return currentInput;
        });

        if (mode === 'time') {
          setTimeLeft((prevLeft) => {
            if (prevLeft <= 1) {
              clearInterval(timerIntervalRef.current!);
              setUserInput((finalIn) => {
                handleFinishTest(finalIn, nextElapsed);
                return finalIn;
              });
              return 0;
            }
            return prevLeft - 1;
          });
        }

        return nextElapsed;
      });
    }, 1000);

    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [isActive, isCompleted, mode, targetText, handleFinishTest]);

  // Smooth autoscroll
  useEffect(() => {
    if (activeCharRef.current && textContainerRef.current) {
      const container = textContainerRef.current;
      const charEl    = activeCharRef.current;
      const containerTop = container.offsetTop;
      const charTop      = charEl.offsetTop;
      const relativeTop  = charTop - containerTop;
      if (relativeTop > 100) {
        container.scrollTop = relativeTop - 70;
      } else {
        container.scrollTop = 0;
      }
    }
  }, [userInput]);

  // Handle typing input
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isCompleted) return;

    const value = e.target.value;

    if (!isActive && value.length > 0) {
      setIsActive(true);
      startTimeRef.current = Date.now();
    }

    const prevLength = userInput.length;
    const isBackspace = value.length < prevLength;

    if (!isBackspace && value.length > 0) {
      const lastTypedChar = value[value.length - 1];
      const targetChar    = targetText[value.length - 1];
      const isCorrect     = lastTypedChar === targetChar;

      if (settings.soundEnabled) {
        playKeySound(settings.soundProfile, settings.soundVolume, !isCorrect);
      }
    }

    setUserInput(value);
    setTotalKeyStrokes((prev) => prev + 1);

    let correct = 0;
    let errors  = 0;
    let cSpaces = 0;
    let iSpaces = 0;

    for (let i = 0; i < value.length; i++) {
      if (value[i] === targetText[i]) {
        correct++;
        if (value[i] === ' ') cSpaces++;
      } else {
        errors++;
        if (targetText[i] === ' ' || value[i] === ' ') iSpaces++;
      }
    }

    setCorrectCharCount(correct);
    setErrorCount(errors);
    setCorrectSpaces(cSpaces);
    setIncorrectSpaces(iSpaces);

    if (mode === 'time' && targetText.length - value.length < 50) {
      setTargetText((curr) => appendMoreText(curr, category, difficulty));
    }

    if (mode === 'words') {
      const wordsTyped = value.trim().split(/\s+/).filter(Boolean).length;
      if (wordsTyped >= wordCount && (value.endsWith(' ') || value.length >= targetText.length)) {
        handleFinishTest(value, Math.max(1, timeElapsed));
        return;
      }
    }

    if (value.length >= targetText.length) {
      handleFinishTest(value, Math.max(1, timeElapsed));
    }
  };

  // Keyboard shortcuts
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      initTest();
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      onResetTestSetup();
      return;
    }
  };

  // Live stats
  const liveElapsed      = Math.max(1, timeElapsed);
  const liveWpm          = calculateWPM(correctCharCount, liveElapsed);
  const liveAccuracy     = calculateAccuracy(correctCharCount, userInput.length);
  const wordsTypedCount  = userInput.trim().split(/\s+/).filter(Boolean).length;

  const fontSizes: Record<string, string> = {
    sm:   'text-lg sm:text-xl leading-[1.8]',
    base: 'text-xl sm:text-2xl leading-[1.8]',
    lg:   'text-xl sm:text-2xl leading-[1.8]',
    xl:   'text-2xl sm:text-3xl leading-[1.8]',
  };

  return (
    <div className="w-full space-y-6" onKeyDown={handleKeyDown}>

      {/* Live Stats Bar */}
      <StatsBar
        mode={mode}
        timeLeft={timeLeft}
        timeElapsed={timeElapsed}
        totalDuration={duration}
        wpm={liveWpm}
        accuracy={liveAccuracy}
        totalCharacters={userInput.length}
        correctCharacters={correctCharCount}
        errors={errorCount}
        wordsCompleted={wordsTypedCount}
        targetWordCount={mode === 'words' ? wordCount : undefined}
        isActive={isActive}
        showLiveWpm={settings.showLiveWpm}
        showLiveAccuracy={settings.showLiveAccuracy}
      />

      {/* Main Typing Arena */}
      <div
        id="typing-arena"
        onClick={handleContainerClick}
        className={`typing-arena glass-strong cursor-text select-none min-h-[280px] flex flex-col justify-between ${isActive ? 'is-active' : ''}`}
        style={{
          padding: 'clamp(24px, 4vw, 48px)',
          boxShadow: isActive
            ? '0 0 0 1px rgba(124,95,255,0.18), 0 20px 60px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.05)'
            : '0 8px 40px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.03)',
        }}
      >
        {/* Inner highlight strip */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: '10%',
            right: '10%',
            height: '1px',
            background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent)',
            borderRadius: '999px',
          }}
        />

        {/* Hidden Input */}
        <input
          ref={inputRef}
          type="text"
          value={userInput}
          onChange={handleInputChange}
          onPaste={(e) => e.preventDefault()}
          onContextMenu={(e) => e.preventDefault()}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck="false"
          className="absolute opacity-0 pointer-events-none -top-96"
          tabIndex={0}
        />

        {/* Text Container */}
        <div
          ref={textContainerRef}
          className={`font-mono-code ${fontSizes[settings.fontSize || 'lg']} max-h-[280px] overflow-y-auto overflow-x-hidden pr-2 scroll-smooth`}
          style={{ letterSpacing: '0.01em' }}
        >
          {targetText.split('').map((char, index) => {
            const isTyped     = index < userInput.length;
            const isCurrent   = index === userInput.length;
            const typedChar   = userInput[index];
            const isCorrect   = isTyped && typedChar === char;
            const isIncorrect = isTyped && typedChar !== char;

            let color    = 'var(--txt-dim)';
            let bgColor  = 'transparent';
            let textDeco = 'none';

            if (isCorrect) {
              color = 'var(--txt-primary)';
            } else if (isIncorrect) {
              color    = '#F43F5E';
              bgColor  = 'rgba(244, 63, 94, 0.08)';
              textDeco = 'underline';
              if (char === ' ') {
                bgColor = 'rgba(244, 63, 94, 0.25)';
              }
            }

            return (
              <span
                key={index}
                ref={isCurrent ? activeCharRef : undefined}
                className="relative"
                style={{
                  color,
                  backgroundColor: bgColor,
                  textDecorationLine: textDeco,
                  textUnderlineOffset: '4px',
                  borderRadius: isIncorrect ? '2px' : undefined,
                  transition: 'color 0.05s ease',
                }}
              >
                {/* Premium Caret */}
                {isCurrent && (
                  <>
                    {settings.caretStyle === 'line' && (
                      <span
                        className="absolute caret-blink"
                        style={{
                          left: '-1.5px',
                          top: '10%',
                          bottom: '10%',
                          width: '2.5px',
                          background: 'var(--acc-bright)',
                          borderRadius: '999px',
                          boxShadow: '0 0 10px var(--acc), 0 0 20px var(--acc-glow)',
                        }}
                      />
                    )}
                    {settings.caretStyle === 'block' && (
                      <span
                        className="absolute inset-0 caret-blink"
                        style={{
                          background: 'rgba(124, 95, 255, 0.2)',
                          border: '1px solid rgba(124, 95, 255, 0.6)',
                          borderRadius: '2px',
                          boxShadow: '0 0 10px rgba(124, 95, 255, 0.3)',
                        }}
                      />
                    )}
                    {settings.caretStyle === 'underline' && (
                      <span
                        className="absolute left-0 right-0 caret-blink"
                        style={{
                          bottom: '-2px',
                          height: '3px',
                          background: 'var(--acc-bright)',
                          borderRadius: '999px',
                          boxShadow: '0 0 8px var(--acc)',
                        }}
                      />
                    )}
                  </>
                )}
                {char === '\n' ? <br /> : char}
              </span>
            );
          })}
        </div>

        {/* Idle Prompt */}
        {!isActive && userInput.length === 0 && (
          <div
            className="mt-8 flex items-center justify-between text-xs border-t pt-4"
            style={{
              borderColor: 'rgba(255,255,255,0.05)',
              color: 'var(--txt-muted)',
            }}
          >
            <div className="flex items-center gap-2">
              <KeyboardIcon className="w-4 h-4 animate-pulse" style={{ color: 'var(--acc-bright)' }} />
              <span>Start typing to begin the test...</span>
            </div>
            <div className="hidden sm:flex items-center gap-4 text-[11px]">
              <span>
                <kbd className="px-1.5 py-0.5 rounded text-[10px] font-mono" style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: 'var(--txt-secondary)' }}>Tab</kbd>
                {' '}to restart
              </span>
              <span>
                <kbd className="px-1.5 py-0.5 rounded text-[10px] font-mono" style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: 'var(--txt-secondary)' }}>Esc</kbd>
                {' '}to exit
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Action Controls */}
      <div className="flex items-center justify-between gap-4 pt-1">

        {/* Restart Button */}
        <button
          id="restart-test-btn"
          onClick={initTest}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all active:scale-95 group btn-secondary"
          style={{ color: 'var(--txt-primary)' }}
        >
          <RotateCcw
            className="w-4 h-4 group-hover:-rotate-90 transition-transform duration-300"
            style={{ color: 'var(--acc-bright)' }}
          />
          <span>Restart</span>
          <kbd
            className="hidden sm:inline-block ml-1 px-1.5 py-0.5 rounded text-[10px] font-mono"
            style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.1)', color: 'var(--txt-muted)' }}
          >
            Tab
          </kbd>
        </button>

        {/* Mode/Category badge */}
        <div
          className="hidden md:flex items-center gap-2 text-xs px-3.5 py-2 rounded-xl"
          style={{
            background: 'rgba(255,255,255,0.02)',
            border: '1px solid rgba(255,255,255,0.05)',
            color: 'var(--txt-muted)',
          }}
        >
          <span className="capitalize font-semibold" style={{ color: 'var(--txt-secondary)' }}>{difficulty}</span>
          <span style={{ color: 'rgba(255,255,255,0.15)' }}>•</span>
          <span className="capitalize" style={{ color: 'var(--txt-secondary)' }}>{category}</span>
          <span style={{ color: 'rgba(255,255,255,0.15)' }}>•</span>
          <span>{mode === 'time' ? `${duration}s` : `${wordCount} words`}</span>
        </div>

        {/* Shortcuts trigger */}
        <button
          onClick={onOpenShortcuts}
          className="flex items-center gap-1.5 text-xs py-2 px-3 rounded-lg transition-colors hover:bg-white/[0.04]"
          style={{ color: 'var(--txt-muted)' }}
        >
          <HelpCircle className="w-4 h-4" />
          <span>Shortcuts</span>
        </button>
      </div>
    </div>
  );
};
