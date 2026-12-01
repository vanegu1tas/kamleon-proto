import PrototypeGlows from './PrototypeGlows';
import PinScreen from './PinScreen';
import carlos from './option-a-carlos.png';
import styles from './PinOptionB.module.css';

/**
 * PIN de la Opción B (Figma Scrapp explorations, "screen example 10" 2160:17846; Daniel, 27/11), a 1280×800 (× 0,533),
 * sobre PinScreen (el mismo teclado que la N). Lo suyo: el saludo en Medium, la tarjeta gris "Your last score · 85%" y el
 * logo #E6E6E6 (30/11; antes gris oscuro); de fondo, el mismo fondo que su moodboard (PrototypeGlows, 30/11; antes el del login, LoginGlows al 30 %).
 */
export default function PinOptionB() {
  return (
    <PinScreen
      background={<PrototypeGlows width={1280} />}
      logoColor="#E6E6E6"
      left={
        <div className={styles.left}>
          <h1 className={styles.title}>Welcome back,<br />Carlos!</h1>
          <div className={styles.row}>
            <img className={styles.photo} src={carlos} alt="" draggable={false} />
            <div className={styles.card}>
              <span className={styles.kicker}>Your last score</span>
              <span className={styles.score}><span className={styles.dot} /><span className={styles.num}>85<span className={styles.pct}>%</span></span></span>
            </div>
          </div>
        </div>
      }
    />
  );
}
