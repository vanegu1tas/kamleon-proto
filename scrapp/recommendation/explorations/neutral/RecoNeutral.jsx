import { useEffect, useState } from 'react';
import { BOTTLE_ML, getZoneIndex, mlToOz, ZONES } from '../../gauge';
import bottle from '../../assets/gatorlyte.png';
import styles from './RecoNeutral.module.css';

/**
 * Exploración 2 · Neutra (Daniel, 25/11). Después del score, la bebida de Gatorade que toca, sin los colores de
 * Dallas: gris oscuro, blanco y gris; el único color es la botella y el del rango del score.
 * Estructura A (ASCII del 25/11): el score pequeño arriba a la izquierda (llega viajando desde la pantalla del
 * score, misma caja que la exploración 1), la botella grande a la izquierda y a la derecha qué, cuánto y cuándo.
 *
 * Cuánto de la botella, en gráfico (engranaje "Cantidad en la botella"):
 *   'mark'     1 · la botella se "vacía" hasta una marca: lo que hay que tomar arriba, a color; lo que sobra, tenue
 *   'quarters' 2 · la botella en cuartos: se encienden los cuartos que tocan ("¾ of a bottle")
 *   'ring'     3 · un arco alrededor de la botella que se llena con la proporción ("10 / 20 oz")
 * Nunca pasa de una botella (Daniel, 26/11): fuera la opción de 1½ botellas y la de varias botellas.
 */
// La foto: 264×659; el líquido va de 150 a 636 px desde arriba (los mismos topes que la exploración 1)
const IMG_W = 264, IMG_H = 659, LIQ_TOP = 150, LIQ_BOTTOM = 636;
const SCALE = 0.86;   // la botella a 227×567

export default function RecoNeutral({ score = 48, graphic = 'mark', product = 'Gatorlyte', playerName = 'Carlos' }) {
  const zone = ZONES[getZoneIndex(score)];
  // siempre lo que toca en el rango; nunca pasa de una botella (Daniel, 26/11: fuera la opción de 1½ botellas)
  const drinkMl = Math.min(BOTTLE_ML, zone.drinkMl ?? 0);
  const bottles = drinkMl / BOTTLE_ML;
  const oz = mlToOz(drinkMl);

  // la cantidad entra después de la botella (como en la exploración 1)
  const [on, setOn] = useState(false);
  useEffect(() => { const t = setTimeout(() => setOn(true), 1300); return () => clearTimeout(t); }, []);

  return (
    <div className={styles.screen}>
      {/* el score, en la misma caja y sitio que la exploración 1: el número llega viajando desde el score */}
      <div className={styles.scoreBox} style={{ color: zone.color }}>
        <span className={styles.scoreNumber}>{score}</span>
        <span className={styles.scorePercent}>%</span>
      </div>
      <span className={styles.scoreLabel} style={{ color: zone.color }}>{zone.label}</span>

      <div className={styles.visual}>
        {drinkMl <= 0
          ? <Bottle fill={0} />
          : graphic === 'quarters' ? <Quarters ratio={bottles} on={on} />
            : graphic === 'ring' ? <Ring ratio={bottles} oz={oz} on={on} />
            : <Mark ratio={bottles} on={on} />}
      </div>

      <div className={styles.text}>
        {drinkMl > 0 ? (
          <>
            <p className={styles.kicker}>{playerName}, drink</p>
            <h1 className={styles.product}>{product}</h1>
            <p className={styles.amount}>{oz} oz <span>· {Math.round(drinkMl)} mL</span></p>
            <p className={styles.amountHint}>{fraction(bottles)}</p>
            <p className={styles.when}>in the next 30 min</p>
            <p className={styles.why}>Rehydrates faster with extra electrolytes.</p>
          </>
        ) : (
          <>
            <p className={styles.kicker}>{playerName},</p>
            <h1 className={styles.product}>No drink needed</h1>
            <p className={styles.why}>You&apos;re above the optimal range. Skip it for now.</p>
          </>
        )}
      </div>
    </div>
  );
}

