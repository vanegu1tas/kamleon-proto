import LogoKamleon from '../../../../../design-system/icons/LogoKamleon';
import ScoreScreen from '../../../../recommendation/screens/ScoreScreen';
import { CX, CY } from '../../../../recommendation/gauge';
import styles from './ScoreOptionA.module.css';

/**
 * Score de la Opción N (Daniel, 27/11): el Score de hoy (el del Recommendation Engine, gauge, marcador, rango y frase)
 * con el número y la bola del Figma de la opción (Scrapp explorations, "screen example3" 2160:17226, × 0,533): el
 * círculo turquesa con la sombra interior y el número en Medium con el % pequeño, en el centro del gauge.
 */
const SCORE = 75;

export default function ScoreOptionA() {
  return (
    <div style={{ position: 'relative', width: 1280, height: 800, overflow: 'hidden' }}>
    <ScoreScreen
      score={SCORE}
      variant="original"
      // la bola sale cuando para el indicador (revealed); el número cuenta desde el principio (Daniel, 27/11)
      center={(n, revealed) => (
        <div className={styles.center} style={{ left: CX, top: CY }}>
          <span className={`${styles.ball} ${revealed ? styles.ballIn : ''}`} />
          <p className={styles.number}><span>{n}</span><span className={styles.pct}>%</span></p>
        </div>
      )}
    />
    {/* KAMLEON® como en el Home de la N: arriba a la derecha, 156 px, #8C8C8C (Daniel, 30/11) */}
    <div style={{ position: 'absolute', right: 52, top: 52, lineHeight: 0 }}><LogoKamleon width={156} height={29} color="#8C8C8C" /></div>
    </div>
  );
}
