import { Play, Pause, SkipBack, Trash2, Grid3X3, Waves } from 'lucide-react';
import { clsx } from 'clsx';
import type { ColorTheme } from '../types/wave';
import { THEME_LABELS, THEME_ACCENT } from '../utils/colormap';

const SPEED_OPTIONS = [0.25, 0.5, 1, 2, 4] as const;
const THEMES: ColorTheme[] = ['ocean', 'fire', 'plasma', 'matrix', 'grayscale', 'aurora'];

interface ControlBarProps {
  isPlaying: boolean;
  speed: number;
  colorTheme: ColorTheme;
  showGrid: boolean;
  showPhaseRings: boolean;
  sourceCount: number;
  onTogglePlay: () => void;
  onReset: () => void;
  onClear: () => void;
  onSpeedChange: (s: number) => void;
  onThemeChange: (t: ColorTheme) => void;
  onToggleGrid: () => void;
  onTogglePhaseRings: () => void;
}

function IconButton({
  onClick,
  label,
  active,
  children,
  accent,
}: {
  onClick: () => void;
  label: string;
  active?: boolean;
  children: React.ReactNode;
  accent?: string;
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      className={clsx(
        'w-9 h-9 flex items-center justify-center rounded-lg border transition-all active:scale-95 text-sm',
        active
          ? 'border-white/20 bg-white/15 text-white'
          : 'border-white/8 bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 hover:border-white/15'
      )}
      style={active && accent ? { borderColor: `${accent}60`, background: `${accent}22`, color: accent } : {}}
    >
      {children}
    </button>
  );
}

export function ControlBar({
  isPlaying,
  speed,
  colorTheme,
  showGrid,
  showPhaseRings,
  onTogglePlay,
  onReset,
  onClear,
  onSpeedChange,
  onThemeChange,
  onToggleGrid,
  onTogglePhaseRings,
}: ControlBarProps) {
  const accent = THEME_ACCENT[colorTheme];

  return (
    <div
      className="flex flex-wrap items-center gap-3 px-4 py-3 border-b border-white/8 backdrop-blur-md bg-white/[0.03]"
      role="toolbar"
      aria-label="Simulation controls"
    >
      {/* Brand */}
      <div className="flex items-center gap-2 mr-2">
        <div
          className="w-7 h-7 rounded-lg flex items-center justify-center"
          style={{ background: `${accent}22`, border: `1px solid ${accent}44` }}
        >
          <Waves size={15} style={{ color: accent }} />
        </div>
        <span className="font-bold text-white text-sm tracking-tight">Wave Lab</span>
      </div>

      <div className="w-px h-6 bg-white/10 mx-1" />

      {/* Playback */}
      <div className="flex items-center gap-2">
        <IconButton onClick={onTogglePlay} label={isPlaying ? 'Pause' : 'Play'} accent={accent} active={isPlaying}>
          {isPlaying ? <Pause size={16} /> : <Play size={16} />}
        </IconButton>
        <IconButton onClick={onReset} label="Restart simulation">
          <SkipBack size={15} />
        </IconButton>
      </div>

      {/* Speed */}
      <div className="flex items-center gap-1.5">
        <span className="text-xs text-slate-500 mr-1">Speed</span>
        {SPEED_OPTIONS.map((s) => (
          <button
            key={s}
            onClick={() => onSpeedChange(s)}
            className={clsx(
              'text-xs px-2.5 py-1 rounded-md border font-mono transition-all active:scale-95',
              speed === s
                ? 'border-white/20 text-white'
                : 'border-white/8 text-slate-400 hover:text-white hover:border-white/15 bg-white/5'
            )}
            style={
              speed === s
                ? { background: `${accent}22`, borderColor: `${accent}60`, color: accent }
                : {}
            }
            aria-pressed={speed === s}
            aria-label={`Set speed to ${s}x`}
          >
            {s}×
          </button>
        ))}
      </div>

      <div className="w-px h-6 bg-white/10 mx-1" />

      {/* View toggles */}
      <div className="flex items-center gap-2">
        <IconButton onClick={onToggleGrid} label="Toggle grid" active={showGrid} accent={accent}>
          <Grid3X3 size={15} />
        </IconButton>
        <IconButton
          onClick={onTogglePhaseRings}
          label="Toggle phase rings"
          active={showPhaseRings}
          accent={accent}
        >
          <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden>
            <circle cx="7.5" cy="7.5" r="2" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="7.5" cy="7.5" r="4.5" stroke="currentColor" strokeWidth="1" opacity="0.6" />
            <circle cx="7.5" cy="7.5" r="7" stroke="currentColor" strokeWidth="0.8" opacity="0.3" />
          </svg>
        </IconButton>
      </div>

      <div className="w-px h-6 bg-white/10 mx-1" />

      {/* Color theme */}
      <div className="flex items-center gap-1.5">
        <span className="text-xs text-slate-500 mr-1">Theme</span>
        {THEMES.map((t) => (
          <button
            key={t}
            onClick={() => onThemeChange(t)}
            title={THEME_LABELS[t]}
            aria-label={`Switch to ${THEME_LABELS[t]} color theme`}
            aria-pressed={colorTheme === t}
            className={clsx(
              'w-5 h-5 rounded-full border-2 transition-all active:scale-95 hover:scale-110',
              colorTheme === t ? 'border-white scale-110' : 'border-transparent opacity-60'
            )}
            style={{ background: THEME_ACCENT[t] }}
          />
        ))}
      </div>

      <div className="flex-1" />

      {/* Clear */}
      <button
        onClick={onClear}
        className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-red-500/20 bg-red-500/10 text-red-400 hover:bg-red-500/20 hover:text-red-300 transition-all active:scale-95"
        aria-label="Clear all wave sources"
      >
        <Trash2 size={13} />
        Clear
      </button>
    </div>
  );
}
