import { useEffect, useRef } from 'react';

/**
 * Puntos que se encienden en turquesa (Home de la C, idea 5; Daniel, 25/11): sobre la misma rejilla de puntos del
 * mandala de la C (22 px, C.module.css .screen::after), una ola lenta que enciende algunos puntos en el turquesa de
 * Kamleon y los vuelve a apagar. Conecta con la ola de puntos de la E sin cambiar la calma de la C.
 * Canvas 2D a 30 fps (barato; en Qt: lo mismo con un shader de puntos o una textura que se desplaza).
 */
const STEP = 22, W = 1280, H = 800;
const TURQ = [47, 213, 203];   // #2FD5CB

export default function DotWaveC({ strength = 1 }) {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current, ctx = cv.getContext('2d');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr; ctx.scale(dpr, dpr);
    let raf, last = 0;
    const t0 = performance.now();
    const draw = now => {
      raf = requestAnimationFrame(draw);
      if (now - last < 33) return;   // 30 fps
      last = now;
      const t = (now - t0) / 1000;
      ctx.clearRect(0, 0, W, H);
      for (let y = STEP / 2; y < H; y += STEP) {
        for (let x = STEP / 2; x < W; x += STEP) {
          // la misma máscara que los puntos del mandala: elipse 45 % × 55 % centrada en 50 % / 46 %
          const ex = (x - W * 0.5) / (W * 0.45), ey = (y - H * 0.46) / (H * 0.55);
          const m = 1 - Math.sqrt(ex * ex + ey * ey);
          if (m <= 0) continue;
          // ola diagonal lenta (un paso cada ~9 s, como la respiración del halo) con una segunda más suave
          const ph = x * 0.006 + y * 0.004 - t * 0.7;
          const w1 = Math.max(0, Math.sin(ph)) ** 6;
          const w2 = Math.max(0, Math.sin(x * 0.0035 - y * 0.005 - t * 0.45 + 1.7)) ** 8;
          const a = Math.min(1, (w1 + w2 * 0.6) * m * 1.4) * 0.95 * strength;
          if (a < 0.02) continue;
          ctx.fillStyle = `rgba(${TURQ[0]},${TURQ[1]},${TURQ[2]},${a.toFixed(3)})`;
          ctx.beginPath(); ctx.arc(x, y, 1.7, 0, Math.PI * 2); ctx.fill();
        }
      }
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [strength]);
  return <canvas ref={ref} aria-hidden="true" style={{ position: 'absolute', inset: 0, width: W, height: H, zIndex: -1, pointerEvents: 'none' }} />;
}
