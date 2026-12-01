import { useEffect, useRef } from 'react';

/**
 * Fondo de la Opción B según el prototipo de Figma (Scrapp explorations, frames 2196:18270 → … → 2196:18435; Daniel,
 * 30/11): seis frames en bucle, cada uno al siguiente con Smart Animate de 3,2 s lineal (19,2 s la vuelta). Dos elipses
 * turquesa (716×1085, giradas 122,7°, degradado radial 100 → 70 → 10 %, layer blur 494) que van por fuera de los bordes;
 * cuando una falta en el frame siguiente, Smart Animate la desvanece donde está, y cuando aparece, entra con fundido en
 * su sitio nuevo (así salta de un lado a otro sin cruzar la pantalla).
 * Posiciones: el centro de cada elipse en el frame de 1440×800, llevadas a la lámina de 1920×1200; width escala todo.
 */
const FW = 1440, FH = 800, BW = 1920, BH = 1200;
const STEP = 6;   // s por tramo (3,2 en el prototipo; 4,5 y luego 6, más lento, Daniel 30/11)
// (30/11) en el prototipo hay tramos en los que las dos elipses van muy lejos del borde (una sube hasta 351 px por
// encima) y la pantalla se queda negra: ninguna se aleja más de MAX_OUT px por fuera del frame; si en Figma va más
// lejos, se acerca en la misma dirección (el recorrido es el mismo, más pegado al borde)
const MAX_OUT = 170;
// centro de cada elipse en cada frame (null = no está en ese frame)
// y, aparte, cuánto se ve en cada frame (VIS): cuando están las dos, una manda (1) y la otra queda sutil (Daniel, 30/11)
const KEYS = {
  // (30/11) la de arriba subía antes de llegar a la esquina (en Figma va a [829, -351], el centro del borde de arriba):
  // ahora recorre el borde hasta la esquina de arriba a la derecha y se desvanece allí
  e1: [[-173, -130], [1480, -90], null, [819, 1399], [-95, 1369], [-622, 545]],
  // (30/11) a la misma velocidad que la otra: sus dos tramos (1 frame cada uno) eran muy cortos y se movía a la mitad;
  // ahora recorren más borde (el izquierdo hacia arriba y el derecho hacia abajo), ~890 px por frame como la e1
  e2: [null, [-69, 956], [-170, 90], null, [1539, -138], [1610, 750]],
};
const S = 0.3;   // la sutil
const OUT_WAVE = 90;    // px (del frame) que se aleja a ratos, siempre
const OUT_BOTH = 150;   // px más que se aleja la sutil cuando están las dos
const VIS = {
  e1: [1, 1, 0, 1, S, 1],
  e2: [0, S, 1, 0, 1, S],
};
const K = 1.4;                       // tamaño de la elipse y del desenfoque en la lámina (≈ 1920/1440 y 1200/800)
const EW = 716 * K, EH = 1085 * K;   // elipse
const BLUR = (494 / 2) * K;          // layer blur de Figma ≈ el doble del blur de CSS
const C = '47, 213, 203';

function clampOut([x, y]) {
  const nx = Math.min(FW, Math.max(0, x)), ny = Math.min(FH, Math.max(0, y));   // punto del frame más cercano
  const dx = x - nx, dy = y - ny, d = Math.hypot(dx, dy);
  return d <= MAX_OUT ? [x, y] : [nx + (dx / d) * MAX_OUT, ny + (dy / d) * MAX_OUT];
}
Object.values(KEYS).forEach(keys => keys.forEach((k, i) => { if (k) keys[i] = clampOut(k); }));

