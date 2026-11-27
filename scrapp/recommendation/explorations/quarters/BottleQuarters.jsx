import { useEffect, useId, useState } from 'react';
import { OUTLINE_LEFT, OUTLINE_RIGHT } from '../outline/bottleOutline';
import styles from './RecoQuarters.module.css';

/**
 * La botella en cuartos (Exploración 13, Daniel 26/11): la silueta de la botella con el líquido partido en 4 franjas;
 * se resaltan las que hay que tomar, desde arriba (como en la botella grande: a color lo que se toma). Las franjas se
 * encienden una a una al aparecer la cantidad.
 */
const pts = d => d.slice(1).split(' L').map(p => p.trim());
const SILHOUETTE = `M${[...pts(OUTLINE_RIGHT), ...pts(OUTLINE_LEFT).reverse()].join(' L')} Z`;
const LIQ_TOP = 68, LIQ_BOTTOM = 646, GAP = 14, BOX_H = 659;
const Q = (LIQ_BOTTOM - LIQ_TOP) / 4;
export const FILL_S = 0.38;   // lo que tarda en llenarse cada cuarto

// from: qué cuartos se resaltan, los de abajo (lo que se toma, como un vaso que se llena) o los de arriba (como en la
// botella grande). El agua sube de una vez, sin frenar en las divisiones, a FILL_S por cuarto.
// inset (engranaje "Líquido en la botella de cuartos", 26/11): el líquido no toca el contorno; entre los dos queda un borde
// del color del fondo (como las divisiones). INSET_GAP: el hueco en unidades de la caja (264×659; a 184 px de alto ≈ 3 px)
// sep: color de las divisiones y de ese borde: 'bg' el negro del fondo de la pantalla, 'tint' el de la botella vacía
// (el blanco al 10 % de .qOff sobre negro, opaco para no sumarse encima: #1A1A1A) (26/11)
const OUTLINE_W = 7, INSET_GAP = 12;
const SEP = { bg: '#000000', tint: '#1A1A1A' };
// 0 → 1 entre delay y delay + duration (s), con la misma curva suave que el llenado (lo usan la 13 y la 9 para contar)
export function useFillProgress(delay, duration) {
  const [t, setT] = useState(0);
  useEffect(() => {
    let raf;
    const start = performance.now() + delay * 1000;
    const tick = now => {
      const k = duration > 0 ? Math.min(1, Math.max(0, (now - start) / (duration * 1000))) : 1;
      setT(k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [delay, duration]);
  return t;
}

export default function BottleQuarters({ quarters, height = 132, delay = 0, from = 'bottom', inset = false, sep = 'bg' }) {
  const sepColor = SEP[sep] ?? SEP.bg;
  const id = useId().replace(/:/g, '');
  // k: 0 arriba … 3 abajo; los que se toman son seguidos (abajo o arriba)
  const onKs = [0, 1, 2, 3].filter(k => (from === 'bottom' ? k >= 4 - quarters : k < quarters));
  const top = k => (k === 0 ? LIQ_TOP + GAP / 2 : LIQ_TOP + k * Q);
  const bottom = k => (k === 3 ? BOX_H : LIQ_TOP + (k + 1) * Q);   // el último llega al fondo: sin línea abajo
  const onTop = top(Math.min(...onKs));
  const onBottom = bottom(Math.max(...onKs));
  return (
    <svg className={styles.quartersIcon} viewBox="0 0 264 659" height={height} width={(height * 264) / 659} aria-label={`${quarters}/4 of a bottle`}>
      <defs><clipPath id={`q${id}`}><path d={SILHOUETTE} /></clipPath></defs>
      <g clipPath={`url(#q${id})`}>
        {/* el tapón y el líquido apagados */}
        <rect x="0" y="0" width="264" height={LIQ_TOP - GAP / 2} className={styles.qOff} />
        <rect x="0" y={LIQ_TOP + GAP / 2} width="264" height={BOX_H - LIQ_TOP - GAP / 2} className={styles.qOff} />
        {/* el agua: una sola capa que sube sin frenar hasta llenar lo que toca (Daniel, 26/11) */}
        {onKs.length > 0 && (
          <rect x="0" y={onTop} width="264" height={onBottom - onTop} className={styles.qOn}
            style={{ animationDelay: `${delay}s`, animationDuration: `${quarters * FILL_S}s` }} />
        )}
        {/* las divisiones van encima del agua; solo las 3 de dentro: el fondo de la botella ya cierra el último cuarto */}
        {[1, 2, 3].map(k => <rect key={k} x="0" y={LIQ_TOP + k * Q - GAP / 2} width="264" height={GAP} className={styles.qDivider} style={{ fill: sepColor }} />)}
        {/* inset: un trazo del color del fondo por dentro del contorno separa el líquido de la botella (recortado por la
            silueta, solo cuenta su mitad de dentro; el contorno blanco tapa luego OUTLINE_W/2 y queda el hueco) */}
        {inset && <path d={SILHOUETTE} className={styles.qDivider} style={{ fill: 'none', stroke: sepColor, strokeWidth: OUTLINE_W + 2 * INSET_GAP }} />}
      </g>
      <path d={SILHOUETTE} className={styles.qOutline} />
    </svg>
  );
}
