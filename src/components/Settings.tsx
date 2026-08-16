import React, { useState } from 'react';
import {
  Settings as SettingsIcon,
  Moon,
  Sun,
  Laptop,
  Volume2,
  Sliders,
  Type,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Sparkles,
  Layers,
} from 'lucide-react';
import { CaretStyle, PerformanceMode, SoundProfile, TestDifficulty, TestMode, UserSettings } from '../types';
import { playKeySound } from '../utils/audio';

interface SettingsProps {
  settings: UserSettings;
  onUpdateSettings: (newSettings: Partial<UserSettings>) => void;
  onResetAllData: () => void;
}

/** Premium toggle switch */
function Toggle({
  checked,
  onChange,
  id,
}: {
  checked: boolean;
  onChange: (val: boolean) => void;
  id?: string;
}) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`toggle-switch ${checked ? 'active' : ''}`}
    >
      <span className="toggle-knob" />
    </button>
  );
}

/** Settings section card */
function Section({
  icon: Icon,
  title,
  subtitle,
  children,
}: {
  icon: React.FC<{ className?: string; style?: React.CSSProperties }>;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className="card-premium rounded-[24px] p-6 sm:p-8 space-y-6"
      style={{ boxShadow: '0 8px 40px rgba(0,0,0,0.3)' }}
    >
      <div className="flex items-center gap-3 border-b pb-4" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
        <div
          className="p-2.5 rounded-xl"
          style={{ background: 'var(--acc-dim)', border: '1px solid var(--acc-border)' }}
        >
          <Icon className="w-4 h-4" style={{ color: 'var(--acc-bright)' }} />
        </div>
        <div>
          <h2 className="text-base font-bold" style={{ color: 'var(--txt-primary)' }}>{title}</h2>
          {subtitle && (
            <p className="text-xs mt-0.5" style={{ color: 'var(--txt-muted)' }}>{subtitle}</p>
          )}
        </div>
      </div>
      {children}
    </div>
  );
}

/** A single settings row with toggle */
function SettingRow({
  label,
  description,
  checked,
  onChange,
  id,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (val: boolean) => void;
  id?: string;
}) {
  return (
    <div className="flex items-center justify-between py-3 border-b last:border-0" style={{ borderColor: 'rgba(255,255,255,0.04)' }}>
      <div>
        <span className="text-sm font-medium" style={{ color: 'var(--txt-primary)' }}>{label}</span>
        {description && (
          <p className="text-xs mt-0.5" style={{ color: 'var(--txt-muted)' }}>{description}</p>
        )}
      </div>
      <Toggle checked={checked} onChange={onChange} id={id} />
    </div>
  );
}

