import { useEffect, useState } from 'react';
import { BOTTLE_ML, getZoneIndex, mlToOz, ZONES } from '../../gauge';
import botellaFondo from '../../assets/explo5/botella-fondo.png';
import drops from '../../assets/explo5/drops.png';
import botella from '../../assets/explo5/botella.png';
import jugador from '../../assets/explo5/jugador.png';
import botellaGlow from '../../assets/explo5/botella-glow.svg';
import flecha from '../../assets/explo5/flecha-der.svg';
import placa from '../../assets/explo5/placa.svg';
import placaOz from '../../assets/explo5/placa-oz.svg';
import rayo1 from '../../assets/explo5/rayo-1.svg';
import rayo2 from '../../assets/explo5/rayo-2.svg';
import styles from './RecoFullBottle.module.css';

/**
 * Exploración 5 · Botella entera (Daniel, 26/11). Montada tal cual del Figma "Explorations - Web App 2.1",
 * frame 2009:53922 "Background (neutro · degradado)": a la izquierda el jugador con su score y el rango, la frase y el
 * producto; a la derecha la botella grande con la placa "FULL BOTTLE · 20oz" y, detrás, la botella gigante girada,
 * las gotas y el rayo de Gatorade.
 * Del score sale el número y el color del rango. Cuánto tomar (26/11, como la Exploración 2): la botella entera en gris
 * y a color solo lo que hay que tomar (desde arriba del líquido); la placa ("HALF BOTTLE · 10oz") baja hasta esa marca.
 * Sin el contador del frame: el del RE ya va en la misma esquina.
 */
// el amarillo del frame (hydration-ranges/dehydrated) es #FFD952; el resto de rangos, el color del gauge
const RANGE_COLOR = { dehydrated: '#FFD952' };
// la botella en su caja (264×659): medida en la foto de este frame, la tapa acaba en 66 y la botella en 646; el líquido
// va de 68 a 646 (los topes de la Exploración 2, 150–636, son de otra foto y dejaban la mitad demasiado abajo)
const BOTTLE_TOP = 89, LIQ_TOP = 68, LIQ_BOTTOM = 646, BOTTLE_H = 659;
const LINE_Y = 159.5;   // la línea de la placa en el frame (botella entera)
// cuánto, al cuarto más cercano: la placa, la frase
const AMOUNT = {
  1: { plate: 'Full bottle', lead: 'Recover you body with full bottle of:' },
  0.75: { plate: '¾ bottle', lead: 'Recover your body with ¾ of a bottle of:' },
  0.5: { plate: 'Half bottle', lead: 'Recover your body with half a bottle of:' },
  0.25: { plate: '¼ bottle', lead: 'Recover your body with a quarter bottle of:' },
};

export default function RecoFullBottle({ score = 48 }) {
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
  useEffect(() => { const t = setTimeout(() => setOn(true), 1500); return () => clearTimeout(t); }, []);
  return (
    <div className={styles.screen}>
      {/* fondo: la botella gigante girada, las gotas y el rayo */}
      <div className={styles.bigBottleBox}>
        <div className={styles.bigBottle}><img src={botellaFondo} alt="" /></div>
      </div>
      <img className={styles.drops} src={drops} alt="" />

      {/* botella con su brillo */}
      <img className={styles.glow} src={botellaGlow} alt="" />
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

      {/* jugador, score y rango */}
      <span className={styles.ring} style={{ borderColor: color }} />
      <img className={styles.photo} src={jugador} alt="" />
      <p className={styles.number} style={{ color }}>{score}</p>
      <p className={styles.percent} style={{ color }}>%</p>
      <p className={styles.range} style={{ color }}>{zone.short}</p>

      {amount ? (
        <>
          <p className={styles.lead}>{amount.lead}</p>
          <p className={styles.product}>Gatorlyte</p>
        </>
      ) : (
        <>
          <p className={styles.lead}>You&apos;re above the optimal range.</p>
          <p className={styles.product}>No drink needed</p>
        </>
      )}
    </div>
  );
}
