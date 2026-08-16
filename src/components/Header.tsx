import React, { useState } from 'react';
import {
  Keyboard,
  BarChart3,
  History as HistoryIcon,
  Settings as SettingsIcon,
  Flame,
  Volume2,
  VolumeX,
  Sun,
  Moon,
  Laptop,
  HelpCircle,
  Zap,
  Menu,
  X
} from 'lucide-react';
import { DailyGoalProgress, StreakInfo, ThemeMode, UserSettings } from '../types';

interface HeaderProps {
  activeTab: 'test' | 'dashboard' | 'history' | 'settings';
  setActiveTab: (tab: 'test' | 'dashboard' | 'history' | 'settings') => void;
  settings: UserSettings;
  onUpdateSettings: (newSettings: Partial<UserSettings>) => void;
  streak: StreakInfo;
  dailyGoal: DailyGoalProgress;
  onOpenShortcuts: () => void;
}

const NAV_TABS = [
  { id: 'test',      label: 'Test',      icon: Keyboard   },
  { id: 'dashboard', label: 'Dashboard', icon: BarChart3  },
  { id: 'history',   label: 'History',   icon: HistoryIcon},
  { id: 'settings',  label: 'Settings',  icon: SettingsIcon},
] as const;

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  settings,
  onUpdateSettings,
  streak,
  dailyGoal,
  onOpenShortcuts,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const goalPercentage = Math.min(
    100,
    Math.round((dailyGoal.minutesPracticed / (dailyGoal.goalMinutes || 10)) * 100)
  );

  const cycleTheme = () => {
    const nextTheme: Record<ThemeMode, ThemeMode> = {
      dark: 'light',
      light: 'system',
      system: 'dark',
    };
    onUpdateSettings({ theme: nextTheme[settings.theme] });
  };

  const toggleSound = () => {
    onUpdateSettings({ soundEnabled: !settings.soundEnabled });
  };

  const handleTabClick = (id: typeof NAV_TABS[number]['id']) => {
    setActiveTab(id);
    setMobileMenuOpen(false);
  };

  return (
    <>
      <header
        className="w-full sticky top-0 z-40 transition-all"
        style={{
          background: 'rgba(8, 9, 13, 0.85)',
          backdropFilter: 'blur(24px) saturate(180%)',
          WebkitBackdropFilter: 'blur(24px) saturate(180%)',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">

          {/* Brand / Logo */}
          <div
            onClick={() => handleTabClick('test')}
            className="flex items-center gap-3 cursor-pointer select-none group"
            id="brand-logo"
          >
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center logo-glow group-hover:scale-105 transition-all duration-300"
              style={{
                background: 'linear-gradient(135deg, #7C5FFF 0%, #22D3EE 100%)',
              }}
            >
              <Zap className="w-4 h-4 text-white" strokeWidth={2.5} />
            </div>
            <div className="flex flex-col leading-tight">
              <span
                className="font-display font-bold text-lg tracking-tight"
                style={{ color: 'var(--txt-primary)' }}
              >
                TypeMaster
              </span>
              <span
                className="text-[9px] font-bold uppercase tracking-[0.18em] hidden sm:block"
                style={{ color: 'var(--txt-muted)' }}
              >
                Premium Platform
              </span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1" id="main-navigation">
            {NAV_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  id={`nav-${tab.id}`}
                  onClick={() => handleTabClick(tab.id)}
                  className={`relative px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all duration-200 ${
                    isActive
                      ? 'text-white'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.04]'
                  }`}
                  style={isActive ? { background: 'var(--acc-dim)' } : {}}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                  {isActive && (
                    <span
                      className="absolute -bottom-px left-3 right-3 h-[2px] rounded-full"
                      style={{
                        background: 'linear-gradient(90deg, var(--acc) 0%, var(--acc2) 100%)',
                        boxShadow: '0 0 8px var(--acc-glow)',
                      }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2">

            {/* Daily Goal — Desktop only */}
            <div
              title={`Daily Goal: ${dailyGoal.minutesPracticed} / ${dailyGoal.goalMinutes} min (${goalPercentage}%)`}
              className="hidden lg:flex flex-col items-end mr-1"
            >
              <span className="text-[9px] uppercase tracking-wider font-bold" style={{ color: 'var(--txt-muted)' }}>
                Today
              </span>
              <div className="flex items-center gap-1.5 mt-0.5">
                <div
                  className="w-16 h-1 rounded-full overflow-hidden"
                  style={{ background: 'rgba(255,255,255,0.08)' }}
                >
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${goalPercentage}%`,
                      background: 'linear-gradient(90deg, var(--acc) 0%, var(--acc2) 100%)',
                    }}
                  />
                </div>
                <span className="text-[10px] font-mono font-bold" style={{ color: 'var(--txt-secondary)' }}>
                  {goalPercentage}%
                </span>
              </div>
            </div>

            {/* Streak Badge */}
            <div
              title={`Streak: ${streak.currentStreak} day(s)`}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold"
              style={{
                background: 'rgba(242, 125, 38, 0.1)',
                border: '1px solid rgba(242, 125, 38, 0.25)',
                color: '#F27D26',
              }}
            >
              <Flame className="w-3.5 h-3.5 fill-current" />
              <span>{streak.currentStreak}d</span>
            </div>

            {/* Sound Toggle */}
            <button
              id="sound-toggle-btn"
              onClick={toggleSound}
              title={settings.soundEnabled ? 'Disable keystroke audio' : 'Enable keystroke audio'}
              className="p-2 rounded-xl transition-all duration-200"
              style={{
                background: settings.soundEnabled ? 'var(--acc-dim)' : 'rgba(255,255,255,0.03)',
                border: `1px solid ${settings.soundEnabled ? 'var(--acc-border)' : 'rgba(255,255,255,0.07)'}`,
                color: settings.soundEnabled ? 'var(--acc-bright)' : 'var(--txt-secondary)',
              }}
            >
              {settings.soundEnabled
                ? <Volume2 className="w-4 h-4" />
                : <VolumeX className="w-4 h-4" />}
            </button>

            {/* Theme Toggle */}
            <button
              id="theme-toggle-btn"
              onClick={cycleTheme}
              title={`Theme: ${settings.theme}`}
              className="p-2 rounded-xl transition-all duration-200 hover:bg-white/[0.05]"
              style={{
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.07)',
              }}
            >
              {settings.theme === 'dark'   && <Moon  className="w-4 h-4" style={{ color: 'var(--acc-bright)' }} />}
              {settings.theme === 'light'  && <Sun   className="w-4 h-4 text-amber-400" />}
              {settings.theme === 'system' && <Laptop className="w-4 h-4 text-indigo-400" />}
            </button>

            {/* Shortcuts */}
            <button
              id="shortcuts-help-btn"
              onClick={onOpenShortcuts}
              title="Keyboard shortcuts"
              className="p-2 rounded-xl transition-all duration-200 hover:bg-white/[0.05]"
              style={{
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.07)',
                color: 'var(--txt-secondary)',
              }}
            >
              <HelpCircle className="w-4 h-4" />
            </button>

            {/* Mobile Menu Toggle */}
            <button
              className="md:hidden p-2 rounded-xl transition-all duration-200 hover:bg-white/[0.05]"
              style={{
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.07)',
                color: 'var(--txt-secondary)',
              }}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div
            className="md:hidden border-t"
            style={{
              background: 'rgba(8,9,13,0.97)',
              borderColor: 'rgba(255,255,255,0.06)',
            }}
          >
            <nav className="max-w-7xl mx-auto px-4 py-4 flex flex-col gap-1">
              {NAV_TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => handleTabClick(tab.id)}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-left transition-all"
                    style={{
                      background: isActive ? 'var(--acc-dim)' : 'transparent',
                      color: isActive ? 'white' : 'var(--txt-secondary)',
                      border: isActive ? '1px solid var(--acc-border)' : '1px solid transparent',
                    }}
                  >
                    <Icon className="w-4 h-4" />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>
        )}
      </header>
    </>
  );
};
