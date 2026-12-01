import jugador from '../a/moodboard/jugador.png';
import mandala from '../a/moodboard/mandala.svg';
import styles from './MoodboardF.module.css';

/**
 * Moodboard de la F · Webapp (Daniel, 26/11). La misma lámina que la A (1920×1080, mismas piezas y posiciones) con
 * la piel de la webapp: fondo con el degradado del Sidebar, grises fríos del DS, tarjetas con el borde grey-25, radio
 * 20 y la sombra del Sidebar, y el degradado turquesa → azul del avatar solo en una píldora (el Log in de la Home).
 * Las imágenes son las de la A (a/moodboard/).
 */
// Rejilla de formas (posiciones del frame)
const SHAPES = [
  { x: 368, y: 540, w: 76, h: 76, bg: '#1E2730' },
  { x: 454, y: 540, w: 169, h: 76, bg: 'linear-gradient(45deg, #00C9A7, #60A5FA)' },   // el acento: solo el Log in
  { x: 365, y: 627, w: 79, h: 162, bg: '#1E2730' },
  { x: 456, y: 626, w: 76, h: 76, bg: '#1E2730' },
  { x: 544, y: 627, w: 79, h: 162, bg: '#1E2730' },
  { x: 456, y: 713, w: 76, h: 76, bg: '#2FD5CB' },
  { x: 365, y: 799, w: 169, h: 76, outline: true },
  { x: 547, y: 799, w: 76, h: 76, bg: '#FFFFFF' },   // el resto de principales, en blanco
];
const FADE = [1, 0.5, 0.3, 0.15, 0.05];   // la frase se apaga de blanco a casi nada

export default function MoodboardF() {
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