// (30/11) movimientos más suaves: en vez de rectas con quiebro en cada frame (Smart Animate lineal), una curva
// Catmull-Rom que pasa por los mismos puntos sin quiebros; los fundidos, con entrada y salida suaves
const smooth = f => f * f * (3 - 2 * f);
const cr = (p0, p1, p2, p3, f) => {
  const f2 = f * f, f3 = f2 * f;
  return 0.5 * (2 * p1 + (-p0 + p2) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f2 + (-p0 + 3 * p1 - 3 * p2 + p3) * f3);
};
// (30/11) velocidad constante: cada tramo seguido de una elipse (los frames en los que está) es una curva que se
// recorre a velocidad uniforme (por longitud de arco, no por frame: si no, en los tramos largos corría). Al aparecer
// llega ya moviéndose y al desvanecerse sigue su camino, así nunca arranca ni frena de golpe
const N = 6;
function buildRuns(keys) {
  const runs = [];
  for (let i = 0; i < N; i++) {
    if (!keys[i] || keys[(i - 1 + N) % N]) continue;   // empieza un tramo donde la anterior no estaba
    const pts = []; let k = i;
    while (keys[k % N] && pts.length < N) { pts.push(keys[k % N]); k++; }
    // la curva por los puntos, muestreada, con su longitud acumulada
    const ext = [pts[0], ...pts, pts[pts.length - 1]], smp = [];
    for (let a = 1; a <= ext.length - 3; a++) {   // un trozo de curva entre cada par de puntos seguidos
      const p0 = ext[a - 1], p1 = ext[a], p2 = ext[a + 1], p3 = ext[a + 2];
      for (let q = 0; q < 40; q++) { const f = q / 40; smp.push([cr(p0[0], p1[0], p2[0], p3[0], f), cr(p0[1], p1[1], p2[1], p3[1], f)]); }
    }
    smp.push(pts[pts.length - 1]);
    const len = [0];
    for (let q = 1; q < smp.length; q++) len.push(len[q - 1] + Math.hypot(smp[q][0] - smp[q - 1][0], smp[q][1] - smp[q - 1][1]));
    const L = len[len.length - 1], T = (pts.length - 1) * STEP;
    const dir = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
    runs.push({ start: i, steps: pts.length - 1, smp, len, L, v: L / T, d0: dir(smp[0], smp[3]), d1: dir(smp[smp.length - 4], smp[smp.length - 1]) });
  }
  return runs;
}
function along(r, dist) {
  let lo = 0, hi = r.len.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (r.len[m] < dist) lo = m; else hi = m; }
  const f = (dist - r.len[lo]) / ((r.len[hi] - r.len[lo]) || 1), a = r.smp[lo], b = r.smp[hi];
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
}
export const RUNS = Object.fromEntries(Object.entries(KEYS).map(([id, k]) => [id, buildRuns(k)]));
export function at(id, t) {
  const loop = N * STEP, tt = ((t % loop) + loop) % loop;
  for (const r of RUNS[id]) {
    const t0 = r.start * STEP, dt = ((tt - t0) % loop + loop) % loop;   // s desde que empieza el tramo
    const T = r.steps * STEP;
    if (dt <= T) { const [x, y] = along(r, (dt / T) * r.L); return { x, y, o: 1 }; }
    if (dt <= T + STEP) {   // se desvanece siguiendo su camino
      const e = dt - T, end = r.smp[r.smp.length - 1];
      return { x: end[0] + r.d1[0] * r.v * e, y: end[1] + r.d1[1] * r.v * e, o: 1 - smooth(e / STEP) };
    }
    if (dt >= loop - STEP) {   // aparece llegando ya en movimiento
      const e = loop - dt, st = r.smp[0];
      return { x: st[0] - r.d0[0] * r.v * e, y: st[1] - r.d0[1] * r.v * e, o: smooth(1 - e / STEP) };
    }
  }
  return { x: 0, y: 0, o: 0 };
}
function vis(v, t) {
  const n = v.length, s = ((t / STEP) % n + n) % n, i = Math.floor(s), f = smooth(s - i);
  const a = v[i] || v[(i + 1) % n], b = v[(i + 1) % n] || v[i];   // en un fundido, la del frame donde sí está
  return a + (b - a) * f;
}

// height: alto de la lámina (por defecto, la proporción 16:10); en el moodboard de 1920×1080 se aplasta un 10 % en vertical
export default function PrototypeGlows({ width = 1920, height = width * (BH / BW), strength = 1 }) {
  const refs = useRef({});
  useEffect(() => {
    let raf;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const t0 = performance.now();
    const tick = now => {
      const t = reduce ? STEP * 1.5 : (now - t0) / 1000;
      const ids = Object.keys(KEYS), ps = ids.map(id => at(id, t)), ks = ids.map(id => vis(VIS[id], t));
      ids.forEach((id, i) => {
        const el = refs.current[id]; if (!el) return;
        const p = ps[i], k = ks[i];
        // (30/11) no siempre entra lo mismo: se aleja del borde (hacia fuera, por la normal) un poco a ratos, y bastante
        // más cuando está la otra y esta es la sutil
        const other = ps[1 - i].o * ks[1 - i];
        const out = OUT_WAVE * (0.5 + 0.5 * Math.sin(t * (0.21 + i * 0.07) + i * 2.4)) + OUT_BOTH * other * (1 - k) / (1 - S);
        const nx = Math.min(FW, Math.max(0, p.x)), ny = Math.min(FH, Math.max(0, p.y));
        let dx = p.x - nx, dy = p.y - ny, d = Math.hypot(dx, dy);
        if (d < 1) { dx = p.x - FW / 2; dy = p.y - FH / 2; d = Math.hypot(dx, dy) || 1; }   // en el borde: hacia fuera desde el centro
        const x = (p.x + (dx / d) * out) * (BW / FW), y = (p.y + (dy / d) * out) * (BH / FH);
        el.style.transform = `translate(${(x - EW / 2).toFixed(1)}px, ${(y - EH / 2).toFixed(1)}px) rotate(122.7deg)`;
        el.style.opacity = (p.o * k * strength).toFixed(3);
      });
      if (!reduce) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [strength]);
  return (
    <div aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0, width: BW, height: BH, overflow: 'hidden', pointerEvents: 'none',
      transform: `scale(${width / BW}, ${height / BH})`, transformOrigin: '0 0' }}>
      {Object.keys(KEYS).map(id => (
        <div key={id} ref={el => { refs.current[id] = el; }} style={{
          position: 'absolute', left: 0, top: 0, width: EW, height: EH, borderRadius: '50%', opacity: 0, willChange: 'transform, opacity',
          background: `radial-gradient(closest-side, rgba(${C}, 1) 0%, rgba(${C}, 0.7) 57%, rgba(${C}, 0.1) 100%)`,
          filter: `blur(${BLUR.toFixed(0)}px)`,
        }} />
      ))}
    </div>
  );
}
