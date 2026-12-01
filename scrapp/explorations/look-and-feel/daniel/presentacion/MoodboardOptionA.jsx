import content from './moodboard-option-n-content.png';
import WanderBlobs from './WanderBlobs';
import styles from './MoodboardOptionA.module.css';

/**
 * Moodboard "Opción N" (Figma Scrapp explorations, frame 2194:18158; Daniel, 30/11; sustituye al 2160:17571), en dos capas.
 * (1/12) El contenido es ahora el del frame 2208:18584 ("Moodboard A · 1920x1080", ya a la medida de la lámina); el
 * fondo de manchas sigue siendo el de antes (Daniel: conservar la animación):
 * · fondo: las seis manchas grises difuminadas ("Background+Blur" del Container), con su matriz, radio y opacidad de
 *   Figma; se pasean por la pantalla sin chocarse (WanderBlobs);
 * · encima: el contenido (gauge, titular, tarjetas, muestras) exportado sin las manchas ni el fondo, a 2× de la lámina.
 * El frame mide 2335×1502: se escala a 1920 de ancho (× 0,822) en una lámina 1920×1200 (16:10, como la Opción B) y
 * se recortan 17,5 px arriba y abajo, donde solo hay negro.
 */
const S = 1920 / 2335;
// (30/11) lámina 1920×1080 como la E: el contenido (sin escalar) queda centrado en alto, 131 px de aire arriba y abajo
const DY = (1080 - 1502 * S) / 2 - 15;   // −92,5
// en px del frame de Figma: w, h, opacidad, radios y matriz [a, b, c, d, e, f] relativa al frame
const FIG = [
  { w: 656, h: 489, op: 0.5, r: [244.3], m: [-0.76, 0.65, -0.65, -0.76, 403.32, 1.87] },
  { w: 656, h: 489, op: 0.5, r: [244.3], m: [-0.771, 0.637, -0.637, -0.771, 1479.205, -20.855] },
  { w: 1025.9, h: 491.9, op: 0.6, r: [245.9], m: [-0.933, -0.359, 0.359, -0.933, 2061.388, 354.569] },
  { w: 1025.9, h: 491.9, op: 0.6, r: [245.9], m: [-0.933, -0.359, 0.359, -0.933, 2125.391, 2170.569] },
  { w: 795, h: 483, op: 0.5, r: [169.1], m: [-1, 0, 0, -1, 320, 770] },
  { w: 656, h: 527, op: 0.6, r: [245.9, 169.1, 169.1, 169.1], m: [0, 1, -1, 0, 2745, 750] },
];
const BLOBS = FIG.map(({ w, h, op, r, m: [a, b, c, d, e, f] }) => ({
  w: w * S, h: h * S, op, r: r.map(v => `${(v * S).toFixed(1)}px`).join(' '), m: [a, b, c, d, e * S, f * S + DY],
}));

export default function MoodboardOptionA() {
  return (
    <div className={styles.board}>
      {/* layer blur 282 de Figma ≈ blur(141px) de CSS, × 0,822 */}
      <WanderBlobs blobs={BLOBS} width={1920} height={1080} blur={116} speed={34} keep={120} pad={260} />
      <img className={styles.content} src={content} alt="" draggable={false} />
    </div>
  );
}
