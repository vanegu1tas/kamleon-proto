import jugador from './moodboard/jugador.jpg';
import styles from './MoodboardC.module.css';
import { darken, alpha } from './darken';
import WaterC from './WaterC';

/**
 * Moodboard de la C · Calma (24/11). Lo diseñó Daniel en Figma (Scrapp explorations, página "-- Moodboards",
 * frame 2134:16946) y aquí está montado en código con las mismas medidas (lámina de 1920×1080), para que en pantalla
 * completa salga nítido. Márgenes de la lámina de la E (contenido de x 319 a 1601, de y 150 a 930).
 * Piezas: halo gris verdoso con los puntos del mandala · resultado (número fino, estado en turquesa, frase de tono y
 * semáforo en segmentos como el gauge) · tipografía en vidrio mate · jugador · píldoras en blanco cálido · paleta.
 * Foto en moodboard/jugador.jpg: se cambia sustituyendo el archivo.
 * dark (0–0,5): el slider "Grises · más oscuros" de las pantallas clave también oscurece el fondo, el halo y sus
 * dos muestras de la paleta (Daniel, 24/11), sin perder lo verdoso.
 */
const SWATCHES = ['#121110', '#2A3331', '#6B6660', '#A39E97', '#F5F2EE', '#2FD5CB'];
// semáforo: los cuatro rangos del gauge fino de la C (ScoreC.jsx), en línea recta y con su degradado cada uno
const ZONES = [
  { x: 319, w: 139.4, bg: 'linear-gradient(90deg, #E04F4A, #FAC63E)' },
  { x: 466.4, w: 144.7, bg: 'linear-gradient(90deg, #FAC63E, #FFF170 55%, #96D68F)' },
  { x: 619.1, w: 187.6, bg: 'linear-gradient(90deg, #96D68F, #2FD5CB 25%, #2FD5CB 89%, #96D68F)' },
  { x: 814.7, w: 64.3, bg: 'linear-gradient(90deg, #96D68F, #FAC63E 23%, #E04F4A)' },
];

export default function MoodboardC({ dark = 0 }) {
  const bg = darken('#121110', dark), halo = darken('#2A3331', dark);
  const swatches = [bg, halo, ...SWATCHES.slice(2)];
  return (
    <div className={styles.board} style={{ background: bg }}>
      <div className={styles.halo} style={{ background: `radial-gradient(ellipse closest-side, ${alpha(halo, 0.9)} 0%, ${alpha(halo, 0.45)} 45%, ${alpha(bg, 0)} 100%)` }} />
      {/* agua lenta solo en la zona del halo, como en la Home (Daniel, 25/11) */}
      <WaterC w={1300} h={1000} oval={[0.5, 0.5, 0.5, 0.5]} style={{ left: -51, top: 40, inset: 'auto', zIndex: 'auto' }} />
      <div className={styles.dots} />

      <div className={styles.num}>82</div>
      <div className={styles.pct}>%</div>
      <div className={styles.label}>HYDRATED</div>
      <p className={styles.phrase}>Take your time.</p>
      {ZONES.map(z => <i key={z.x} className={styles.zone} style={{ left: z.x, width: z.w, background: z.bg }} />)}
      <i className={styles.marker} />

      <div className={`${styles.glass} ${styles.typeCard}`}>
        <span className={styles.family}>Typeface</span>
        <span className={styles.word}>Circular Pro</span>
        <span className={styles.weights}>Book 400 · Medium 500</span>
      </div>

      <div className={`${styles.glass} ${styles.playerCard}`}>
        <img className={styles.photo} src={jugador} alt="" />
        <span className={styles.name}>Okafor</span>
        <span className={styles.number}>NO. 11</span>
      </div>

      <div className={`${styles.glass} ${styles.shapesCard}`}>
        <i className={styles.pill} style={{ top: 37.7, background: '#F2EEE8' }} />
        <i className={styles.pill} style={{ top: 111.2, background: 'rgba(242, 238, 232, 0.06)' }} />
        <i className={`${styles.pill} ${styles.pillVeil}`} style={{ top: 184.7 }} />
      </div>

      {swatches.map((c, i) => (
        <i key={i} className={styles.swatch} style={{ left: 979 + i * 105.55, background: c, boxShadow: i === 0 ? 'inset 0 0 0 1px rgba(255,255,255,0.12)' : 'none' }} />
      ))}
    </div>
  );
}
