import botella from '../../assets/explo5/botella.png';
import botellaGlow from '../../assets/explo5/botella-glow.svg';
import styles from './BottleIdle.module.css';

/**
 * Botella en reposo (Daniel, 26/11): para que la foto no se quede quieta una vez asentada. Tres opciones aparte
 * (engranaje "Botella en reposo"):
 * - 'floatSheen' flotar + brillo: el grupo de la botella sube y baja con un giro mínimo (clase `float` en .left) y cada
 *   pocos segundos la cruza una franja de luz inclinada como las franjas del fondo (<Sheen />);
 * - 'parallax' paralaje: la botella se desliza despacio (clase `parallax`) y las franjas del fondo al revés (Stripes, idle);
 * - 'glow' el halo respira: una segunda copia del brillo de detrás se enciende y se apaga despacio (<GlowBreath />).
 */
// la foto dentro de la caja de la botella (como .bottle img): máscara para que el brillo tenga su forma
const MASK = { WebkitMaskImage: `url(${botella})`, maskImage: `url(${botella})`, WebkitMaskSize: '938.8px 940.4px', maskSize: '938.8px 940.4px',
  WebkitMaskPosition: '-328.2px -152.8px', maskPosition: '-328.2px -152.8px', WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat' };

export const floatClass = styles.float;
export const parallaxClass = styles.parallax;

export function GlowBreath() {
  return <img className={styles.glowBreath} src={botellaGlow} alt="" aria-hidden="true" />;
}

export function Sheen() {
  return (
    <div className={styles.sheen} style={MASK} aria-hidden="true">
      <span className={styles.sheenBand} />
    </div>
  );
}
