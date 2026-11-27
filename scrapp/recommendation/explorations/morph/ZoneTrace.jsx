import { useEffect, useRef } from 'react';
import { CX, CY, polar, R, scoreToAngle } from '../../gauge';
import { OUTLINE_LEFT, OUTLINE_RIGHT } from '../outline/bottleOutline';
import styles from './RecoMorph.module.css';

/**
 * Exploración 9 (Daniel, 26/11): el punto indicador del score es el lápiz que dibuja la botella. Va en
 * RecommendationApp, por encima del score y de la recomendación, para no cortarse en el cambio de pantalla: se monta
 * cuando el score empieza a salir (a la vez que el número viaja; el arco se apaga en su sitio).
 *   0–0.45 s   el punto toma impulso (0.13 s: retrocede 12 px y se hincha) y sale disparado hasta el tapón encogiéndose
 *              (de 18 a 5 px de radio): anticipación, para que no se sienta robótico (Daniel, 26/11)
 *   0.45–1.65  una sola línea da la vuelta a la silueta (tapón → derecha → base → izquierda → tapón), lo pintado se queda
 *   1.65       se cierra: destella y se apaga mientras la botella se desvela (RecoMorph)
 */
// la botella en pantalla: su caja (721, 89) corrida 400 a la izquierda (.left de RecoMorph)
const BOX_X = 721 - 400, BOX_Y = 89;
const LIFT = 18;   // el score de producción va 18 px más arriba
const N = 400;
const DROP_MS = 450, TRACE_MS = 1200;
const WIND_MS = 130, WIND_PX = 12;   // la anticipación: cuánto dura y cuánto retrocede

const parse = d => d.slice(1).split(' L').map(p => p.trim().split(/\s+/).map(Number));
function resample(pts, n) {
  const acc = [0];
  for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = acc[acc.length - 1], out = [];
  for (let k = 0, j = 1; k < n; k++) {
    const t = (k / (n - 1)) * total;
    while (j < pts.length - 1 && acc[j] < t) j++;
    const f = (t - acc[j - 1]) / (acc[j] - acc[j - 1] || 1);
    out.push([pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * f, pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * f]);
  }
  return out;
}
// el contorno en el sentido del reloj desde el centro del tapón, cerrado
const OUTLINE = resample([...parse(OUTLINE_RIGHT), ...parse(OUTLINE_LEFT).reverse().slice(1)], N)
  .map(([x, y]) => [x + BOX_X, y + BOX_Y]);
// split (Exploración 11): dos líneas desde el tapón, una por cada lado, que se cierran en la base (como la 8): la mitad de
// recorrido, más rápido
const HALF_R = resample(parse(OUTLINE_RIGHT), N / 2).map(([x, y]) => [x + BOX_X, y + BOX_Y]);
const HALF_L = resample(parse(OUTLINE_LEFT), N / 2).map(([x, y]) => [x + BOX_X, y + BOX_Y]);
const easeOutQuad = t => 1 - (1 - t) * (1 - t);
const easeOutCubic = t => 1 - Math.pow(1 - t, 3);
const easeInOutSine = t => -(Math.cos(Math.PI * t) - 1) / 2;
const toD = pts => 'M' + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L');

export default function ZoneTrace({ score, color, split = false, traceMs = TRACE_MS, fadeAt }) {
  const glowRef = useRef(null), coreRef = useRef(null), headRef = useRef(null), head2Ref = useRef(null);
  useEffect(() => {
    const [sx, sy] = polar(CX, CY - LIFT, R, scoreToAngle(score));   // el punto, donde estaba en el score
    const [ex, ey] = OUTLINE[0];
    const len = Math.hypot(ex - sx, ey - sy) || 1, ux = (ex - sx) / len, uy = (ey - sy) / len;   // hacia dónde va
    const head = headRef.current, t0 = performance.now(); let raf;
    const frame = now => {
      const ms = now - t0;
      if (ms < WIND_MS) {
        // toma impulso: retrocede en contra de hacia donde va y se hincha un poco
        const u = easeOutQuad(ms / WIND_MS);
        head.setAttribute('cx', sx - ux * WIND_PX * u); head.setAttribute('cy', sy - uy * WIND_PX * u);
        head.setAttribute('r', (18 + 3 * u).toFixed(2));
      } else if (ms < DROP_MS) {
        // y sale disparado, encogiéndose; llega al tapón aún con algo de velocidad (sin pararse)
        const e = easeOutCubic((ms - WIND_MS) / (DROP_MS - WIND_MS));
        const bx = sx - ux * WIND_PX, by = sy - uy * WIND_PX;
        head.setAttribute('cx', bx + (ex - bx) * e); head.setAttribute('cy', by + (ey - by) * e);
        head.setAttribute('r', (21 + (5 - 21) * e).toFixed(2)); head.setAttribute('stroke-width', (6 + (2 - 6) * e).toFixed(2));
      } else {
        const t = Math.min(1, (ms - DROP_MS) / traceMs);
        // sigue sin detenerse: arranca ya con velocidad (la parte lineal) y frena al cerrar
        const p = 0.4 * t + 0.6 * easeInOutSine(t);
        const glow = `drop-shadow(0 0 ${(8 * Math.min(1, (ms - DROP_MS) / 200)).toFixed(1)}px ${color})`;
        let d;
        if (split) {
          // el punto se divide en dos en el tapón: cada uno baja por un lado
          const k = Math.round((N / 2 - 1) * p), h2 = head2Ref.current;
          d = `${toD(HALF_R.slice(0, k + 1))} ${toD(HALF_L.slice(0, k + 1))}`;
          head.setAttribute('cx', HALF_R[k][0]); head.setAttribute('cy', HALF_R[k][1]);
          h2.setAttribute('cx', HALF_L[k][0]); h2.setAttribute('cy', HALF_L[k][1]);
          h2.style.opacity = '1'; h2.style.filter = glow;
          if (t >= 1) h2.style.opacity = '0';
        } else {
          const k = Math.round((N - 1) * p);
          d = toD(OUTLINE.slice(0, k + 1));
          head.setAttribute('cx', OUTLINE[k][0]); head.setAttribute('cy', OUTLINE[k][1]);
        }
        coreRef.current.setAttribute('d', d); glowRef.current.setAttribute('d', d);
        head.setAttribute('r', '5'); head.setAttribute('stroke-width', '2');
        // el brillo se enciende cuando empieza a dibujar la botella, no antes (Daniel, 26/11)
        head.style.filter = glow;
        if (t >= 1) { head.style.opacity = '0'; return; }
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [score, color, split, traceMs]);
  const [sx, sy] = polar(CX, CY - LIFT, R, scoreToAngle(score));
  return (
    <svg className={styles.morph} viewBox="0 0 1280 800" width="1280" height="800" aria-hidden="true" style={fadeAt != null ? { animationDelay: `${fadeAt}s` } : undefined}>
      <path ref={glowRef} className={styles.morphGlow} stroke={color} strokeWidth="11" />
      <path ref={coreRef} className={styles.morphCore} stroke={color} strokeWidth="3" />
      {/* el punto del score (su color y su anillo blanco) es la punta que pinta */}
      <circle ref={headRef} cx={sx} cy={sy} r="18" fill={color} stroke="#FFFFFF" strokeWidth="6" />
      {split && <circle ref={head2Ref} cx={sx} cy={sy} r="5" fill={color} stroke="#FFFFFF" strokeWidth="2" style={{ opacity: 0 }} />}
    </svg>
  );
}
