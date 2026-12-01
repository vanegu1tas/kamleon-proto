import { useState } from 'react';
import LogoKamleon from '../../../../../design-system/icons/LogoKamleon';
import styles from './PinOptionA.module.css';

/**
 * El PIN de las opciones de la Presentación (N y B; Daniel, 27/11): el teclado redondo con los puntos a la derecha,
 * como en sus Figma (× 0,533). Interactivo: los puntos se llenan al pulsar, la tecla pulsada se aclara y al cuarto número
 * entra solo y se queda el "Welcome, Carlos" hasta pasar de lámina con →.
 *   background: lo que va detrás · logoColor · left: el bloque de la izquierda (saludo, foto, último score)
 */
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];

const IconDelete = () => (
  <svg width="45" height="45" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M8.6 5h9.4A3 3 0 0 1 21 8v8a3 3 0 0 1-3 3H8.6a2 2 0 0 1-1.5-.7L3.4 13.3a2 2 0 0 1 0-2.6l3.7-5A2 2 0 0 1 8.6 5Z" />
    <path d="M11 9.5l5 5M16 9.5l-5 5" />
  </svg>
);

export default function PinScreen({ background, logoColor, left, flat = false, logo = null }) {
  // logo (Opción N, 30/11): el KAMLEON® propio de la pantalla (otro tamaño y sitio) en vez del de siempre
  // flat (Opción N, 30/11): teclas y huecos del PIN sin el borde
  const [pin, setPin] = useState('');
  const [ok, setOk] = useState(false);
  const [hit, setHit] = useState(null);   // la tecla que se aclara al pulsarla

  const press = k => {
    if (ok || !k) return;
    setHit(k); setTimeout(() => setHit(h => (h === k ? null : h)), 180);
    if (k === 'del') { setPin(p => p.slice(0, -1)); return; }
    if (pin.length >= 4) return;
    const next = pin + k;
    setPin(next);
    if (next.length === 4) setTimeout(() => setOk(true), 260);
  };

  return (
    <div className={`${styles.screen} ${flat ? styles.flat : ''}`}>
      {background}
      {logo ?? <div className={styles.logo}><LogoKamleon width={180} height={33} color={logoColor} /></div>}

      <div className={`${styles.stage} ${ok ? styles.out : ''}`}>
        {left}

        <div className={styles.pad}>
          <div className={styles.dots}>
            {[0, 1, 2, 3].map(i => <span key={i} className={`${styles.pinDot} ${i < pin.length ? styles.pinDotOn : ''}`} />)}
          </div>
          <div className={styles.keys}>
            {KEYS.map((k, i) => (k
              ? <button key={i} className={`${styles.key} ${hit === k ? styles.keyHit : ''}`} onClick={() => press(k)} aria-label={k === 'del' ? 'Delete' : k}>
                  {k === 'del' ? <IconDelete /> : k}
                </button>
              : <span key={i} />))}
          </div>
        </div>
      </div>

      {ok && <p className={styles.welcome}>Welcome, Carlos</p>}
    </div>
  );
}
