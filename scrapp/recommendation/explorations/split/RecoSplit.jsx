import { useEffect, useState } from 'react';
import { BOTTLE_ML, getZoneIndex, mlToOz, ZONES } from '../../gauge';
import botellaFondo from '../../assets/explo5/botella-fondo.png';
import drops from '../../assets/explo5/drops.png';
import botella from '../../assets/explo5/botella.png';
import botellaGlow from '../../assets/explo5/botella-glow.svg';
import flecha from '../../assets/explo5/flecha-der.svg';
import placa from '../../assets/explo5/placa.svg';
import placaOz from '../../assets/explo5/placa-oz.svg';
import rayo1 from '../../assets/explo5/rayo-1.svg';
import rayo2 from '../../assets/explo5/rayo-2.svg';
import Spiral from '../morph/Spiral';
import { OUTLINE_LEFT, OUTLINE_RIGHT } from '../outline/bottleOutline';
import styles from './RecoSplit.module.css';

/**
 * Exploración 11 · Silueta y espiral (Daniel, 26/11): la 9 con lo de la 10. El punto del score baja al tapón y se divide
 * en dos líneas que dibujan la silueta (ZoneTrace split, por encima de las dos pantallas); al cerrarse, la silueta se
 * rellena de negro (hace de botella: tapa la parte de atrás de la espiral), sube la espiral con chispas y, arriba, el
 * destello fuerte con el estallido desvela la botella. Luego el gris con la placa.
 * Desde que entra esta pantalla (0.75 s después de que el punto arranca): silueta cerrada 0.3 → espiral 0.35–0.85 →
 * destello y chispas 0.85 → fondo 1.45 → gris y placa 1.55 → cantidad 1.65–1.85 → porqué 2.15 → rayo 2.75.
 */
// la silueta rellena: tapón → derecha → base → izquierda → tapón
const pts = d => d.slice(1).split(' L').map(p => p.trim());
const SILHOUETTE = `M${[...pts(OUTLINE_RIGHT), ...pts(OUTLINE_LEFT).reverse()].join(' L')} Z`;
// chispas del estallido: fijas (mismo reparto en cada pasada), desde el contorno de la botella hacia fuera
const BURST = Array.from({ length: 44 }, (_, i) => {
  const r = n => { const x = Math.sin((i + 1) * 9301 + n * 49297) * 233280; return x - Math.floor(x); };
  const ang = (i / 44) * Math.PI * 2 + r(1) * 0.3;
  const x0 = 132 + Math.cos(ang) * 120, y0 = 360 + Math.sin(ang) * 300;   // del borde (elipse de la botella)
  const dist = 50 + r(2) * 130;
  return { x0, y0, dx: Math.cos(ang) * dist, dy: Math.sin(ang) * dist + 30 * r(3), size: 2 + r(4) * 3.5, delay: r(5) * 0.08, white: r(6) < 0.55 };
});
// el amarillo del frame (hydration-ranges/dehydrated) es #FFD952; el resto de rangos, el color del gauge
const RANGE_COLOR = { dehydrated: '#FFD952' };
// la botella en su caja (264×659): medida en la foto de este frame, la tapa acaba en 66 y la botella en 646; el líquido
// va de 68 a 646 (los topes de la Exploración 2, 150–636, son de otra foto y dejaban la mitad demasiado abajo)
const BOTTLE_TOP = 89, LIQ_TOP = 68, LIQ_BOTTOM = 646, BOTTLE_H = 659;
const LINE_Y = 159.5;   // la línea de la placa en el frame (botella entera)
// cuánto, al cuarto más cercano: la placa, la frase
const AMOUNT = {
  1: { plate: 'Full bottle', hint: 'A full bottle' },
  0.75: { plate: '¾ bottle', hint: '¾ of a bottle' },
  0.5: { plate: 'Half bottle', hint: '½ of a bottle' },
  0.25: { plate: '¼ bottle', hint: '¼ of a bottle' },
};

