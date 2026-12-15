import { useEffect, useRef } from 'react';
import { ThemeMode } from '../hooks/useTheme';
import {
  useIsSmallScreen,
  usePrefersReducedMotion,
} from '../hooks/useMotionPreferences';

interface Point {
  x: number;
  y: number;
}

interface TracePath {
  points: Point[];
  lengths: number[];
  totalLength: number;
  speed: number;
  offset: number;
  pulseCount: number;
}

interface EceBackgroundProps {
  theme: ThemeMode;
}

function buildTraces(width: number, height: number, small: boolean): TracePath[] {
  const specs: Array<{ pts: Array<[number, number]>; speed: number; offset: number; pulses: number }> = [
    {
      pts: [
        [0.02, 0.14],
        [0.14, 0.14],
        [0.19, 0.21],
        [0.19, 0.42],
        [0.11, 0.5],
        [0.11, 0.72],
      ],
      speed: 44,
      offset: 0.1,
      pulses: 2,
    },
    {
      pts: [
        [0.98, 0.18],
        [0.85, 0.18],
        [0.8, 0.25],
        [0.8, 0.46],
        [0.89, 0.55],
        [0.89, 0.82],
      ],
      speed: 38,
      offset: 0.45,
      pulses: 2,
    },
    {
      pts: [
        [0.04, 0.86],
        [0.18, 0.86],
        [0.24, 0.78],
        [0.44, 0.78],
        [0.5, 0.85],
        [0.68, 0.85],
      ],
      speed: 52,
      offset: 0.7,
      pulses: 1,
    },
    {
      pts: [
        [0.32, 0.04],
        [0.32, 0.12],
        [0.38, 0.18],
        [0.58, 0.18],
        [0.64, 0.11],
        [0.74, 0.11],
      ],
      speed: 40,
      offset: 0.25,
      pulses: 1,
    },
    {
      pts: [
        [0.95, 0.64],
        [0.76, 0.64],
        [0.7, 0.58],
        [0.54, 0.58],
      ],
      speed: 34,
      offset: 0.6,
      pulses: 1,
    },
    {
      pts: [
        [0.05, 0.36],
        [0.26, 0.36],
        [0.31, 0.43],
        [0.31, 0.61],
      ],
      speed: 36,
      offset: 0.85,
      pulses: 1,
    },
  ];

  const activeSpecs = small ? specs.slice(0, 4) : specs;

  return activeSpecs.map((spec) => {
    const points = spec.pts.map(([nx, ny]) => ({
      x: nx * width,
      y: ny * height,
    }));
    const lengths: number[] = [];
    let totalLength = 0;
    for (let i = 0; i < points.length - 1; i++) {
      const dx = points[i + 1].x - points[i].x;
      const dy = points[i + 1].y - points[i].y;
      const len = Math.hypot(dx, dy);
      lengths.push(len);
      totalLength += len;
    }
    return {
      points,
      lengths,
      totalLength: Math.max(totalLength, 1),
      speed: spec.speed,
      offset: spec.offset,
      pulseCount: spec.pulses,
    };
  });
}

function sampleTracePoint(trace: TracePath, distance: number): Point {
  let remaining = ((distance % trace.totalLength) + trace.totalLength) % trace.totalLength;
  for (let i = 0; i < trace.lengths.length; i++) {
    const segLen = trace.lengths[i];
    if (remaining <= segLen || i === trace.lengths.length - 1) {
      const t = segLen === 0 ? 0 : remaining / segLen;
      const a = trace.points[i];
      const b = trace.points[i + 1];
      return {
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
      };
    }
    remaining -= segLen;
  }
  return trace.points[0];
}