// "¾ of a bottle", "1½ bottles"… al cuarto más cercano
function fraction(b) {
  const q = Math.max(1, Math.round(b * 4));
  const whole = Math.floor(q / 4), rest = q % 4;
  const f = ['', '¼', '½', '¾'][rest];
  if (whole === 0) return `${f} of a bottle`;
  if (whole === 1 && !rest) return 'A full bottle';
  return `${whole}${f} bottles`;
}

// La botella a dos capas: la de abajo tenue (lo que sobra) y encima la de color recortada hasta el nivel.
// fill = parte del líquido que hay que tomar (0–1), contada desde arriba del líquido.
function Bottle({ fill, on = true, ticks = false, size = 1, children }) {
  const w = IMG_W * SCALE * size, h = IMG_H * SCALE * size;
  const k = SCALE * size;
  const cut = (LIQ_TOP + (LIQ_BOTTOM - LIQ_TOP) * Math.min(1, fill)) * k;   // px desde arriba
  return (
    <div className={styles.bottle} style={{ width: w, height: h }}>
      <img src={bottle} alt="" className={styles.bottleDim} draggable={false} />
      <img src={bottle} alt="" className={styles.bottleLit} draggable={false}
        style={{ clipPath: `inset(0 0 ${on ? h - cut : h - LIQ_TOP * k}px 0)` }} />
      {ticks && [1, 2, 3].map(i => (
        <span key={i} className={styles.tick} style={{ top: (LIQ_TOP + (LIQ_BOTTOM - LIQ_TOP) * (i / 4)) * k }} />
      ))}
      {children?.(cut)}
    </div>
  );
}

// 1 · marca: "Drink to here"
function Mark({ ratio, on }) {
  return (
    <Bottle fill={ratio} on={on}>
      {cut => (
        <div className={`${styles.mark} ${on ? styles.markOn : ''}`} style={{ top: cut }}>
          <span className={styles.markLine} />
          <span className={styles.markLabel}>Drink to here</span>
        </div>
      )}
    </Bottle>
  );
}

// 2 · cuartos
function Quarters({ ratio, on }) {
  const q = Math.max(1, Math.min(4, Math.round(ratio * 4)));
  return (
    <div className={styles.quarters}>
      <Bottle fill={q / 4} on={on} ticks />
      <div className={styles.qBar}>
        {[0, 1, 2, 3].map(i => <i key={i} className={on && i < q ? styles.qOn : ''} style={{ transitionDelay: `${i * 0.18}s` }} />)}
      </div>
    </div>
  );
}

// 3 · arco alrededor de la botella
function Ring({ ratio, oz, on }) {
  const R = 270, C = 2 * Math.PI * R, START = 0.12;   // el arco deja un hueco abajo
  const span = 1 - START * 2;
  const total = mlToOz(BOTTLE_ML);
  return (
    <div className={styles.ring}>
      <svg width="600" height="600" viewBox="0 0 600 600" aria-hidden="true">
        <circle cx="300" cy="300" r={R} fill="none" stroke="rgba(255,255,255,0.10)" strokeWidth="10" strokeLinecap="round"
          strokeDasharray={`${C * span} ${C}`} transform={`rotate(${90 + START * 360} 300 300)`} />
        <circle cx="300" cy="300" r={R} fill="none" stroke="#FFFFFF" strokeWidth="10" strokeLinecap="round"
          className={styles.ringArc}
          strokeDasharray={`${on ? C * span * Math.min(1, ratio) : 0} ${C}`} transform={`rotate(${90 + START * 360} 300 300)`} />
      </svg>
      <Bottle fill={1} size={0.78} />
      <span className={styles.ringLabel}>{oz} / {total} oz</span>
    </div>
  );
}