export const Settings: React.FC<SettingsProps> = ({
  settings,
  onUpdateSettings,
  onResetAllData,
}) => {
  const [showResetModal, setShowResetModal] = useState(false);
  const [savedAlert, setSavedAlert] = useState(false);

  const triggerSaveAlert = () => {
    setSavedAlert(true);
    setTimeout(() => setSavedAlert(false), 2000);
  };

  const update = <K extends keyof UserSettings>(key: K, val: UserSettings[K]) => {
    onUpdateSettings({ [key]: val } as Partial<UserSettings>);
    triggerSaveAlert();
  };

  const handleTestSound = (profile: SoundProfile) => {
    playKeySound(profile, settings.soundVolume, false);
  };

  const optionButtonStyle = (active: boolean): React.CSSProperties => ({
    padding: '8px 16px',
    borderRadius: '10px',
    fontSize: '12px',
    fontWeight: 600,
    cursor: 'pointer',
    border: active ? '1px solid var(--acc-border)' : '1px solid rgba(255,255,255,0.06)',
    background: active ? 'var(--acc-dim)' : 'rgba(0,0,0,0.3)',
    color: active ? 'var(--acc-bright)' : 'var(--txt-muted)',
    transition: 'all 0.2s ease',
    boxShadow: active ? '0 0 10px var(--acc-glow)' : 'none',
  });

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 animate-fade-in select-none">

      {/* Toast */}
      {savedAlert && (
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
          Settings saved
        </div>
      )}

      {/* Header */}
      <div
        className="card-premium rounded-[24px] p-6 sm:p-8 flex items-center gap-4"
        style={{ boxShadow: '0 8px 40px rgba(0,0,0,0.3)' }}
      >
        <div
          className="p-3.5 rounded-2xl"
          style={{ background: 'var(--acc-dim)', border: '1px solid var(--acc-border)' }}
        >
          <SettingsIcon className="w-6 h-6" style={{ color: 'var(--acc-bright)' }} />
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl font-bold font-display" style={{ color: 'var(--txt-primary)' }}>
            Preferences
          </h1>
          <p className="text-xs sm:text-sm mt-0.5" style={{ color: 'var(--txt-secondary)' }}>
            Customize your TypeMaster experience
          </p>
        </div>
      </div>

      {/* 1. Appearance */}
      <Section icon={Sun} title="Appearance" subtitle="Theme, font size, and visual preferences">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">

          {/* Theme */}
          <div>
            <label className="block text-xs font-semibold mb-3" style={{ color: 'var(--txt-secondary)' }}>
              Color Theme
            </label>
            <div
              className="grid grid-cols-3 gap-2 p-1.5 rounded-2xl"
              style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.05)' }}
            >
              {[
                { val: 'dark',   icon: Moon,   label: 'Dark'   },
                { val: 'light',  icon: Sun,    label: 'Light'  },
                { val: 'system', icon: Laptop, label: 'System' },
              ].map(({ val, icon: Icon, label }) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => { update('theme', val as UserSettings['theme']); }}
                  className="flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold transition-all"
                  style={settings.theme === val
                    ? { background: 'var(--acc)', color: 'white', boxShadow: '0 2px 8px var(--acc-glow)' }
                    : { color: 'var(--txt-muted)' }}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Font Size */}
          <div>
            <label className="block text-xs font-semibold mb-3" style={{ color: 'var(--txt-secondary)' }}>
              Typing Text Size
            </label>
            <div
              className="grid grid-cols-4 gap-2 p-1.5 rounded-2xl"
              style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.05)' }}
            >
              {(['sm', 'base', 'lg', 'xl'] as const).map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => update('fontSize', size)}
                  className="py-2 rounded-xl text-xs font-semibold uppercase transition-all"
                  style={settings.fontSize === size
                    ? { background: 'var(--acc)', color: 'white', boxShadow: '0 2px 8px var(--acc-glow)' }
                    : { color: 'var(--txt-muted)' }}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Animation and 3D toggles */}
        <div className="space-y-1 mt-2">
          <SettingRow
            label="Animations"
            description="Smooth transitions and micro-interactions"
            checked={settings.animationsEnabled ?? true}
            onChange={(v) => update('animationsEnabled', v)}
            id="toggle-animations"
          />
          <SettingRow
            label="3D Background Effects"
            description="Floating particles and depth layers behind the UI"
            checked={settings.effects3DEnabled ?? true}
            onChange={(v) => update('effects3DEnabled', v)}
            id="toggle-3d-effects"
          />
        </div>
      </Section>

      {/* 2. Performance Mode */}
      <Section icon={Cpu} title="Performance" subtitle="Balance visual effects with input responsiveness">
        <div>
          <p className="text-xs mb-4" style={{ color: 'var(--txt-muted)' }}>
            Typing responsiveness is the highest priority. If you experience any lag while typing, switch to Balanced or Low Effects.
          </p>
          <div className="grid grid-cols-3 gap-3">
            {[
              { val: 'high',     label: 'High Effects',  desc: 'Best visuals'       },
              { val: 'balanced', label: 'Balanced',       desc: 'Default (30fps)'   },
              { val: 'low',      label: 'Low Effects',   desc: 'Max performance'    },
            ].map(({ val, label, desc }) => (
              <button
                key={val}
                type="button"
                onClick={() => update('performanceMode', val as PerformanceMode)}
                className="p-4 rounded-2xl text-left transition-all cursor-pointer"
                style={settings.performanceMode === val
                  ? { background: 'var(--acc-dim)', border: '1px solid var(--acc-border)', boxShadow: '0 0 16px var(--acc-glow)' }
                  : { background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.05)' }}
              >
                <span className="text-xs font-bold block" style={{ color: settings.performanceMode === val ? 'var(--acc-bright)' : 'var(--txt-primary)' }}>
                  {label}
                </span>
                <span className="text-[10px] mt-1 block" style={{ color: 'var(--txt-muted)' }}>{desc}</span>
              </button>
            ))}
          </div>
        </div>
      </Section>

      {/* 3. Caret & Typing */}
      <Section icon={Type} title="Caret & Live Feedback" subtitle="Customize the typing cursor and live stats display">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">

          {/* Caret Style */}
          <div>
            <label className="block text-xs font-semibold mb-3" style={{ color: 'var(--txt-secondary)' }}>
              Caret Style
            </label>
            <div
              className="grid grid-cols-3 gap-2 p-1.5 rounded-2xl"
              style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.05)' }}
            >
              {(['line', 'block', 'underline'] as CaretStyle[]).map((style) => (
                <button
                  key={style}
                  type="button"
                  onClick={() => update('caretStyle', style)}
                  className="py-2 rounded-xl text-xs font-semibold capitalize transition-all"
                  style={settings.caretStyle === style
                    ? { background: 'var(--acc)', color: 'white', boxShadow: '0 2px 8px var(--acc-glow)' }
                    : { color: 'var(--txt-muted)' }}
                >
                  {style}
                </button>
              ))}
            </div>
          </div>

          {/* Toggles */}
          <div className="space-y-1">
            <SettingRow
              label="Auto-focus typing arena"
              description="Focus the input when a test loads"
              checked={settings.autoFocus}
              onChange={(v) => update('autoFocus', v)}
              id="toggle-autofocus"
            />
            <SettingRow
              label="Show live WPM"
              checked={settings.showLiveWpm}
              onChange={(v) => update('showLiveWpm', v)}
              id="toggle-live-wpm"
            />
            <SettingRow
              label="Show live Accuracy"
              checked={settings.showLiveAccuracy}
              onChange={(v) => update('showLiveAccuracy', v)}
              id="toggle-live-accuracy"
            />
          </div>
        </div>
      </Section>

      {/* 4. Sound */}
      <Section icon={Volume2} title="Keystroke Audio" subtitle="Web Audio synthesizer — plays on each key press">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">

          {/* Profiles */}
          <div>
            <label className="block text-xs font-semibold mb-3" style={{ color: 'var(--txt-secondary)' }}>
              Sound Profile
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'clicky', label: 'Mechanical Blue', desc: 'Crisp click'    },
                { id: 'thock',  label: 'Thock Linear',    desc: 'Deep acoustics' },
                { id: 'soft',   label: 'Soft Membrane',   desc: 'Subtle quiet'  },
                { id: 'beep',   label: 'Electronic Chirp', desc: 'Retro tone'   },
              ].map((prof) => (
                <button
                  key={prof.id}
                  type="button"
                  onClick={() => {
                    onUpdateSettings({ soundProfile: prof.id as SoundProfile, soundEnabled: true });
                    handleTestSound(prof.id as SoundProfile);
                    triggerSaveAlert();
                  }}
                  className="p-3.5 rounded-2xl border text-left transition-all cursor-pointer"
                  style={settings.soundProfile === prof.id && settings.soundEnabled
                    ? { background: 'var(--acc-dim)', borderColor: 'var(--acc-border)', boxShadow: '0 0 12px var(--acc-glow)' }
                    : { background: 'rgba(0,0,0,0.35)', borderColor: 'rgba(255,255,255,0.05)' }}
                >
                  <span className="text-xs font-bold block" style={{ color: 'var(--txt-primary)' }}>{prof.label}</span>
                  <span className="text-[10px]" style={{ color: 'var(--txt-muted)' }}>{prof.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Enable & Volume */}
          <div className="space-y-4">
            <SettingRow
              label="Enable Audio Feedback"
              description="Plays acoustic click on key down"
              checked={settings.soundEnabled}
              onChange={(v) => update('soundEnabled', v)}
              id="toggle-sound"
            />

            {settings.soundEnabled && (
              <div
                className="p-4 rounded-2xl space-y-2"
                style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.05)' }}
              >
                <div className="flex justify-between text-xs" style={{ color: 'var(--txt-secondary)' }}>
                  <span>Volume</span>
                  <span className="font-mono" style={{ color: 'var(--acc-bright)' }}>
                    {Math.round(settings.soundVolume * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0.05"
                  max="1"
                  step="0.05"
                  value={settings.soundVolume}
                  onChange={(e) => {
                    const vol = parseFloat(e.target.value);
                    onUpdateSettings({ soundVolume: vol });
                    playKeySound(settings.soundProfile, vol, false);
                  }}
                  className="w-full cursor-pointer"
                  style={{ accentColor: 'var(--acc)' }}
                />
              </div>
            )}
          </div>
        </div>
      </Section>

      {/* 5. Defaults */}
      <Section icon={Sliders} title="Default Configurations" subtitle="Pre-set values for new tests">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            {
              label: 'Default Difficulty',
              key: 'defaultDifficulty' as const,
              options: [{ val: 'easy', label: 'Easy' }, { val: 'medium', label: 'Medium' }, { val: 'hard', label: 'Hard' }],
            },
            {
              label: 'Default Mode',
              key: 'defaultMode' as const,
              options: [{ val: 'time', label: 'Time' }, { val: 'words', label: 'Words' }],
            },
          ].map(({ label, key, options }) => (
            <div key={key}>
              <label className="block text-xs font-semibold mb-2" style={{ color: 'var(--txt-secondary)' }}>
                {label}
              </label>
              <select
                value={settings[key] as string}
                onChange={(e) => {
                  update(key, e.target.value as never);
                }}
                className="w-full rounded-xl px-3 py-2 text-xs focus:outline-none capitalize"
                style={{
                  background: 'rgba(0,0,0,0.5)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  color: 'var(--txt-primary)',
                }}
              >
                {options.map(({ val, label }) => (
                  <option key={val} value={val} style={{ background: '#0E1018' }}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          ))}

          <div>
            <label className="block text-xs font-semibold mb-2" style={{ color: 'var(--txt-secondary)' }}>
              Daily Practice Target
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="1"
                max="180"
                value={settings.dailyGoalMinutes}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10);
                  if (!isNaN(val)) update('dailyGoalMinutes', val);
                }}
                className="w-full rounded-xl px-3 py-2 text-xs focus:outline-none"
                style={{
                  background: 'rgba(0,0,0,0.5)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  color: 'var(--txt-primary)',
                }}
                onFocus={(e) => (e.target.style.borderColor = 'var(--acc-border)')}
                onBlur={(e)  => (e.target.style.borderColor = 'rgba(255,255,255,0.08)')}
              />
              <span className="text-xs whitespace-nowrap" style={{ color: 'var(--txt-muted)' }}>min/day</span>
            </div>
          </div>
        </div>
      </Section>

      {/* Danger Zone */}
      <div
        className="rounded-[24px] p-6 sm:p-8 space-y-4"
        style={{
          background: 'rgba(244, 63, 94, 0.04)',
          border: '1px solid rgba(244, 63, 94, 0.2)',
        }}
      >
        <div className="flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-rose-400" />
          <h2 className="text-base font-bold" style={{ color: 'var(--txt-primary)' }}>Reset Application Data</h2>
        </div>
        <p className="text-xs leading-relaxed" style={{ color: 'var(--txt-secondary)' }}>
          Clear all saved sessions, personal bests, streaks, daily goal progress, and restore factory defaults.
          This action cannot be undone.
        </p>
        <button
          type="button"
          onClick={() => setShowResetModal(true)}
          className="px-5 py-2.5 rounded-xl font-bold text-xs text-white shadow-md transition-colors cursor-pointer"
          style={{ background: '#DC2626' }}
          onMouseEnter={(e) => (e.currentTarget.style.background = '#EF4444')}
          onMouseLeave={(e) => (e.currentTarget.style.background = '#DC2626')}
        >
          Reset All Data &amp; Settings
        </button>
      </div>

      {/* Reset Modal */}
      {showResetModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(16px)' }}
        >
          <div
            className="glass-strong rounded-2xl max-w-md w-full p-6 space-y-4 animate-scale-in"
            style={{ boxShadow: '0 20px 60px rgba(0,0,0,0.7)' }}
          >
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-6 h-6 text-rose-400" />
              <h3 className="text-lg font-bold" style={{ color: 'var(--txt-primary)' }}>Confirm Factory Reset</h3>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--txt-secondary)' }}>
              This will erase all test history, personal records, and settings stored in your browser.
              Are you absolutely sure?
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowResetModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold transition-colors hover:bg-white/[0.04]"
                style={{ color: 'var(--txt-muted)' }}
              >
                Cancel
              </button>
              <button
                onClick={() => { onResetAllData(); setShowResetModal(false); }}
                className="px-5 py-2 rounded-xl text-xs font-semibold text-white shadow-md transition-colors cursor-pointer"
                style={{ background: '#DC2626' }}
                onMouseEnter={(e) => (e.currentTarget.style.background = '#EF4444')}
                onMouseLeave={(e) => (e.currentTarget.style.background = '#DC2626')}
              >
                Yes, Reset Everything
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
