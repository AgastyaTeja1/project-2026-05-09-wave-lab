import { useRef, useEffect, useCallback } from 'react';
import type { WaveSource, ColorTheme } from '../types/wave';
import { computeAmplitude } from '../engine/WaveEngine';
import { amplitudeToColor, THEME_ACCENT } from '../utils/colormap';

const COMPUTE_W = 320;
const COMPUTE_H = 220;

interface WaveCanvasProps {
  sources: WaveSource[];
  selectedId: string | null;
  isPlaying: boolean;
  speed: number;
  colorTheme: ColorTheme;
  showGrid: boolean;
  showPhaseRings: boolean;
  onAddSource: (x: number, y: number) => void;
  onSelectSource: (id: string | null) => void;
  onMoveSource: (id: string, x: number, y: number) => void;
}

export function WaveCanvas({
  sources,
  selectedId,
  isPlaying,
  speed,
  colorTheme,
  showGrid,
  showPhaseRings,
  onAddSource,
  onSelectSource,
  onMoveSource,
}: WaveCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const timeRef = useRef(0);
  const animRef = useRef(0);
  const lastTsRef = useRef<number | null>(null);
  const sourcesRef = useRef(sources);
  const isPlayingRef = useRef(isPlaying);
  const speedRef = useRef(speed);
  const colorThemeRef = useRef(colorTheme);
  const showGridRef = useRef(showGrid);
  const showPhaseRingsRef = useRef(showPhaseRings);
  const selectedIdRef = useRef(selectedId);
  const draggingRef = useRef<{ id: string; startX: number; startY: number } | null>(null);

  // Keep refs in sync
  sourcesRef.current = sources;
  isPlayingRef.current = isPlaying;
  speedRef.current = speed;
  colorThemeRef.current = colorTheme;
  showGridRef.current = showGrid;
  showPhaseRingsRef.current = showPhaseRings;
  selectedIdRef.current = selectedId;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const offscreen = document.createElement('canvas');
    offscreen.width = COMPUTE_W;
    offscreen.height = COMPUTE_H;
    const offCtx = offscreen.getContext('2d')!;

    const imageData = offCtx.createImageData(COMPUTE_W, COMPUTE_H);
    const data = imageData.data;

    function render(timestamp: number) {
      const dt = lastTsRef.current !== null ? (timestamp - lastTsRef.current) / 1000 : 0;
      lastTsRef.current = timestamp;

      if (isPlayingRef.current) {
        timeRef.current += dt * speedRef.current;
      }

      const t = timeRef.current;
      const theme = colorThemeRef.current;
      const srcs = sourcesRef.current;
      const W = canvas!.width;
      const H = canvas!.height;

      // Compute wave field at low resolution
      for (let gy = 0; gy < COMPUTE_H; gy++) {
        for (let gx = 0; gx < COMPUTE_W; gx++) {
          // Map grid coords to canvas pixel coords
          const px = (gx / COMPUTE_W) * W;
          const py = (gy / COMPUTE_H) * H;
          const amp = computeAmplitude(px, py, W, H, srcs, t);
          const [r, g, b] = amplitudeToColor(amp, theme);
          const idx = (gy * COMPUTE_W + gx) * 4;
          data[idx] = r;
          data[idx + 1] = g;
          data[idx + 2] = b;
          data[idx + 3] = 255;
        }
      }

      offCtx.putImageData(imageData, 0, 0);

      // Scale up to full canvas
      ctx!.imageSmoothingEnabled = true;
      ctx!.imageSmoothingQuality = 'medium';
      ctx!.drawImage(offscreen, 0, 0, W, H);

      // Grid overlay
      if (showGridRef.current) {
        ctx!.strokeStyle = 'rgba(255,255,255,0.05)';
        ctx!.lineWidth = 1;
        const step = W / 10;
        for (let gx = step; gx < W; gx += step) {
          ctx!.beginPath();
          ctx!.moveTo(gx, 0);
          ctx!.lineTo(gx, H);
          ctx!.stroke();
        }
        const ystep = H / 10;
        for (let gy = ystep; gy < H; gy += ystep) {
          ctx!.beginPath();
          ctx!.moveTo(0, gy);
          ctx!.lineTo(W, gy);
          ctx!.stroke();
        }
      }

      // Draw source markers
      for (const source of srcs) {
        if (!source.active) continue;
        const sx = source.x * W;
        const sy = source.y * H;
        const isSelected = source.id === selectedIdRef.current;
        const accent = THEME_ACCENT[theme];

        // Phase rings (wavelength circles)
        if (showPhaseRingsRef.current) {
          const wavelengthPx = (W * 0.15) / source.frequency;
          ctx!.setLineDash([4, 4]);
          for (let n = 1; n <= 6; n++) {
            const r = n * wavelengthPx;
            ctx!.beginPath();
            ctx!.arc(sx, sy, r, 0, Math.PI * 2);
            ctx!.strokeStyle = `rgba(255,255,255,${0.12 / n})`;
            ctx!.lineWidth = 1;
            ctx!.stroke();
          }
          ctx!.setLineDash([]);
        }

        // Glow effect
        const grad = ctx!.createRadialGradient(sx, sy, 0, sx, sy, isSelected ? 28 : 18);
        grad.addColorStop(0, `${accent}cc`);
        grad.addColorStop(0.4, `${accent}66`);
        grad.addColorStop(1, 'transparent');
        ctx!.beginPath();
        ctx!.arc(sx, sy, isSelected ? 28 : 18, 0, Math.PI * 2);
        ctx!.fillStyle = grad;
        ctx!.fill();

        // Core dot
        ctx!.beginPath();
        ctx!.arc(sx, sy, isSelected ? 8 : 6, 0, Math.PI * 2);
        ctx!.fillStyle = isSelected ? accent : '#ffffff';
        ctx!.fill();

        // Selection ring
        if (isSelected) {
          ctx!.beginPath();
          ctx!.arc(sx, sy, 14, 0, Math.PI * 2);
          ctx!.strokeStyle = accent;
          ctx!.lineWidth = 2;
          ctx!.stroke();
        }

        // Label
        ctx!.fillStyle = 'rgba(255,255,255,0.9)';
        ctx!.font = `bold ${isSelected ? 13 : 11}px monospace`;
        ctx!.textAlign = 'center';
        ctx!.fillText(source.label, sx, sy - (isSelected ? 22 : 18));
      }

      animRef.current = requestAnimationFrame(render);
    }

    animRef.current = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animRef.current);
      lastTsRef.current = null;
    };
  }, []); // runs once; reads from refs

  const getCanvasCoords = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current!;
      const rect = canvas.getBoundingClientRect();
      const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;
      return {
        x: (clientX - rect.left) / rect.width,
        y: (clientY - rect.top) / rect.height,
      };
    },
    []
  );

  const findSourceAt = useCallback(
    (nx: number, ny: number): WaveSource | null => {
      const canvas = canvasRef.current!;
      const W = canvas.width;
      const H = canvas.height;
      for (const source of sourcesRef.current) {
        const dx = (nx - source.x) * W;
        const dy = (ny - source.y) * H;
        if (dx * dx + dy * dy < 20 * 20) return source;
      }
      return null;
    },
    []
  );

  const handleMouseDown = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const { x, y } = getCanvasCoords(e);
      const hit = findSourceAt(x, y);
      if (hit) {
        draggingRef.current = { id: hit.id, startX: x, startY: y };
        onSelectSource(hit.id);
      } else {
        onSelectSource(null);
      }
    },
    [getCanvasCoords, findSourceAt, onSelectSource]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (!draggingRef.current) return;
      const { x, y } = getCanvasCoords(e);
      onMoveSource(draggingRef.current.id, Math.max(0, Math.min(1, x)), Math.max(0, Math.min(1, y)));
    },
    [getCanvasCoords, onMoveSource]
  );

  const handleMouseUp = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (!draggingRef.current) {
        // No drag happened — place new source
        const { x, y } = getCanvasCoords(e);
        const hit = findSourceAt(x, y);
        if (!hit) {
          onAddSource(x, y);
        }
      }
      draggingRef.current = null;
    },
    [getCanvasCoords, findSourceAt, onAddSource]
  );

  return (
    <canvas
      ref={canvasRef}
      width={800}
      height={550}
      className="w-full h-full cursor-crosshair select-none"
      style={{ imageRendering: 'auto' }}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={() => {
        draggingRef.current = null;
      }}
      aria-label="Wave interference simulation canvas. Click to add wave sources, drag to move them."
      role="img"
    />
  );
}
