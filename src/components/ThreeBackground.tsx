import React, { useRef, useEffect, useCallback } from 'react';

interface Particle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  size: number;
  opacity: number;
  color: string;
}

interface ThreeBackgroundProps {
  enabled: boolean;
  performanceMode: 'high' | 'balanced' | 'low';
}

const COLORS = [
  'rgba(124, 95, 255,',   // violet
  'rgba(99, 68, 245,',    // indigo
  'rgba(34, 211, 238,',   // cyan
  'rgba(148, 120, 255,',  // light violet
];

function getParticleCount(perf: 'high' | 'balanced' | 'low'): number {
  if (perf === 'high')     return 55;
  if (perf === 'balanced') return 35;
  return 18;
}

function getConnectionDistance(perf: 'high' | 'balanced' | 'low'): number {
  if (perf === 'high')     return 160;
  if (perf === 'balanced') return 120;
  return 80;
}

/**
 * Lightweight 2.5D canvas particle background.
 * Replaces heavy Three.js for better performance & simpler setup.
 * Uses requestAnimationFrame with a fixed ~30fps budget for balanced mode.
 * Respects prefers-reduced-motion media query.
 */
const ThreeBackground: React.FC<ThreeBackgroundProps> = ({ enabled, performanceMode }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number>(0);
  const fpsThrottleRef = useRef<number>(0);
  const mouseRef = useRef({ x: 0, y: 0 });

  // Respect prefers-reduced-motion
  const prefersReduced = typeof window !== 'undefined'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;

  const initParticles = useCallback((width: number, height: number) => {
    const count = getParticleCount(performanceMode);
    const particles: Particle[] = [];

    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        z: Math.random() * 0.8 + 0.2,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.2,
        vz: (Math.random() - 0.5) * 0.003,
        size: Math.random() * 2.5 + 0.8,
        opacity: Math.random() * 0.5 + 0.15,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
      });
    }

    particlesRef.current = particles;
  }, [performanceMode]);

  const draw = useCallback((ctx: CanvasRenderingContext2D, width: number, height: number, now: number) => {
    // FPS throttle — balanced = ~30fps
    const targetInterval = performanceMode === 'high' ? 1000 / 60 : performanceMode === 'balanced' ? 1000 / 30 : 1000 / 20;
    if (now - lastFrameRef.current < targetInterval) {
      rafRef.current = requestAnimationFrame((t) => draw(ctx, width, height, t));
      return;
    }
    lastFrameRef.current = now;

    const delta = Math.min(now - fpsThrottleRef.current, 32) / 16;
    fpsThrottleRef.current = now;

    ctx.clearRect(0, 0, width, height);

    const connectionDist = getConnectionDistance(performanceMode);
    const mouseInfluence = 0.04;

    particlesRef.current.forEach((p, i) => {
      // Gentle mouse parallax
      const mx = (mouseRef.current.x / width - 0.5) * 20 * p.z;
      const my = (mouseRef.current.y / height - 0.5) * 15 * p.z;

      p.x += (p.vx + mx * mouseInfluence) * delta;
      p.y += (p.vy + my * mouseInfluence) * delta;
      p.z += p.vz * delta;

      // Boundary wrap
      if (p.x < -20) p.x = width + 20;
      if (p.x > width + 20) p.x = -20;
      if (p.y < -20) p.y = height + 20;
      if (p.y > height + 20) p.y = -20;
      if (p.z < 0.1) { p.z = 0.1; p.vz *= -1; }
      if (p.z > 1.0) { p.z = 1.0; p.vz *= -1; }

      const displaySize = p.size * p.z;
      const displayOpacity = p.opacity * p.z;

      // Draw particle
      ctx.beginPath();
      ctx.arc(p.x, p.y, displaySize, 0, Math.PI * 2);
      ctx.fillStyle = `${p.color} ${displayOpacity})`;
      ctx.fill();

      // Draw glow halo for high-performance mode
      if (performanceMode !== 'low' && displaySize > 1.5) {
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, displaySize * 4);
        grad.addColorStop(0, `${p.color} ${displayOpacity * 0.5})`);
        grad.addColorStop(1, `${p.color} 0)`);
        ctx.beginPath();
        ctx.arc(p.x, p.y, displaySize * 4, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
      }

      // Draw connections
      for (let j = i + 1; j < particlesRef.current.length; j++) {
        const q = particlesRef.current[j];
        const dx = p.x - q.x;
        const dy = p.y - q.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < connectionDist) {
          const lineOpacity = (1 - dist / connectionDist) * 0.12 * Math.min(p.z, q.z);
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(124, 95, 255, ${lineOpacity})`;
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      }
    });

    rafRef.current = requestAnimationFrame((t) => draw(ctx, width, height, t));
  }, [performanceMode]);

  useEffect(() => {
    if (!enabled || prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initParticles(canvas.width, canvas.height);
    };

    const onMouseMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });

    lastFrameRef.current = 0;
    fpsThrottleRef.current = 0;
    rafRef.current = requestAnimationFrame((t) => draw(ctx, canvas.width, canvas.height, t));

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [enabled, prefersReduced, initParticles, draw]);

  if (!enabled || prefersReduced) return null;

  return (
    <div id="three-canvas-container" aria-hidden="true">
      <canvas
        ref={canvasRef}
        style={{
          position: 'fixed',
          inset: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          zIndex: 0,
          opacity: 0.8,
        }}
      />
    </div>
  );
};

export default ThreeBackground;
