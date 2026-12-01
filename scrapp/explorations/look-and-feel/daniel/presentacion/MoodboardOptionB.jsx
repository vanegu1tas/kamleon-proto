import content from './moodboard-option-b-content.png';
import PrototypeGlows from './PrototypeGlows';
import styles from './MoodboardOptionB.module.css';

/**
 * Moodboard "Opción B" (Figma Scrapp explorations, sección "Option B", frame 2160:18078; Daniel, 27/11), en dos capas:
 * · fondo: (30/11) el del prototipo de Figma (PrototypeGlows): dos elipses turquesa que entran por los bordes, se
 *   desplazan y se desvanecen, en bucle de 19,2 s. Antes, EdgeGlows (dos degradados recorriendo el borde) y, antes, el
 *   movimiento del fondo del login (LoginGlows al 45 %), que se veía demasiado verde;
 * · encima: el resto del frame exportado a 2× con fondo transparente (sin el relleno).
 * La lámina va en su proporción, 16:10 (2403×1502 → 1920×1200).
 * (1/12) El contenido es ahora el del frame 2208:18685 ("Moodboard B · 1920x1080", ya a la medida); el fondo animado
 * sigue igual (Daniel: conservar la animación).
 * (30/11) Pasa a 1920×1080 como la E: el contenido no se escala, se recortan 60 px de negro arriba y abajo (el contenido
 * va de 210 a 985, queda a 150 del borde); el fondo se ajusta al alto nuevo.
 */
export default function MoodboardOptionB() {
  return (
    <div className={styles.board}>
      <PrototypeGlows width={1920} height={1080} />
      <img className={styles.content} src={content} alt="" draggable={false} />
    </div>
  );
}
