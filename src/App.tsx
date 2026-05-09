import { useRef } from 'react';
import { motion } from 'framer-motion';
import { Info } from 'lucide-react';
import { WaveCanvas } from './components/WaveCanvas';
import { SourcePanel } from './components/SourcePanel';
import { ControlBar } from './components/ControlBar';
import { PresetSelector } from './components/PresetSelector';
import { useWaveSimulation } from './hooks/useWaveSimulation';
import { THEME_ACCENT } from './utils/colormap';

export default function App() {
  const {
    state,
    addSource,
    removeSource,
    updateSource,
    selectSource,
    setPlaying,
    setSpeed,
    setTheme,
    loadPreset,
    toggleGrid,
    togglePhaseRings,
    clearSources,
  } = useWaveSimulation();

  const timeResetRef = useRef<() => void>(() => {});

  const accent = THEME_ACCENT[state.colorTheme];

  const handleAddSourceCenter = () => {
    addSource(
      0.3 + Math.random() * 0.4,
      0.3 + Math.random() * 0.4
    );
  };

  return (
    <div className="min-h-screen bg-[#080a12] text-white flex flex-col overflow-hidden" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
      {/* Top control bar */}
      <ControlBar
        isPlaying={state.isPlaying}
        speed={state.speed}
        colorTheme={state.colorTheme}
        showGrid={state.showGrid}
        showPhaseRings={state.showPhaseRings}
        sourceCount={state.sources.length}
        onTogglePlay={() => setPlaying(!state.isPlaying)}
        onReset={() => timeResetRef.current()}
        onClear={clearSources}
        onSpeedChange={setSpeed}
        onThemeChange={setTheme}
        onToggleGrid={toggleGrid}
        onTogglePhaseRings={togglePhaseRings}
      />

      {/* Main layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Canvas area */}
        <div className="flex-1 relative overflow-hidden">
          {/* Canvas container with glassmorphism border */}
          <motion.div
            className="absolute inset-3 rounded-2xl overflow-hidden"
            style={{
              border: `1px solid rgba(255,255,255,0.08)`,
              boxShadow: `0 0 40px ${accent}18, inset 0 1px 0 rgba(255,255,255,0.05)`,
            }}
            animate={{ boxShadow: `0 0 40px ${accent}18, inset 0 1px 0 rgba(255,255,255,0.05)` }}
            transition={{ duration: 0.5 }}
          >
            <WaveCanvas
              sources={state.sources}
              selectedId={state.selectedId}
              isPlaying={state.isPlaying}
              speed={state.speed}
              colorTheme={state.colorTheme}
              showGrid={state.showGrid}
              showPhaseRings={state.showPhaseRings}
              onAddSource={addSource}
              onSelectSource={selectSource}
              onMoveSource={(id, x, y) => updateSource(id, { x, y })}
            />
          </motion.div>

          {/* Hint overlay when no sources */}
          {state.sources.length === 0 && (
            <div className="absolute inset-3 flex items-center justify-center pointer-events-none">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center"
              >
                <div
                  className="text-6xl mb-4 opacity-30"
                  style={{ filter: `drop-shadow(0 0 20px ${accent})` }}
                >
                  ∿
                </div>
                <p className="text-slate-400 text-lg font-medium">Click anywhere on the canvas</p>
                <p className="text-slate-600 text-sm mt-1">to place a wave source</p>
              </motion.div>
            </div>
          )}

          {/* Info badge */}
          <div className="absolute bottom-6 left-6 flex items-center gap-2 bg-black/40 backdrop-blur-sm border border-white/8 rounded-lg px-3 py-1.5">
            <Info size={12} className="text-slate-500" />
            <span className="text-xs text-slate-400">
              {state.sources.filter((s) => s.active).length} active source
              {state.sources.filter((s) => s.active).length !== 1 ? 's' : ''} · Click to add · Drag to move
            </span>
          </div>
        </div>

        {/* Right sidebar */}
        <div className="w-72 flex flex-col border-l border-white/5 bg-white/[0.02] overflow-hidden">
          {/* Sidebar inner scroll */}
          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-6">
            {/* Sources panel */}
            <div className="flex flex-col min-h-0" style={{ maxHeight: '50vh' }}>
              <SourcePanel
                sources={state.sources}
                selectedId={state.selectedId}
                colorTheme={state.colorTheme}
                onSelect={selectSource}
                onRemove={removeSource}
                onUpdate={updateSource}
                onAdd={handleAddSourceCenter}
              />
            </div>

            {/* Divider */}
            <div className="h-px bg-white/5" />

            {/* Presets */}
            <PresetSelector currentTheme={state.colorTheme} onLoad={loadPreset} />
          </div>

          {/* Sidebar footer */}
          <div className="border-t border-white/5 px-4 py-3 flex-shrink-0">
            <p className="text-xs text-slate-600 text-center">
              Wave Lab · 2D Interference Simulator
            </p>
            <p className="text-xs text-slate-700 text-center mt-0.5">
              ψ = Σ A·e<sup>−αr</sup>·cos(ωt − kr + φ)
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
