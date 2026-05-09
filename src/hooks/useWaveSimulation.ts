import { useState, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { WaveSource, SimulationState, ColorTheme, Preset } from '../types/wave';
import { PRESETS } from '../utils/presets';

const DEFAULT_PRESET = PRESETS[1]; // Double slit

function makeSource(x: number, y: number, index: number): WaveSource {
  return {
    id: uuidv4(),
    x,
    y,
    frequency: 2.5,
    amplitude: 1.0,
    phase: 0,
    active: true,
    label: `S${index + 1}`,
  };
}

function applyPreset(preset: Preset): WaveSource[] {
  return preset.sources.map((s) => ({ ...s, id: uuidv4() }));
}

export function useWaveSimulation() {
  const [state, setState] = useState<SimulationState>({
    sources: applyPreset(DEFAULT_PRESET),
    selectedId: null,
    isPlaying: true,
    speed: 1,
    colorTheme: DEFAULT_PRESET.theme,
    showGrid: false,
    showPhaseRings: true,
  });

  const addSource = useCallback((x: number, y: number) => {
    setState((prev) => {
      const newSource = makeSource(x, y, prev.sources.length);
      return {
        ...prev,
        sources: [...prev.sources, newSource],
        selectedId: newSource.id,
      };
    });
  }, []);

  const removeSource = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      sources: prev.sources.filter((s) => s.id !== id),
      selectedId: prev.selectedId === id ? null : prev.selectedId,
    }));
  }, []);

  const updateSource = useCallback((id: string, updates: Partial<WaveSource>) => {
    setState((prev) => ({
      ...prev,
      sources: prev.sources.map((s) => (s.id === id ? { ...s, ...updates } : s)),
    }));
  }, []);

  const selectSource = useCallback((id: string | null) => {
    setState((prev) => ({ ...prev, selectedId: id }));
  }, []);

  const setPlaying = useCallback((isPlaying: boolean) => {
    setState((prev) => ({ ...prev, isPlaying }));
  }, []);

  const setSpeed = useCallback((speed: number) => {
    setState((prev) => ({ ...prev, speed }));
  }, []);

  const setTheme = useCallback((colorTheme: ColorTheme) => {
    setState((prev) => ({ ...prev, colorTheme }));
  }, []);

  const loadPreset = useCallback((preset: Preset) => {
    setState((prev) => ({
      ...prev,
      sources: applyPreset(preset),
      selectedId: null,
      colorTheme: preset.theme,
    }));
  }, []);

  const toggleGrid = useCallback(() => {
    setState((prev) => ({ ...prev, showGrid: !prev.showGrid }));
  }, []);

  const togglePhaseRings = useCallback(() => {
    setState((prev) => ({ ...prev, showPhaseRings: !prev.showPhaseRings }));
  }, []);

  const clearSources = useCallback(() => {
    setState((prev) => ({ ...prev, sources: [], selectedId: null }));
  }, []);

  return {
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
  };
}
