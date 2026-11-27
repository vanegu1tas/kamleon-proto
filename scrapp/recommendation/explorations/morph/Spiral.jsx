import { useEffect, useRef } from 'react';
import { OUTLINE_LEFT, OUTLINE_RIGHT } from '../outline/bottleOutline';
import styles from './RecoMorph.module.css';

/**
 * Exploración 9 (Daniel, 26/11): al desvelarse la botella, un rayo corto sube en espiral alrededor de ella, pasando por
 * detrás (capa debajo de la foto) y por delante (capa encima), y suelta chispas. Muy rápido: acompaña el momento de
 * descubrir la botella, no es protagonista. Se pinta en dos <Spiral layer="back|front"> que comparten el mismo reloj
 * (mismo delay y duración) dentro de la caja de la botella (264×659).
 */
const DELAY = 900, DURATION = 550;          // desde que entra la recomendación: con el destello del cierre
const TURNS = 3.5, MARGIN = 12, RY = 12;    // vueltas, separación de la botella, inclinación de la elipse
const Y0 = 640, Y1 = 40;                    // de la base al tapón (px en la caja)
const TAIL = Math.PI * 1.6;                 // largo de la estela (en ángulo)
const CHUNKS = 6;                           // la estela en tramos, del más tenue al más brillante

const parse = d => d.slice(1).split(' L').map(p => p.trim().split(/\s+/).map(Number));
const LEFT = parse(OUTLINE_LEFT), RIGHT = parse(OUTLINE_RIGHT);
// media anchura de la botella a una altura (el cuello es más estrecho): el rayo se ciñe a la forma
function halfWidth(y) {
  const at = side => side.reduce((best, p) => (Math.abs(p[1] - y) < Math.abs(best[1] - y) ? p : best), side[0])[0];
  return (at(RIGHT) - at(LEFT)) / 2;
}
const HW = Array.from({ length: 101 }, (_, i) => halfWidth(Y0 + ((Y1 - Y0) * i) / 100));
const TH_MAX = TURNS * 2 * Math.PI;
function point(th) {
  const f = Math.max(0, Math.min(1, th / TH_MAX));
  const rx = HW[Math.round(f * 100)] + MARGIN;
  return [132 + rx * Math.sin(th), Y0 + (Y1 - Y0) * f + RY * Math.cos(th), Math.cos(th) > 0];   // cos > 0: por delante
}
const ease = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

export default function Spiral({ layer, color, delay = DELAY, duration = DURATION, css = styles, sparkEvery = 28, onHead }) {
  const front = layer === 'front';
  const paths = useRef([]), sparks = useRef(null);
  useEffect(() => {
    let raf; const t0 = performance.now() + delay; let last = t0;
    const frame = now => {
      const t = (now - t0) / duration;
      if (t >= 0) {
        const head = ease(Math.min(1, t)) * (TH_MAX + TAIL);
        // hasta dónde ha subido (px en la caja, el borde de arriba de su vuelta); 0 = ya llegó al tapón
        onHead?.(head >= TH_MAX ? 0 : Y0 + (Y1 - Y0) * (head / TH_MAX) - RY);
        for (let c = 0; c < CHUNKS; c++) {
          const a = head - TAIL + (TAIL * c) / CHUNKS, b = head - TAIL + (TAIL * (c + 1)) / CHUNKS;
          let d = '', pen = false;
          for (let i = 0; i <= 14; i++) {
            const th = a + ((b - a) * i) / 14;
            if (th < 0 || th > TH_MAX) { pen = false; continue; }
            const [x, y, isFront] = point(th);
            if (isFront !== front) { pen = false; continue; }
            d += `${pen ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)} `; pen = true;
          }
          paths.current[c * 2]?.setAttribute('d', d);
          paths.current[c * 2 + 1]?.setAttribute('d', d);
        }
        // chispas desde la punta (solo las de delante, para que no las tape la botella)
        if (front && t < 1 && sparks.current && now - last > sparkEvery) {
          last = now;
          const [x, y, isFront] = point(Math.min(head, TH_MAX));
          if (isFront) for (let k = 0; k < 2; k++) {
            const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            const ang = Math.random() * Math.PI * 2, dist = 14 + Math.random() * 26;
            c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', (1 + Math.random() * 1.6).toFixed(1));
            c.setAttribute('fill', Math.random() < 0.5 ? '#FFFFFF' : color);
            c.style.setProperty('--dx', `${Math.cos(ang) * dist}px`); c.style.setProperty('--dy', `${Math.sin(ang) * dist + 10}px`);
            c.setAttribute('class', css.spark);
            sparks.current.appendChild(c);
            setTimeout(() => c.remove(), 500);
          }
        }
        if (t >= 1) return;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [front, color, delay, duration, css, sparkEvery, onHead]);
  return (
    <svg className={`${css.spiral} ${front ? '' : css.spiralBack}`} viewBox="0 0 264 659" width="264" height="659" aria-hidden="true">
      {Array.from({ length: CHUNKS }, (_, c) => {
        const o = (c + 1) / CHUNKS;
        return (
          <g key={c} style={{ opacity: o }}>
            <path ref={el => { paths.current[c * 2] = el; }} className={css.spiralGlow} stroke={color} />
            <path ref={el => { paths.current[c * 2 + 1] = el; }} className={css.spiralCore} />
          </g>
        );
      })}
      {front && <g ref={sparks} />}
    </svg>
  );
}
