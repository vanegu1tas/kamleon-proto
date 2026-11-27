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
import { OUTLINE_LEFT, OUTLINE_RIGHT } from './bottleOutline';
import styles from './RecoOutline.module.css';

/**
 * Exploración 8 · Silueta (Daniel, 26/11): la 6, pero la botella no aparece de una. Primero su silueta se dibuja como
 * un rayo (dos trazos desde el tapón que bajan por los lados y se cierran en la base); al cerrarse, la botella se
 * desvela dentro y luego el gris sube con la placa hasta donde hay que tomar.
 */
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

export default function RecoOutline({ score = 48, playerName = 'Carlos', product = 'Gatorlyte' }) {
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
  useEffect(() => { const t = setTimeout(() => setOn(true), 2500); return () => clearTimeout(t); }, []);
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
      {/* la silueta que se dibuja como un rayo y se cierra en la base */}
      <svg className={styles.outline} viewBox="0 0 264 659" width="264" height="659" aria-hidden="true">
        <g className={styles.zap}>
          {[OUTLINE_LEFT, OUTLINE_RIGHT].map((d, i) => (
            <g key={i}>
              <path d={d} pathLength="1" className={styles.trailGlow} />
              <path d={d} pathLength="1" className={styles.trailCore} />
            </g>
          ))}
        </g>
      </svg>
      <div className={styles.bottle}>
        <img className={styles.bottleDim} src={botella} alt="" />
        {/* el recorte va en una capa del tamaño de la caja (la imagen es más grande y está desplazada) */}
        <div className={styles.bottleLit} style={{ clipPath: `inset(0 0 ${BOTTLE_H - (on ? (fill ? cut : 0) : LIQ_BOTTOM)}px 0)` }}>
          <img src={botella} alt="" />
        </div>
      </div>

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
