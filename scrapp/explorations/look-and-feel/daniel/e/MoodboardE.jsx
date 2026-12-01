import ola from './moodboard/ola.png';
import jugador1 from './moodboard/jugador-1.jpg';
import jugador2 from './moodboard/jugador-2.jpg';
import styles from './MoodboardE.module.css';

/**
 * Moodboard de la E · Escenario (24/11). Lo diseñó Daniel en Figma (Scrapp explorations, página "-- Moodboards",
 * frame 2130:14522) y aquí está montado en código con las mismas medidas (lámina de 1920×1080), para que en pantalla
 * completa el texto y las formas salgan nítidos. Las imágenes (ola y jugadores) son las originales de ese frame, en
 * moodboard/; para cambiarlas basta con sustituir el archivo con el mismo nombre.
 * No sigue la estructura de la A: la pieza grande es la ola de puntos (en la E el agua es la imagen de la dirección).
 */
// Formas (rejilla 4×2 de 93 px): blanco sólido = lo que se pulsa · velo blanco 7 % con borde = lo demás.
// Arriba círculos, abajo cuadrados redondeados.
const SHAPES = [
  { x: 1175, y: 657, r: 999, kind: 'shapeVeil' },
  { x: 1281, y: 658, r: 999, kind: 'shapeSolid' },
  { x: 1390, y: 657, r: 999, kind: 'shapeVeil' },
  { x: 1496, y: 658, r: 999, kind: 'shapeSolid' },
  { x: 1175, y: 762, r: 22, kind: 'shapeSolid' },
  { x: 1281, y: 766, r: 18, kind: 'shapeVeil' },
  { x: 1390, y: 762, r: 22, kind: 'shapeSolid' },
  { x: 1496, y: 766, r: 18, kind: 'shapeVeil' },
];

export default function MoodboardE() {
  return (
    <div className={styles.board}>
      <div className={styles.glow} />
      {/* la ola: recorte del frame de Figma (la imagen se sale por abajo, detrás de los paneles) */}
      <div className={styles.wave}><img src={ola} alt="" /></div>
      <div className={styles.zones} />

      <div className={styles.glass} />
      <div className={styles.veil} />

      <div className={styles.typeCard}>
        <span className={styles.family}>Circular Pro</span>
        <span className={styles.word}>Hydrated</span>
        <span className={styles.weights}>Book 400 · Medium 500</span>
      </div>

      {SHAPES.map((s, i) => (
        <div key={i} className={`${styles.shape} ${styles[s.kind]}`} style={{ left: s.x, top: s.y, borderRadius: s.r }} />
      ))}

      <img className={styles.player} style={{ left: 477 }} src={jugador1} alt="" />
      <img className={styles.player} style={{ left: 858 }} src={jugador2} alt="" />

      <p className={styles.phrase}>You&apos;re hydrated.<br />Keep it up.</p>
      <div className={styles.aa}>Aa</div>
    </div>
  );
}
