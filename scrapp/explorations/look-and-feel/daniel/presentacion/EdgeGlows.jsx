import { useEffect, useRef } from 'react';

/**
 * Fondo de la Opción B (Daniel, 30/11): menos verde y más oscuro que el del login. Dos degradados circulares turquesa
 * que recorren el borde de la pantalla con más de la mitad del círculo fuera: solo entra su halo y el centro queda
 * oscuro. (Elegida frente a la órbita alrededor del centro con un círculo oscuro fijo.)
 * Misma velocidad y enfrentados (a media vuelta: no parece que se persigan), pero el tamaño de cada uno va cambiando a
 * su ritmo (crece y se encoge, con periodos distintos), así no son gemelos. Grandes y bastante fuera del borde
 * (Daniel, 30/11). Medidas en px de una lámina 1920×1200; width escala todo (la pantalla clave es 1280).
 */
const BW = 1920, BH = 1200, CYAN = '47, 213, 203';
const PERIOD = 40;    // s por vuelta, los dos
const SIZE = 1750;    // px de diámetro (a escala 1); 1400 casi no se veía (30/11)
const INSET = 320;    // px que va el centro por fuera del borde
// cómo respira cada uno: escala mínima–máxima, periodo (s) y desfase; sx/sy: elipses, no círculos (Daniel, 30/11),
// más anchas que altas (como la pantalla) y cada una con su proporción
const GLOWS = [
  { start: 0.06, min: 0.78, max: 1.15, breath: 13, ph: 0, sx: 1.3, sy: 0.75 },
  { start: 0.56, min: 0.7, max: 1.08, breath: 19, ph: 2.1, sx: 1.15, sy: 0.85 },
];

// punto del perímetro de un rectángulo (inset px fuera de la lámina) para q en [0, 1), en el sentido de las agujas
function perimeter(q, inset) {
  const x0 = -inset, y0 = -inset, w = BW + inset * 2, h = BH + inset * 2, L = 2 * (w + h);
  let d = (((q % 1) + 1) % 1) * L;
  if (d < w) return [x0 + d, y0]; d -= w;
  if (d < h) return [x0 + w, y0 + d]; d -= h;
  if (d < w) return [x0 + w - d, y0 + h]; d -= w;
  return [x0, y0 + h - d];
}

export default function EdgeGlows({ width = 1920, strength = 0.42 }) {   // 0.3 casi no se veía (30/11)
  const refs = useRef([]);
  useEffect(() => {
    let raf;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const t0 = performance.now();
    const tick = now => {
      const t = reduce ? 0 : (now - t0) / 1000;
      GLOWS.forEach((g, i) => {
        const el = refs.current[i]; if (!el) return;
        const [x, y] = perimeter(g.start + t / PERIOD, INSET);
        const k = (1 + Math.sin((t / g.breath) * Math.PI * 2 + g.ph)) / 2;
        const sc = g.min + (g.max - g.min) * k;
        el.style.transform = `translate(${(x - SIZE / 2).toFixed(1)}px, ${(y - SIZE / 2).toFixed(1)}px) scale(${(sc * g.sx).toFixed(3)}, ${(sc * g.sy).toFixed(3)})`;
      });
      if (!reduce) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <div aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0, width: BW, height: BH, overflow: 'hidden', pointerEvents: 'none',
      transform: `scale(${width / BW})`, transformOrigin: '0 0' }}>
      {GLOWS.map((g, i) => (
        <div key={i} ref={el => { refs.current[i] = el; }} style={{
          position: 'absolute', left: 0, top: 0, width: SIZE, height: SIZE, borderRadius: '50%', opacity: strength, willChange: 'transform',
          background: `radial-gradient(closest-side, rgba(${CYAN}, 1) 0%, rgba(${CYAN}, 0.45) 40%, rgba(${CYAN}, 0.12) 70%, rgba(${CYAN}, 0) 100%)`,
        }} />
      ))}
    </div>
  );
}
