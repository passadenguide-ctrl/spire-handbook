import React, { useEffect, useMemo, useRef } from 'react';

interface ShardData {
  id: number;
  points: string;
  cx: number;
  cy: number;
  dist: number;
  angle: number;
  fill: string;
  stroke: string;
  strokeWidth: number;
  rx: number;
  ry: number;
  rz: number;
  delayMs: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  decay: number;
  star: boolean;
}

interface StainedGlassVeilProps {
  /** Whether the mosaic veil is currently covering the artwork. */
  isCovered: boolean;
  /** Incremented whenever an unlock burst should fire particles. */
  burstTrigger: number;
  /** Theme flag (true = Going Dark indigo/cyan, false = Classic crimson/gold). */
  isGoingDark: boolean;
  /** Unlock animation preset: radial shatter or horizontal top-to-bottom scan beam. */
  mode?: 'shatter' | 'scan';
  /** Text rendered inside the central seal stamp when covered. */
  stampText?: string;
  /** Subtitle under the seal stamp when covered. */
  subtitleText?: string;
  /** Hint below the seal stamp when covered. */
  hintText?: string;
  /** Optional class override. */
  className?: string;
}

const W = 400;
const H = 600;
const COLS = 6;
const ROWS = 9;

function buildShards(isGoingDark: boolean): ShardData[] {
  const cellW = W / COLS;
  const cellH = H / ROWS;

  let seed = 7331;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const pts: Array<Array<{ x: number; y: number }>> = [];
  for (let r = 0; r <= ROWS; r++) {
    const row: Array<{ x: number; y: number }> = [];
    for (let c = 0; c <= COLS; c++) {
      const jx = c === 0 || c === COLS ? 0 : (rand() - 0.5) * cellW * 0.58;
      const jy = r === 0 || r === ROWS ? 0 : (rand() - 0.5) * cellH * 0.58;
      row.push({ x: c * cellW + jx, y: r * cellH + jy });
    }
    pts.push(row);
  }

  const palette = isGoingDark
    ? ['#040710', '#0a1530', '#10214a', '#1d4ed8', '#2c5ec4', '#3b73d9', '#5e9ae6']
    : ['#090a0d', '#111218', '#181417', '#2b0f13', '#1c1e24', '#401218', '#0e0f13'];

  const shards: ShardData[] = [];
  let idCounter = 0;

  const pushShard = (vertices: Array<{ x: number; y: number }>) => {
    const cx = vertices.reduce((a, p) => a + p.x, 0) / vertices.length;
    const cy = vertices.reduce((a, p) => a + p.y, 0) / vertices.length;
    const dist = Math.hypot(cx - W / 2, cy - H * 0.45);
    const normDist = Math.min(1, dist / 300);

    let idx = Math.floor(rand() * (palette.length - 1));
    if (normDist < 0.55 && rand() > 0.35) idx = Math.min(palette.length - 1, idx + 1);
    if (normDist > 0.78 && rand() > 0.3) idx = Math.max(0, idx - 1);

    shards.push({
      id: idCounter++,
      points: vertices.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' '),
      cx,
      cy,
      dist,
      angle: Math.atan2(cy - H * 0.45, cx - W / 2),
      fill: palette[idx],
      stroke: isGoingDark ? (rand() > 0.55 ? '#94a3b8' : '#475569') : '#2f323b',
      strokeWidth: rand() > 0.7 ? 2 : 1.4,
      rx: (rand() - 0.5) * 140,
      ry: (rand() - 0.5) * 140,
      rz: (rand() - 0.5) * 95,
      delayMs: 60 + Math.round((dist / 300) * 340),
    });
  };

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const p00 = pts[r][c];
      const p10 = pts[r][c + 1];
      const p11 = pts[r + 1][c + 1];
      const p01 = pts[r + 1][c];

      if (rand() > 0.35) {
        if (rand() > 0.5) {
          pushShard([p00, p10, p11]);
          pushShard([p00, p11, p01]);
        } else {
          pushShard([p00, p10, p01]);
          pushShard([p10, p11, p01]);
        }
      } else {
        pushShard([p00, p10, p11, p01]);
      }
    }
  }

  return shards;
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
  alpha: number
): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  const inner = r * 0.24;
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4;
    const rad = i % 2 === 0 ? r : inner;
    const px = x + Math.cos(ang) * rad;
    const py = y + Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export const StainedGlassVeil: React.FC<StainedGlassVeilProps> = ({
  isCovered,
  burstTrigger,
  isGoingDark,
  mode = 'scan',
  stampText = 'СОВЕРШЕННО СЕКРЕТНО',
  subtitleText = '[ГРАФИЧЕСКИЕ ДАННЫЕ ЗАСЕКРЕЧЕНЫ]',
  hintText = 'НАЖМИТЕ ДЛЯ ВВОДА КОДОВОГО СЛОВА',
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const shardElsRef = useRef<Array<SVGPolygonElement | null>>([]);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number | null>(null);
  const lastBurstRef = useRef(0);

  const shards = useMemo(() => buildShards(isGoingDark), [isGoingDark]);

  // Keep canvas sized and animate burst particles only when particles exist
  const startParticleLoop = () => {
    if (rafRef.current !== null) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const tick = () => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) {
        rafRef.current = null;
        return;
      }
      ctx.clearRect(0, 0, rect.width, rect.height);
      const color = isGoingDark ? '#e2f2ff' : '#ff6b74';
      const arr = particlesRef.current;

      for (let i = arr.length - 1; i >= 0; i--) {
        const p = arr[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.04;
        p.vx *= 0.985;
        p.life -= p.decay;
        if (p.life <= 0) {
          arr.splice(i, 1);
          continue;
        }
        if (p.star) {
          drawFourPointStar(ctx, p.x, p.y, p.size * 1.4, color, p.life);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.45, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.globalAlpha = p.life;
          ctx.fill();
          ctx.globalAlpha = 1;
        }
      }

      if (arr.length > 0) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        ctx.clearRect(0, 0, rect.width, rect.height);
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    if (burstTrigger <= 0 || burstTrigger === lastBurstRef.current) return;
    lastBurstRef.current = burstTrigger;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const rect = containerRef.current?.getBoundingClientRect();
    const canvas = canvasRef.current;
    if (!rect || !canvas) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    const ctx = canvas.getContext('2d');
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (mode === 'scan') {
      // Spawn cyan spark trail cascading down with the horizontal scan beam
      const spawnStart = performance.now();
      const scanDuration = 1050;
      const emitTimers: number[] = [];
      for (let row = 0; row < 12; row++) {
        const delay = Math.round((row / 12) * scanDuration);
        const id = window.setTimeout(() => {
          const y = ((performance.now() - spawnStart) / scanDuration) * rect.height;
          for (let i = 0; i < 6; i++) {
            particlesRef.current.push({
              x: rect.width * (0.08 + Math.random() * 0.84),
              y: Math.min(rect.height, Math.max(0, y)),
              vx: (Math.random() - 0.5) * 2.2,
              vy: (Math.random() - 0.2) * 1.8,
              size: Math.random() * 3.4 + 1.4,
              life: 1,
              decay: 0.02 + Math.random() * 0.024,
              star: Math.random() > 0.35,
            });
          }
          startParticleLoop();
        }, delay);
        emitTimers.push(id);
      }
      return () => {
        emitTimers.forEach(id => window.clearTimeout(id));
      };
    }

    const cx = rect.width / 2;
    const cy = rect.height * 0.42;
    for (let i = 0; i < 34; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (1.1 + Math.random() * 3.8) * 1.2;
      particlesRef.current.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.6,
        size: Math.random() * 4.2 + 1.8,
        life: 1,
        decay: 0.015 + Math.random() * 0.022,
        star: Math.random() > 0.35,
      });
    }
    startParticleLoop();
  }, [burstTrigger, isGoingDark, mode]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isCovered) return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;

    const mx = ((e.clientX - rect.left) / rect.width) * W;
    const my = ((e.clientY - rect.top) / rect.height) * H;

    for (let i = 0; i < shards.length; i++) {
      const el = shardElsRef.current[i];
      if (!el) continue;
      const s = shards[i];
      const d = Math.hypot(s.cx - mx, s.cy - my);
      if (d < 92) {
        const boost = 1 + (1 - d / 92) * 0.68;
        el.style.filter = `brightness(${boost.toFixed(2)})`;
      } else {
        el.style.filter = '';
      }
    }
  };

  const handleMouseLeave = () => {
    for (let i = 0; i < shardElsRef.current.length; i++) {
      const el = shardElsRef.current[i];
      if (el) el.style.filter = '';
    }
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`absolute inset-0 z-10 overflow-hidden select-none ${
        isCovered ? 'pointer-events-auto' : 'pointer-events-none'
      } ${className}`}
    >
      {/* Procedural Stained-Glass Mosaic */}
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full overflow-visible"
        aria-hidden="true"
      >
        {shards.map((s, idx) => {
          const isScanMode = mode === 'scan';
          const dx = isScanMode ? s.rx * 0.25 : Math.cos(s.angle) * 85 + s.rx * 0.4;
          const dy = isScanMode ? 28 : Math.sin(s.angle) * 75 + 52;
          const unlockDelayMs = isScanMode
            ? Math.round((s.cy / H) * 980)
            : s.delayMs;
          const reassembleDelay = Math.round((1 - Math.min(1, s.dist / 300)) * 180);

          return (
            <polygon
              key={s.id}
              ref={el => {
                shardElsRef.current[idx] = el;
              }}
              points={s.points}
              fill={s.fill}
              stroke={s.stroke}
              strokeWidth={s.strokeWidth}
              strokeLinejoin="bevel"
              style={{
                transformBox: 'fill-box',
                transformOrigin: 'center center',
                willChange: 'transform, opacity, filter',
                opacity: isCovered ? 1 : 0,
                transform: isCovered
                  ? 'translate3d(0, 0, 0) rotate(0deg) scale(1)'
                  : isScanMode
                    ? `translate3d(${dx.toFixed(1)}px, ${dy}px, 0) scale(0.75)`
                    : `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) rotate(${s.rz.toFixed(1)}deg) scale(0.32)`,
                transition: isCovered
                  ? `transform 620ms cubic-bezier(0.22, 1, 0.36, 1) ${reassembleDelay}ms, opacity 460ms ease-out ${reassembleDelay}ms, filter 180ms ease`
                  : isScanMode
                    ? `transform 580ms ease-out ${unlockDelayMs}ms, opacity 520ms ease-out ${unlockDelayMs}ms, filter 180ms ease`
                    : `transform 820ms cubic-bezier(0.22, 1, 0.36, 1) ${unlockDelayMs}ms, opacity 680ms ease-out ${unlockDelayMs}ms, filter 180ms ease`,
              }}
            />
          );
        })}
      </svg>

      {/* Atmospheric mist inside the veil */}
      <div
        aria-hidden="true"
        className={`absolute inset-[-15%] pointer-events-none transition-opacity duration-500 ${
          isCovered ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          background: isGoingDark
            ? 'radial-gradient(ellipse 52% 30% at 22% 76%, rgba(123,196,249,0.2) 0%, transparent 72%), radial-gradient(ellipse 46% 26% at 80% 24%, rgba(226,239,255,0.16) 0%, transparent 72%)'
            : 'radial-gradient(ellipse 50% 30% at 50% 50%, rgba(200,40,41,0.16) 0%, transparent 72%)',
        }}
      />

      {/* Shockwave flash ring on shatter */}
      {burstTrigger > 0 && mode === 'shatter' && (
        <div
          key={burstTrigger}
          aria-hidden="true"
          className={`absolute inset-0 pointer-events-none border-2 spire-veil-shockwave ${
            isGoingDark ? 'border-[#7bc4f9]' : 'border-[#ff5c67]'
          }`}
        />
      )}

      {/* Horizontal Scan Beam (Going Dark 'scan' mode) */}
      {burstTrigger > 0 && mode === 'scan' && !isCovered && (
        <div key={`scan-${burstTrigger}`} aria-hidden="true" className="spire-scan-beam" />
      )}

      {/* Central Seal Stamp */}
      <div
        className={`absolute inset-0 flex flex-col items-center justify-center p-5 text-center pointer-events-none transition-all duration-500 ${
          isCovered ? 'opacity-100 scale-100' : 'opacity-0 scale-110'
        }`}
      >
        <div
          className={`px-4 py-2 border-2 font-condensed text-lg sm:text-xl font-bold uppercase tracking-[0.14em] whitespace-nowrap -rotate-4 ${
            isGoingDark
              ? 'bg-[#0a1530]/95 border-[#94a3b8] text-[#f2f7ff] shadow-[0_0_24px_rgba(44,94,196,0.52)]'
              : 'bg-ink-void/95 border-hellboy-crimson text-hellboy-crimson ink-shadow'
          }`}
        >
          {stampText}
        </div>
        <div
          className={`mt-3 px-3 py-1 border font-mono text-[10px] font-bold uppercase tracking-[0.12em] ${
            isGoingDark
              ? 'bg-[#040710]/90 border-[#64748b]/60 text-[#a9c6e8]'
              : 'bg-ink-charcoal/95 border-stone-slate text-ash-muted'
          }`}
        >
          {subtitleText}
        </div>
        <span
          className={`mt-2.5 font-mono text-[10px] uppercase tracking-wider ${
            isGoingDark ? 'text-[#e2efff]/85' : 'text-spire-gold'
          }`}
        >
          {hintText}
        </span>
      </div>

      {/* Spark / Star Particle Burst Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none z-20"
      />
    </div>
  );
};
