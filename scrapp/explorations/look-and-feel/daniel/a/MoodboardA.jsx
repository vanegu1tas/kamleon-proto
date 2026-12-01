import jugador from './moodboard/jugador.png';
import mandala from './moodboard/mandala.svg';
import styles from './MoodboardA.module.css';

/**
 * Moodboard de la A · Kamleon evolucionado (24/11). Lo diseñó Daniel en Figma (Scrapp explorations, página
 * "-- Moodboards", frame 2121:14367) y aquí está montado en código con las mismas medidas (lámina de 1920×1080),
 * para que en pantalla completa salga nítido. Imágenes en moodboard/ (jugador.png, mandala.svg): se cambian
 * sustituyendo el archivo con el mismo nombre.
 * Piezas: tipografía (card + "Aa"), tono (la frase repetida apagándose), formas (píldoras y círculos grises, el
 * turquesa solo para Hydrated), semáforo en degradado (se mantiene) y el jugador en card con el dorsal y el mandala.
 */
// Rejilla de formas (posiciones del frame)
const SHAPES = [
  { x: 368, y: 540, w: 76, h: 76, bg: '#282828' },
  { x: 454, y: 540, w: 169, h: 76, bg: '#FFFFFF' },
  { x: 365, y: 627, w: 79, h: 162, bg: '#282828' },
  { x: 456, y: 626, w: 76, h: 76, bg: '#282828' },
  { x: 544, y: 627, w: 79, h: 162, bg: '#282828' },
  { x: 456, y: 713, w: 76, h: 76, bg: '#2FD5CB' },
  { x: 365, y: 799, w: 169, h: 76, outline: true },
  { x: 547, y: 799, w: 76, h: 76, bg: '#9E9E9E' },
];
const FADE = [1, 0.5, 0.3, 0.15, 0.05];   // la frase se apaga de blanco a casi nada

export default function MoodboardA() {
  return (
    <div className={styles.board}>
      <div className={styles.typeCard}>
        <span className={styles.family}>Typeface</span>
        <span className={styles.word}>Circular Pro</span>
        <span className={styles.weights}>Book 400 · Medium 500</span>
      </div>
      <div className={styles.aa}>Aa</div>

      <div className={styles.phrases}>
        {FADE.map(o => <p key={o} style={{ opacity: o }}>You’re dehydrated.</p>)}
      </div>

      <div className={styles.card} style={{ left: 325, width: 338 }} />
      {SHAPES.map((s, i) => (
        <div key={i} className={`${styles.shape} ${s.outline ? styles.outline : ''}`}
          style={{ left: s.x, top: s.y, width: s.w, height: s.h, background: s.bg }} />
      ))}

      <div className={styles.card} style={{ left: 711, width: 498 }}>
        <i className={styles.marker} />
        <i className={styles.zones} />
      </div>

      <div className={`${styles.card} ${styles.player}`} style={{ left: 1257, width: 338 }}>
        <img className={styles.mandala} src={mandala} alt="" />
        <img className={styles.photo} src={jugador} alt="" />
        <span className={styles.dorsal}>7</span>
      </div>
    </div>
  );
}
