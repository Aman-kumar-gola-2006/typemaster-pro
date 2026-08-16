import React, { useState, useMemo } from 'react';
import {
  History as HistoryIcon,
  Trash2,
  Download,
  ArrowUpDown,
  Search,
  AlertTriangle,
  Play
} from 'lucide-react';
import { TestResult } from '../types';
import { exportHistoryAsCSV } from '../utils/storage';
import { formatTime } from '../utils/typingCalculations';

interface HistoryProps {
  history: TestResult[];
  onDeleteResult: (id: string) => void;
  onClearAllHistory: () => void;
  onStartNewTest: () => void;
}

type SortField = 'date' | 'wpm' | 'accuracy' | 'duration';
type SortOrder = 'desc' | 'asc';

export const History: React.FC<HistoryProps> = ({
  history,
  onDeleteResult,
  onClearAllHistory,
  onStartNewTest
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  const [selectedMode, setSelectedMode] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [showClearConfirmModal, setShowClearConfirmModal] = useState(false);

  const filteredHistory = useMemo(() => {
    return history.filter((item) => {
      if (selectedDifficulty !== 'all' && item.difficulty !== selectedDifficulty) return false;
      if (selectedMode !== 'all' && item.mode !== selectedMode) return false;
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        const matchesCategory = item.category.toLowerCase().includes(term);
        const matchesDiff = item.difficulty.toLowerCase().includes(term);
        const matchesWpm = item.wpm.toString().includes(term);
        if (!matchesCategory && !matchesDiff && !matchesWpm) return false;
      }
      return true;
    }).sort((a, b) => {
      let comparison = 0;
      if (sortField === 'date')          comparison = new Date(b.date).getTime() - new Date(a.date).getTime();
      else if (sortField === 'wpm')      comparison = b.wpm - a.wpm;
      else if (sortField === 'accuracy') comparison = b.accuracy - a.accuracy;
      else if (sortField === 'duration') comparison = b.elapsedSeconds - a.elapsedSeconds;
      return sortOrder === 'desc' ? comparison : -comparison;
    });
  }, [history, selectedDifficulty, selectedMode, selectedCategory, searchTerm, sortField, sortOrder]);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const selectStyle: React.CSSProperties = {
    background: 'rgba(0,0,0,0.4)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '12px',
    padding: '8px 12px',
    fontSize: '12px',
    color: 'var(--txt-primary)',
    width: '100%',
  };

  return (
    <div className="w-full space-y-6 animate-fade-in select-none">
      <div className="card-premium rounded-[24px] p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div
            className="p-3 rounded-2xl"
            style={{ background: 'var(--acc-dim)', border: '1px solid var(--acc-border)' }}
          >
            <HistoryIcon className="w-6 h-6" style={{ color: 'var(--acc-bright)' }} />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold font-display" style={{ color: 'var(--txt-primary)' }}>
              Session History
            </h1>
            <p className="text-xs sm:text-sm" style={{ color: 'var(--txt-secondary)' }}>
              {history.length} completed session{history.length === 1 ? '' : 's'} recorded
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {history.length > 0 && (
            <>
              <button
                onClick={exportHistoryAsCSV}
                className="btn-secondary flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold"
                style={{ color: 'var(--txt-secondary)' }}
              >
                <Download className="w-4 h-4" style={{ color: 'var(--acc-bright)' }} />
                Export CSV
              </button>
              <button
                onClick={() => setShowClearConfirmModal(true)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors"
                style={{
                  background: 'rgba(244,63,94,0.08)',
                  border: '1px solid rgba(244,63,94,0.2)',
                  color: '#F43F5E',
                }}
              >
                <Trash2 className="w-4 h-4" />
                Clear All
              </button>
            </>
          )}
        </div>
      </div>

      {history.length > 0 && (
        <div
          className="rounded-2xl p-4 space-y-3"
          style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--txt-muted)' }} />
              <input
                type="text"
                placeholder="Search history..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none"
                style={{
                  background: 'rgba(0,0,0,0.4)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  color: 'var(--txt-primary)',
                }}
                onFocus={(e) => (e.target.style.borderColor = 'var(--acc-border)')}
                onBlur={(e)  => (e.target.style.borderColor = 'rgba(255,255,255,0.08)')}
              />
            </div>

            {[
              {
                value: selectedDifficulty, setter: setSelectedDifficulty,
                options: [['all','All Difficulties'],['easy','Easy'],['medium','Medium'],['hard','Hard']]
              },
              {
                value: selectedMode, setter: setSelectedMode,
                options: [['all','All Modes'],['time','Time Mode'],['words','Words Mode']]
              },
              {
                value: selectedCategory, setter: setSelectedCategory,
                options: [['all','All Categories'],['random','Random'],['sentences','Sentences'],['paragraphs','Paragraphs'],['quotes','Quotes'],['programming','Programming'],['numbers','Numbers'],['mixed','Mixed']]
              }
            ].map((sel, i) => (
              <select
                key={i}
                value={sel.value}
                onChange={(e) => sel.setter(e.target.value)}
                style={selectStyle}
                onFocus={(e) => (e.target.style.borderColor = 'var(--acc-border)')}
                onBlur={(e)  => (e.target.style.borderColor = 'rgba(255,255,255,0.08)')}
              >
                {sel.options.map(([val, label]) => (
                  <option key={val} value={val} style={{ background: 'var(--bg-elevated)' }}>{label}</option>
                ))}
              </select>
            ))}
          </div>
        </div>
      )}

      {filteredHistory.length === 0 ? (
        <div
          className="card-premium rounded-[24px] p-12 text-center"
        >
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}
          >
            <HistoryIcon className="w-8 h-8" style={{ color: 'var(--txt-muted)' }} />
          </div>
          <h3 className="text-lg font-bold mb-2" style={{ color: 'var(--txt-primary)' }}>
            {history.length === 0 ? 'No test history yet' : 'No tests match your filter'}
          </h3>
          <p className="text-xs sm:text-sm max-w-md mx-auto mb-6" style={{ color: 'var(--txt-secondary)' }}>
            {history.length === 0
              ? 'Complete your first practice typing test to see detailed statistics and progress tracking.'
              : 'Try clearing your search or filters to see past typing results.'}
          </p>
          <button onClick={onStartNewTest} className="btn-primary inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm">
            <Play className="w-4 h-4 fill-current" />
            Start Practice Test
          </button>
        </div>
      ) : (
        <div
          className="rounded-[24px] overflow-hidden"
          style={{ border: '1px solid var(--glass-border)', boxShadow: '0 8px 40px rgba(0,0,0,0.3)' }}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead
                className="text-[10px] uppercase tracking-wider border-b select-none"
                style={{
                  background: 'rgba(0,0,0,0.5)',
                  color: 'var(--txt-muted)',
                  borderColor: 'rgba(255,255,255,0.05)',
                }}
              >
                <tr>
                  {(['date','wpm','accuracy'] as SortField[]).map((field) => (
                    <th
                      key={field}
                      onClick={() => toggleSort(field)}
                      className="px-5 py-3.5 cursor-pointer transition-colors hover:opacity-80"
                    >
                      <div className="flex items-center gap-1.5 capitalize">
                        <span>{field === 'wpm' ? 'Speed' : field}</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </div>
                    </th>
                  ))}
                  <th className="px-5 py-3.5">Mode</th>
                  <th className="px-5 py-3.5">Difficulty</th>
                  <th className="px-5 py-3.5">Characters</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredHistory.map((item) => (
                  <tr
                    key={item.id}
                    className="transition-colors border-b"
                    style={{ borderColor: 'rgba(255,255,255,0.03)' }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.02)')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  >
                    <td className="px-5 py-4 whitespace-nowrap">
                      <div className="font-medium text-xs" style={{ color: 'var(--txt-primary)' }}>
                        {new Date(item.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                      </div>
                      <div className="font-mono text-[10px]" style={{ color: 'var(--txt-muted)' }}>
                        {new Date(item.date).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap">
                      <span className="font-mono font-bold text-lg" style={{ color: 'var(--acc-bright)' }}>
                        {item.wpm}
                      </span>
                      <span className="text-xs ml-1" style={{ color: 'var(--txt-muted)' }}>WPM</span>
                      <div className="font-mono text-[10px]" style={{ color: 'var(--txt-muted)' }}>
                        Net: {item.netWpm} · Gross: {item.grossWpm}
                      </div>
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap font-mono">
                      <span
                        className="font-bold text-base"
                        style={{
                          color: item.accuracy >= 98 ? '#10B981' : item.accuracy >= 94 ? 'var(--acc-bright)' : '#F59E0B'
                        }}
                      >
                        {item.accuracy}%
                      </span>
                      <div className="text-[10px]" style={{ color: 'var(--txt-muted)' }}>
                        {item.characters.incorrect} error{item.characters.incorrect === 1 ? '' : 's'}
                      </div>
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap">
                      <div className="capitalize font-semibold text-xs" style={{ color: 'var(--txt-primary)' }}>
                        {item.mode === 'time' ? `${item.duration}s test` : `${item.targetWordCount || item.words.total} words`}
                      </div>
                      <div className="text-[11px] capitalize" style={{ color: 'var(--txt-secondary)' }}>
                        {item.category} · {formatTime(item.elapsedSeconds)}
                      </div>
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap">
                      <span
                        className="px-2.5 py-1 rounded-lg text-xs font-bold capitalize"
                        style={{
                          background: item.difficulty === 'easy'
                            ? 'rgba(16,185,129,0.1)' : item.difficulty === 'medium'
                            ? 'var(--acc-dim)' : 'rgba(244,63,94,0.1)',
                          color: item.difficulty === 'easy'
                            ? '#10B981' : item.difficulty === 'medium'
                            ? 'var(--acc-bright)' : '#F43F5E',
                          border: `1px solid ${item.difficulty === 'easy'
                            ? 'rgba(16,185,129,0.25)' : item.difficulty === 'medium'
                            ? 'var(--acc-border)' : 'rgba(244,63,94,0.25)'}`,
                        }}
                      >
                        {item.difficulty}
                      </span>
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap font-mono text-xs" style={{ color: 'var(--txt-muted)' }}>
                      {item.characters.correct}/{item.characters.total}
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap text-right">
                      <button
                        onClick={() => onDeleteResult(item.id)}
                        title="Delete test result"
                        className="p-2 rounded-lg transition-colors"
                        style={{ color: 'var(--txt-muted)' }}
                        onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = '#F43F5E'; (e.currentTarget as HTMLButtonElement).style.background = 'rgba(244,63,94,0.1)'; }}
                        onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = 'var(--txt-muted)'; (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showClearConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(16px)' }}>
          <div
            className="glass-strong rounded-2xl max-w-md w-full p-6 space-y-4 animate-scale-in"
            style={{ boxShadow: '0 20px 60px rgba(0,0,0,0.7)' }}
          >
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-6 h-6 text-rose-400" />
              <h3 className="text-lg font-bold" style={{ color: 'var(--txt-primary)' }}>
                Clear All Test History?
              </h3>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--txt-secondary)' }}>
              Are you sure you want to permanently delete all {history.length} test records? This action cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowClearConfirmModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold transition-colors hover:bg-white/[0.04]"
                style={{ color: 'var(--txt-muted)' }}
              >
                Cancel
              </button>
              <button
                onClick={() => { onClearAllHistory(); setShowClearConfirmModal(false); }}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white shadow-md transition-colors"
                style={{ background: '#DC2626' }}
                onMouseEnter={(e) => (e.currentTarget.style.background = '#EF4444')}
                onMouseLeave={(e) => (e.currentTarget.style.background = '#DC2626')}
              >
                Yes, Delete History
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
