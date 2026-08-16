import React from 'react';
import { Keyboard, X } from 'lucide-react';

interface KeyboardShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const KeyboardShortcutsModal: React.FC<KeyboardShortcutsModalProps> = ({
  isOpen,
  onClose
}) => {
  if (!isOpen) return null;

  const shortcuts = [
    { combo: ['Tab', 'Enter'], description: 'Quickly restart current test with fresh text' },
    { combo: ['Esc'],          description: 'Exit active test / Return to test configuration' },
    { combo: ['Tab'],          description: 'Quick restart from action bar' },
    { combo: ['Backspace'],    description: 'Delete previous character or word chunk' },
    { combo: ['Enter'],        description: 'Trigger "Try Again" on the result screen' }
  ];

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 select-none">
      <div
        className="rounded-[24px] max-w-lg w-full p-6 sm:p-8 space-y-5 animate-scale-in"
        style={{
          background: 'var(--bg-elevated)',
          border: '1px solid var(--glass-border)',
          boxShadow: '0 20px 60px rgba(0,0,0,0.6)',
        }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="p-2.5 rounded-xl"
              style={{ background: 'var(--acc-dim)', border: '1px solid var(--acc-border)' }}
            >
              <Keyboard className="w-5 h-5" style={{ color: 'var(--acc-bright)' }} />
            </div>
            <div>
              <h3 className="text-base font-bold" style={{ color: 'var(--txt-primary)' }}>
                Keyboard Shortcuts
              </h3>
              <p className="text-xs" style={{ color: 'var(--txt-muted)' }}>
                Navigate and practice with maximum speed
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl transition-colors hover:bg-white/[0.06]"
            style={{ color: 'var(--txt-secondary)' }}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="divide-y" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
          {shortcuts.map((sc, idx) => (
            <div key={idx} className="flex items-center justify-between py-3">
              <span className="text-xs" style={{ color: 'var(--txt-secondary)' }}>
                {sc.description}
              </span>
              <div className="flex items-center gap-1">
                {sc.combo.map((key, kIdx) => (
                  <React.Fragment key={kIdx}>
                    {kIdx > 0 && <span className="text-xs" style={{ color: 'var(--txt-muted)' }}>+</span>}
                    <kbd
                      className="px-2 py-1 rounded-lg text-xs font-mono font-semibold"
                      style={{
                        background: 'rgba(0,0,0,0.5)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        color: 'var(--acc-bright)',
                      }}
                    >
                      {key}
                    </kbd>
                  </React.Fragment>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="pt-2 flex justify-end">
          <button
            onClick={onClose}
            className="btn-primary px-5 py-2.5 rounded-xl text-xs font-bold"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};
