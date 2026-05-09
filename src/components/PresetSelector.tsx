import { motion } from 'framer-motion';
import { BookOpen } from 'lucide-react';
import { PRESETS } from '../utils/presets';
import { THEME_ACCENT } from '../utils/colormap';
import type { Preset, ColorTheme } from '../types/wave';

interface PresetSelectorProps {
  currentTheme: ColorTheme;
  onLoad: (preset: Preset) => void;
}

export function PresetSelector({ currentTheme, onLoad }: PresetSelectorProps) {
  const accent = THEME_ACCENT[currentTheme];

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <BookOpen size={14} style={{ color: accent }} />
        <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Presets</h3>
      </div>

      <div className="flex flex-col gap-1.5">
        {PRESETS.map((preset, i) => (
          <motion.button
            key={preset.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            onClick={() => onLoad(preset)}
            className="text-left px-3 py-2.5 rounded-lg border border-white/5 bg-white/[0.03] hover:bg-white/[0.08] hover:border-white/15 transition-all active:scale-[0.98] group"
            aria-label={`Load preset: ${preset.name}`}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-white group-hover:text-white transition-colors">
                {preset.name}
              </span>
              <div
                className="w-2.5 h-2.5 rounded-full opacity-60 group-hover:opacity-100 transition-opacity"
                style={{ background: THEME_ACCENT[preset.theme] }}
              />
            </div>
            <p className="text-xs text-slate-500 mt-0.5 leading-snug">{preset.description}</p>
            <div className="flex gap-2 mt-1.5">
              <span className="text-[10px] bg-white/5 text-slate-400 px-1.5 py-0.5 rounded">
                {preset.sources.length} source{preset.sources.length !== 1 ? 's' : ''}
              </span>
              <span
                className="text-[10px] px-1.5 py-0.5 rounded"
                style={{ background: `${THEME_ACCENT[preset.theme]}22`, color: THEME_ACCENT[preset.theme] }}
              >
                {preset.theme}
              </span>
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