export function EceBackground({ theme }: EceBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const isSmallScreen = useIsSmallScreen();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let traces: TracePath[] = [];
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let isVisible = !document.hidden;

    const setupSize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const maxDpr = isSmallScreen ? 1.5 : 2;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      traces = buildTraces(width, height, isSmallScreen);
    };

    const drawFrame = (timeSec: number) => {
      ctx.clearRect(0, 0, width, height);

      const isDark = theme === 'dark';
      const gridMinor = isDark
        ? 'rgba(234, 230, 214, 0.032)'
        : 'rgba(10, 42, 32, 0.045)';
      const gridMajor = isDark
        ? 'rgba(208, 138, 78, 0.065)'
        : 'rgba(10, 42, 32, 0.075)';
      const traceStroke = isDark
        ? 'rgba(208, 138, 78, 0.14)'
        : 'rgba(184, 110, 48, 0.16)';
      const viaFill = isDark ? '#071F17' : '#F3EFE3';
      const viaStroke = isDark
        ? 'rgba(208, 138, 78, 0.28)'
        : 'rgba(184, 110, 48, 0.34)';
      const pulseCore = isDark
        ? 'rgba(235, 179, 120, 0.82)'
        : 'rgba(184, 110, 48, 0.78)';
      const pulseHalo = isDark
        ? 'rgba(208, 138, 78, 0.28)'
        : 'rgba(184, 110, 48, 0.22)';
      const wavePrimary = isDark
        ? 'rgba(208, 138, 78, 0.09)'
        : 'rgba(184, 110, 48, 0.1)';
      const waveSecondary = isDark
        ? 'rgba(234, 230, 214, 0.055)'
        : 'rgba(10, 42, 32, 0.06)';

      // 1. Subtle PCB grid
      const step = isSmallScreen ? 44 : 36;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x <= width; x += step) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, height);
      }
      for (let y = 0; y <= height; y += step) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(width, y + 0.5);
      }
      ctx.strokeStyle = gridMinor;
      ctx.stroke();

      const majorStep = step * 4;
      ctx.beginPath();
      for (let x = 0; x <= width; x += majorStep) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, height);
      }
      for (let y = 0; y <= height; y += majorStep) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(width, y + 0.5);
      }
      ctx.strokeStyle = gridMajor;
      ctx.stroke();

      // 2. Faint drifting sine and RF carrier waveforms
      const waveSampleStep = isSmallScreen ? 10 : 6;
      const waves = isSmallScreen
        ? [
            {
              yRatio: 0.34,
              amp: 20,
              freq: 0.011,
              speed: 0.35,
              carrierFreq: 0.045,
              color: wavePrimary,
            },
            {
              yRatio: 0.72,
              amp: 16,
              freq: 0.0085,
              speed: -0.25,
              carrierFreq: 0,
              color: waveSecondary,
            },
          ]
        : [
            {
              yRatio: 0.28,
              amp: 24,
              freq: 0.009,
              speed: 0.38,
              carrierFreq: 0.052,
              color: wavePrimary,
            },
            {
              yRatio: 0.56,
              amp: 18,
              freq: 0.007,
              speed: -0.28,
              carrierFreq: 0,
              color: waveSecondary,
            },
            {
              yRatio: 0.82,
              amp: 22,
              freq: 0.012,
              speed: 0.22,
              carrierFreq: 0.038,
              color: wavePrimary,
            },
          ];

      for (const w of waves) {
        ctx.beginPath();
        const baseY = height * w.yRatio;
        for (let x = 0; x <= width; x += waveSampleStep) {
          const envelope = Math.sin(x * w.freq + timeSec * w.speed);
          const carrier = w.carrierFreq
            ? Math.sin(x * w.carrierFreq - timeSec * 1.1)
            : 1;
          const y = baseY + envelope * carrier * w.amp;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = w.color;
        ctx.lineWidth = 1.25;
        ctx.stroke();
      }

      // 3. Copper circuit-board traces and vias
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (const trace of traces) {
        ctx.beginPath();
        trace.points.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.strokeStyle = traceStroke;
        ctx.lineWidth = 1.4;
        ctx.stroke();

        // Solder pads / vias at endpoints and select bends
        trace.points.forEach((pt, idx) => {
          if (idx === 0 || idx === trace.points.length - 1 || idx === 2) {
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, 3.2, 0, Math.PI * 2);
            ctx.fillStyle = viaFill;
            ctx.fill();
            ctx.strokeStyle = viaStroke;
            ctx.lineWidth = 1.3;
            ctx.stroke();
          }
        });

        // 4. Signal pulses travelling along the copper traces
        if (!reducedMotion) {
          for (let p = 0; p < trace.pulseCount; p++) {
            const dist =
              timeSec * trace.speed +
              (trace.offset + p / trace.pulseCount) * trace.totalLength;
            const head = sampleTracePoint(trace, dist);

            ctx.beginPath();
            ctx.arc(head.x, head.y, 6, 0, Math.PI * 2);
            ctx.fillStyle = pulseHalo;
            ctx.fill();

            ctx.beginPath();
            ctx.arc(head.x, head.y, 2.3, 0, Math.PI * 2);
            ctx.fillStyle = pulseCore;
            ctx.fill();
          }
        }
      }
    };

    const tick = (now: number) => {
      if (!isVisible || reducedMotion) return;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;
      drawFrame(elapsed);
      rafId = requestAnimationFrame(tick);
    };

    const handleVisibility = () => {
      isVisible = !document.hidden;
      if (isVisible && !reducedMotion) {
        lastTime = performance.now();
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(tick);
      } else {
        cancelAnimationFrame(rafId);
      }
    };

    const handleResize = () => {
      setupSize();
      drawFrame(elapsed);
    };

    setupSize();
    drawFrame(0);

    if (!reducedMotion && isVisible) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(tick);
    }

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('resize', handleResize);
    };
  }, [theme, reducedMotion, isSmallScreen]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
