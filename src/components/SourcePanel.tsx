import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Eye, EyeOff, Radio, Plus } from 'lucide-react';
import { clsx } from 'clsx';
import type { WaveSource } from '../types/wave';
import { THEME_ACCENT } from '../utils/colormap';
import type { ColorTheme } from '../types/wave';

interface SourcePanelProps {
  sources: WaveSource[];
  selectedId: string | null;
  colorTheme: ColorTheme;
  onSelect: (id: string) => void;
  onRemove: (id: string) => void;
  onUpdate: (id: string, updates: Partial<WaveSource>) => void;
  onAdd: () => void;
}

function SliderField({
  label,
  value,
  min,
  max,
  step,
  format,
  onChange,
  accent,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  format: (v: number) => string;
  onChange: (v: number) => void;
  accent: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between items-center">
        <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">{label}</span>
        <span className="text-xs font-mono text-white bg-white/10 px-2 py-0.5 rounded">
          {format(value)}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
        style={
          {
            background: `linear-gradient(to right, ${accent} 0%, ${accent} ${((value - min) / (max - min)) * 100}%, rgba(255,255,255,0.12) ${((value - min) / (max - min)) * 100}%, rgba(255,255,255,0.12) 100%)`,
          } as React.CSSProperties
        }
        aria-label={label}
      />
    </div>
  );
}

export function SourcePanel({
  sources,
  selectedId,
  colorTheme,
  onSelect,
  onRemove,
  onUpdate,
  onAdd,
}: SourcePanelProps) {
  const accent = THEME_ACCENT[colorTheme];
  const selected = sources.find((s) => s.id === selectedId);

  return (
    <div className="flex flex-col h-full gap-3 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-2">
          <Radio size={16} style={{ color: accent }} />
          <h2 className="text-sm font-semibold text-white">Wave Sources</h2>
          <span className="text-xs bg-white/10 text-slate-300 px-2 py-0.5 rounded-full">
            {sources.length}
          </span>
        </div>
        <button
          onClick={onAdd}
          className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg font-medium transition-all active:scale-95"
          style={{ background: `${accent}22`, color: accent, border: `1px solid ${accent}44` }}
          aria-label="Add wave source"
        >
          <Plus size={13} />
          Add
        </button>
      </div>

      {/* Source list */}
      <div className="flex flex-col gap-2 overflow-y-auto flex-1 pr-1 min-h-0">
        <AnimatePresence>
          {sources.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center text-slate-500 text-xs py-6"
            >
              Click the canvas to add a wave source
            </motion.div>
          )}
          {sources.map((source) => (
            <motion.div
              key={source.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
              onClick={() => onSelect(source.id)}
              className={clsx(
                'rounded-xl p-3 cursor-pointer transition-all border',
                source.id === selectedId
                  ? 'border-white/20 bg-white/10'
                  : 'border-white/5 bg-white/[0.03] hover:bg-white/[0.07]'
              )}
              style={
                source.id === selectedId
                  ? { boxShadow: `0 0 0 1px ${accent}44, 0 4px 20px ${accent}22` }
                  : {}
              }
            >
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <div
                    className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                    style={{ background: source.active ? accent : '#475569' }}
                  />
                  <span className="text-sm font-semibold text-white">{source.label}</span>
                  <span className="text-xs text-slate-500 font-mono">
                    {source.frequency.toFixed(1)} Hz
                  </span>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onUpdate(source.id, { active: !source.active });
                    }}
                    className="p-1 rounded hover:bg-white/10 transition-colors text-slate-400 hover:text-white"
                    aria-label={source.active ? 'Mute source' : 'Activate source'}
                  >
                    {source.active ? <Eye size={13} /> : <EyeOff size={13} />}
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemove(source.id);
                    }}
                    className="p-1 rounded hover:bg-red-500/20 transition-colors text-slate-400 hover:text-red-400"
                    aria-label={`Remove source ${source.label}`}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>

              <div className="text-xs text-slate-500 font-mono">
                ({(source.x * 100).toFixed(0)}%, {(source.y * 100).toFixed(0)}%)
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Selected source editor */}
      <AnimatePresence>
        {selected && (
          <motion.div
            key={selected.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.2 }}
            className="flex-shrink-0 rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-md p-4 flex flex-col gap-3"
            style={{ boxShadow: `inset 0 1px 0 ${accent}22` }}
          >
            <div className="flex items-center gap-2 mb-1">
              <div
                className="w-2 h-2 rounded-full"
                style={{ background: accent, boxShadow: `0 0 6px ${accent}` }}
              />
              <span className="text-xs font-semibold text-white uppercase tracking-wider">
                Edit {selected.label}
              </span>
            </div>

            <SliderField
              label="Frequency"
              value={selected.frequency}
              min={0.5}
              max={8}
              step={0.1}
              format={(v) => `${v.toFixed(1)} Hz`}
              onChange={(v) => onUpdate(selected.id, { frequency: v })}
              accent={accent}
            />

            <SliderField
              label="Amplitude"
              value={selected.amplitude}
              min={0}
              max={2}
              step={0.05}
              format={(v) => v.toFixed(2)}
              onChange={(v) => onUpdate(selected.id, { amplitude: v })}
              accent={accent}
            />

            <SliderField
              label="Phase"
              value={selected.phase}
              min={0}
              max={Math.PI * 2}
              step={0.05}
              format={(v) => `${((v / (Math.PI * 2)) * 360).toFixed(0)}°`}
              onChange={(v) => onUpdate(selected.id, { phase: v })}
              accent={accent}
            />

            {/* Wavelength indicator */}
            <div className="mt-1 text-xs text-slate-500 flex justify-between">
              <span>λ = {(0.15 / selected.frequency * 100).toFixed(1)}% canvas</span>
              <span>φ = {((selected.phase / (Math.PI * 2)) * 360).toFixed(0)}°</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