export default function RecoSplit({ score = 48, playerName = 'Carlos', product = 'Gatorlyte' }) {
  const zone = ZONES[getZoneIndex(score)];
  const color = RANGE_COLOR[zone.key] ?? zone.color;
  const ml = Math.min(BOTTLE_ML, zone.drinkMl ?? 0);
  const fill = Math.round((ml / BOTTLE_ML) * 4) / 4;   // 0, ¼, ½, ¾, 1
  const amount = AMOUNT[fill];
  // dónde corta: px desde arriba de la foto; la placa baja hasta ahí (con la botella entera se queda donde el frame)
  const cut = LIQ_TOP + (LIQ_BOTTOM - LIQ_TOP) * fill;
  const partial = fill > 0 && fill < 1;
  const drop = partial ? BOTTLE_TOP + cut - LINE_Y : 0;
  // la placa sale de abajo de la botella y sube con el gris hasta la marca (Daniel, 26/11)
  const fromBottom = partial ? BOTTLE_TOP + LIQ_BOTTOM - LINE_Y : 0;
  // la botella entra a color y el gris sube desde abajo hasta la marca, con la placa encima (como la Exploración 2)
  const [on, setOn] = useState(false);
  useEffect(() => { const t = setTimeout(() => setOn(true), 1550); return () => clearTimeout(t); }, []);
  return (
    <div className={styles.screen}>
      {/* la botella y todo lo suyo (fondo, placa, rayo), corrido a la izquierda: botella centrada en x 400 como en la 2 */}
      <div className={styles.left}>
      {/* fondo: la botella gigante girada, las gotas y el rayo */}
      <div className={styles.bigBottleBox}>
        <div className={styles.bigBottle}><img src={botellaFondo} alt="" /></div>
      </div>
      <img className={styles.drops} src={drops} alt="" />

      {/* botella con su brillo */}
      <img className={styles.glow} src={botellaGlow} alt="" />
      {/* espiral al desvelarse: la parte de atrás va debajo de la botella */}
      <Spiral layer="back" color={color} delay={350} duration={500} css={styles} />
      {/* la silueta rellena de negro: hace de botella hasta que se desvela (tapa la espiral de atrás) */}
      <svg className={styles.silhouette} viewBox="0 0 264 659" width="264" height="659" aria-hidden="true"><path d={SILHOUETTE} fill="#000000" /></svg>
      <div className={styles.bottle}>
        <img className={styles.bottleDim} src={botella} alt="" />
        {/* el recorte va en una capa del tamaño de la caja (la imagen es más grande y está desplazada) */}
        <div className={styles.bottleLit} style={{ clipPath: `inset(0 0 ${BOTTLE_H - (on ? (fill ? cut : 0) : LIQ_BOTTOM)}px 0)` }}>
          <img src={botella} alt="" />
        </div>
      </div>
      {/* y la de delante, encima */}
      <Spiral layer="front" color={color} delay={350} duration={500} css={styles} sparkEvery={20} />
      {/* al llegar arriba: destello fuerte y estallido de chispas que desvelan la botella */}
      <div className={styles.flash} style={{ '--c': color }} />
      <svg className={styles.burst} viewBox="0 0 264 659" width="264" height="659" aria-hidden="true">
        {BURST.map((p, i) => (
          <circle key={i} cx={p.x0} cy={p.y0} r={p.size} fill={p.white ? '#FFFFFF' : color} className={styles.burstSpark}
            style={{ '--dx': `${p.dx}px`, '--dy': `${p.dy}px`, animationDelay: `${0.85 + p.delay}s` }} />
        ))}
      </svg>

      {/* placa "HALF BOTTLE · 10oz" con la línea y las flechas: marca hasta dónde tomar */}
      {amount && <div className={styles.marker} style={{ transform: `translateY(${on ? drop : fromBottom}px)` }}>
      <img className={`${styles.arrow} ${styles.arrowLeft}`} src={flecha} alt="" />
      <img className={`${styles.arrow} ${styles.arrowRight}`} src={flecha} alt="" />
      <span className={styles.line} />
      <img className={styles.plate} src={placa} alt="" />
      <img className={styles.plateOz} src={placaOz} alt="" />
      <p className={styles.fullBottle}>{amount.plate}</p>
      <p className={styles.oz}><span>{mlToOz(ml)}</span><span className={styles.ozUnit}>oz</span></p>
      </div>}

      <img className={`${styles.bolt} ${styles.bolt2}`} src={rayo2} alt="" />
      <img className={`${styles.bolt} ${styles.bolt1}`} src={rayo1} alt="" />
      </div>

      {/* score encabezando el bloque de texto (opción C, 26/11): el número llega viajando hasta aquí (exitTo en RecommendationApp) */}
      <div className={styles.scoreBox} style={{ color }}>
        <span className={styles.scoreNumber}>{score}</span>
        <span className={styles.scorePercent}>%</span>
      </div>
      <span className={styles.scoreLabel} style={{ color }}>{zone.label}</span>
      <span className={styles.divider} />

      {/* qué, cuánto, cuándo y por qué (el bloque de la 2) */}
      <div className={styles.text}>
        {amount ? (
          <>
            <p className={styles.kicker}>{playerName}, drink</p>
            <h1 className={styles.product}>{product}</h1>
            <p className={styles.amount}>{mlToOz(ml)} oz <span>· {Math.round(ml)} mL</span></p>
            <p className={styles.amountHint}>{amount.hint}</p>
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
