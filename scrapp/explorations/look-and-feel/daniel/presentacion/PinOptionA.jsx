import LogoKamleon from '../../../../../design-system/icons/LogoKamleon';
import WanderBlobs from './WanderBlobs';
import PinScreen from './PinScreen';
import carlos from './option-a-carlos.png';
import styles from './PinOptionA.module.css';

/**
 * PIN de la Opción N (Figma Scrapp explorations, "screen example 35" 2160:17371; Daniel, 27/11), a 1280×800 (× 0,533),
 * sobre PinScreen. El fondo, las cuatro manchas grises del frame paseándose (WanderBlobs).
 */
const BLOBS = [
  { w: 349.4, h: 260.5, op: 0.5, r: '130px', m: [0.928, 0.373, -0.373, 0.928, 27.613, 700.399] },
  { w: 349.3, h: 262, op: 0.5, r: '131px 90px 90px 90px', m: [1, 0, 0, 1, 430.572, -162.983] },
  { w: 349.3, h: 262, op: 0.5, r: '90px', m: [1, 0, 0, 1, -164.83, -39.414] },
  { w: 349.3, h: 262, op: 0.5, r: '90px', m: [1, 0, 0, 1, 723.036, 702.53] },
];

export default function PinOptionA() {
  return (
    <PinScreen
      flat
      background={<WanderBlobs blobs={BLOBS} width={1280} height={800} blur={75} speed={23} keep={80} pad={170} />}
      // KAMLEON® como en el Home de la N: arriba a la derecha, 156 px, #8C8C8C (Daniel, 30/11; antes #CACACA a la izquierda)
      logo={<div style={{ position: 'absolute', right: 52, top: 52, lineHeight: 0 }}><LogoKamleon width={156} height={29} color="#8C8C8C" /></div>}
      left={
        <div className={styles.left}>
          <h1 className={styles.title}>Welcome back,<br />Carlos!</h1>
          <div className={styles.row}>
            <img className={styles.photo} src={carlos} alt="" draggable={false} />
            <div className={styles.pill}>
              <span className={styles.labels}>
                <span className={styles.kicker}>Your last score</span>
                <span className={styles.range}>Hydrated</span>
              </span>
              <span className={styles.chip}><span className={styles.dot} />75%</span>
            </div>
          </div>
        </div>
      }
    />
  );
}
