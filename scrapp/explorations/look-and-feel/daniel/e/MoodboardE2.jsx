import WaveMesh from './WaveMesh';
import jugador1 from './moodboard/jugador-1.jpg';
import jugador2 from './moodboard/jugador-2.jpg';
import styles from './MoodboardE2.module.css';

// Moodboard de la E · v2 (24/11). La ola de puntos 3D está en WaveMesh.jsx.


// Paso 2 (Daniel, 24/11): la info del moodboard anterior encima de la ola, más el score. Collage: las piezas sueltas,
// arriba en el negro y los materiales (panel negro 66 %, velo 7 %) encima de los puntos. Sin las formas (Daniel, 24/11).

// Línea de zonas: un solo degradado continuo (el del semáforo, sobre la escala 0–100 del score) cortado en los límites
// de zona con huecos de 4 px (máscara). Punto blanco en el score. (Daniel, 24/11: un degradado por tramo se veía mal.)
const CUTS = [37.5, 59.5, 90.5];
function ScoreCard({ score }) {
  return (
    <div className={styles.scoreCard}>
      <span className={styles.sNum}><span>{score}<span className={styles.sPct}>%</span></span></span>
      <div className={styles.sLine}>
        <i style={{ WebkitMaskImage: ZONE_MASK, maskImage: ZONE_MASK }} />
        <b style={{ left: `${score}%` }} />
      </div>
    </div>
  );
}
export const ZONE_MASK = `linear-gradient(90deg, ${[0, ...CUTS].map((c, k) => {
  const from = k === 0 ? '0%' : `calc(${c}% + 2px)`, to = k < CUTS.length ? `calc(${CUTS[k]}% - 2px)` : '100%';
  return `#000 ${from}, #000 ${to}, transparent ${to}`;
}).join(', ')})`;

export default function MoodboardE2() {
  return (
    <div className={styles.board}>
      {/* ?capture (pasar a Figma): sin la ola, el fondo negro (Daniel la pone en Figma, 24/11) */}
      {!new URLSearchParams(window.location.search).has('capture') && <WaveMesh />}

      {/* tarjeta del score en lugar de "Aa" (Daniel, 24/11; el gauge grande daba problemas): el número y debajo
          una línea con las zonas del gauge (mismos colores y proporciones) y el punto blanco en el score */}
      <div className={styles.typeCard}>
        <span className={styles.family}>Typeface</span>
        <span className={styles.word}>Circular Pro</span>
        <span className={styles.weights}>Book 400 · Medium 500</span>
      </div>
      {/* "Aa" vuelve junto a la tarjeta del nombre (Daniel, 25/11); el score baja bajo la frase */}
      <div className={styles.aaCard}><span className={styles.aaBig}>Aa</span></div>

      <p className={styles.phrase}>You&apos;re hydrated.<br />Keep it up.</p>
      <ScoreCard score={82} />

      {/* los jugadores dentro de los materiales (Daniel, 24/11), como en el moodboard anterior */}
      {/* columna de jugadores a la derecha (Figma de Daniel 2147:17169, 25/11): 352×424, 12 px entre ellos, 110 arriba y
          abajo; foto, nombre (de relleno), dorsal · posición y botón: secundario de velo en el negro · primario en el velo */}
      <div className={styles.glass}>
        <img className={styles.player} src={jugador1} alt="" />
        <span className={styles.pName}>Marcus Reid</span>
        <span className={styles.pSub}>#7 · Forward</span>
        <span className={`${styles.btn} ${styles.btnSecondary}`}>View</span>
      </div>
      <div className={styles.veil}>
        <img className={styles.player} src={jugador2} alt="" />
        <span className={styles.pName}>Leo Hartmann</span>
        <span className={styles.pSub}>#10 · Midfielder</span>
        <span className={`${styles.btn} ${styles.btnPrimary}`}>Start</span>
      </div>
    </div>
  );
}
