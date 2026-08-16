import React from 'react';
import { Clock } from 'lucide-react';
import { formatTime } from '../utils/typingCalculations';

interface TimerProps {
  timeLeft: number;
  totalDuration: number;
  isActive: boolean;
}

export const Timer: React.FC<TimerProps> = ({
  timeLeft,
  totalDuration,
  isActive
}) => {
  const percentage = Math.max(0, Math.min(100, (timeLeft / totalDuration) * 100));
  const isUrgent = timeLeft <= 5 && isActive;

  return (
    <div className="flex items-center gap-3 bg-neutral-900 border border-neutral-800 px-4 py-2 rounded-xl">
      <Clock className={`w-5 h-5 ${isUrgent ? 'text-rose-400 animate-pulse' : isActive ? 'text-amber-400' : 'text-neutral-500'}`} />
      
      <div className="flex flex-col">
        <span className="text-[10px] uppercase font-bold text-neutral-400">
          Time Remaining
        </span>
        <span className={`font-mono text-xl font-bold tracking-wider ${isUrgent ? 'text-rose-400' : 'text-neutral-100'}`}>
          {formatTime(timeLeft)}
        </span>
      </div>

      <div className="w-16 h-2 bg-neutral-800 rounded-full overflow-hidden ml-2 hidden sm:block">
        <div
          className={`h-full transition-all duration-300 ${isUrgent ? 'bg-rose-500' : 'bg-amber-400'}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};
