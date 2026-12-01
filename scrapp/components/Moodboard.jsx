import { useEffect, useState } from 'react';
import styles from './Moodboard.module.css';

/**
 * Visor del moodboard de una dirección de Look & feel (andamiaje del microsite, Daniel 23/11).
 * La lámina mide 1920×1080 (como la del estudio) y se escala para caber en la ventana, sin marco de dispositivo:
 * no es una pantalla de la scrapp. Pantalla completa (modo presentación, Daniel 23/11): icono dentro de la lámina,
 * arriba a la derecha, que solo sale al pasar el ratón; la lámina sola a toda la pantalla, sin el icono: se sale con Esc. A las pantallas clave se pasa con las pestañas de debajo (sin botón propio: Daniel, 23/11).
 *
 *   <MoodboardView bg="#121212" deck={{ ids: ['a', 'c', 'e'], current: 'a', base: '#/look-and-feel/' }}><MoodboardA /></MoodboardView>
 *
 * deck (Daniel, 24/11): en pantalla completa, ↑ / ↓ pasan a la lámina anterior / siguiente de las que tienen moodboard
 * (en bucle) sin salir del modo presentación. Para eso la pantalla completa es la del documento entero (no la de la
 * lámina): al cambiar de ruta la lámina nueva se monta ya a pantalla completa. ← / → (cambian de item en el hub) no
 * hacen nada en pantalla completa, para no caer en una dirección sin moodboard.
 */
const W = 1920, H = 1080;
// ?capture (pasar a Figma) o ?bare=1: la lámina sola, 1920×1080 exactos arriba a la izquierda, sin visor ni escala
const Q = new URLSearchParams(window.location.search);
export const RAW = Q.has('capture') || Q.get('bare') === '1';

function useScale() {
  const calc = () => document.fullscreenElement
    ? Math.min(window.innerWidth / W, window.innerHeight / H)
    : Math.min((window.innerWidth - 120) / W, (window.innerHeight - 260) / H);
  const [scale, setScale] = useState(calc);
  useEffect(() => {
    const on = () => setScale(calc());
    window.addEventListener('resize', on);
    document.addEventListener('fullscreenchange', on);
    return () => { window.removeEventListener('resize', on); document.removeEventListener('fullscreenchange', on); };
  }, []);
  return scale;
}

// bg: color del fondo de la lámina, para rellenar las bandas en pantalla completa si la pantalla no es 16:9
export default function MoodboardView({ bg = '#000', deck, children }) {
  if (RAW) return children;
  return <Viewer bg={bg} deck={deck}>{children}</Viewer>;
}

function Viewer({ bg, deck, children }) {
  const scale = useScale();
  const [full, setFull] = useState(() => !!document.fullscreenElement);
  useEffect(() => {
    const on = () => setFull(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', on);
    return () => document.removeEventListener('fullscreenchange', on);
  }, []);
  // ↑ / ↓ entre láminas en pantalla completa; ← / → bloqueadas ahí (fase de captura: antes que el hub)
  useEffect(() => {
    if (!full) return undefined;
    const onKey = e => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.stopImmediatePropagation(); return; }
      if (!deck || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
      e.preventDefault(); e.stopImmediatePropagation();
      const i = deck.ids.indexOf(deck.current), n = deck.ids.length;
      window.location.hash = deck.base + deck.ids[(i + (e.key === 'ArrowDown' ? 1 : -1) + n) % n];
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [full, deck?.current]);
  const toggleFull = () => document.documentElement.requestFullscreen();
  return (
    <div className={`${styles.view} ${full ? styles.viewFull : ''}`}>
      <figure className={styles.pane}>
        <div className={`${styles.window} ${full ? styles.full : ''}`} style={full ? { background: bg } : { width: W * scale, height: H * scale }}>
          <div className={styles.canvas} style={full
            ? { transform: `translate(${(window.innerWidth - W * scale) / 2}px, ${(window.innerHeight - H * scale) / 2}px) scale(${scale})` }
            : { transform: `scale(${scale})` }}>{children}</div>
          {!full && <button className={styles.fullBtn} onClick={toggleFull} aria-label="Pantalla completa" title="Pantalla completa (Esc para salir)">
            <svg width="16" height="16" viewBox="0 0 14 14" aria-hidden="true"><path d="M1.5 5V1.5H5M9 1.5h3.5V5M12.5 9v3.5H9M5 12.5H1.5V9" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>}
        </div>
      </figure>
    </div>
  );
}

/** Fotos opcionales del moodboard: archivos que Daniel deja en la carpeta moodboard/ de la dirección
 *  (material.jpg, tono.jpg…). Se pasan con import.meta.glob desde cada dirección; si no está, sale el hueco. */
export function photoFrom(files, name) {
  const hit = Object.entries(files).find(([p]) => p.split('/').pop().split('.')[0] === name);
  return hit ? hit[1] : null;
}
