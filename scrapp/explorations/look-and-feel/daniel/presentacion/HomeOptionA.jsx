import LogoKamleon from '../../../../../design-system/icons/LogoKamleon';
import QrPlaceholder from '../../../../components/QrPlaceholder';
import WanderBlobs from './WanderBlobs';
import styles from './HomeOptionA.module.css';

/**
 * Home de "Option A" (Figma Scrapp explorations, "welcome screen" 2160:17251; Daniel, 27/11). El frame mide 2403×1502:
 * aquí, a nuestra pantalla de 1280×800 (todo × 0,533), con la Circular del DS también en "Save your sample" (en el
 * Figma va en Figtree). El fondo, las cinco manchas grises del frame paseándose como en su moodboard (WanderBlobs).
 */
// m: matriz de Figma relativa al frame, ya a 1280×800
const BLOBS = [
  { w: 349.4, h: 260.5, op: 0.5, r: '130px', m: [-0.76, 0.65, -0.65, -0.76, 214.836, 1.529] },
  { w: 349.4, h: 260.5, op: 0.5, r: '130px', m: [-0.771, 0.637, -0.637, -0.771, 562.606, 714.384] },
  { w: 546.4, h: 262, op: 0.6, r: '131px', m: [-0.933, -0.359, 0.359, -0.933, 978.184, 150.515] },
  { w: 423.5, h: 257.3, op: 0.5, r: '90px', m: [-1, 0, 0, -1, 342.505, 369.671] },
  { w: 349.4, h: 280.7, op: 0.6, r: '131px 90px 90px 90px', m: [0, 1, -1, 0, 1498.394, 400.033] },
];

const Svg = ({ size, children }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
const IconPerson = () => <Svg size={32}><circle cx="12" cy="8" r="4" /><path d="M4.5 21c.9-4 3.9-6 7.5-6s6.6 2 7.5 6" /></Svg>;
const IconContactless = () => (
  <Svg size={32}><circle cx="6" cy="12" r="1" fill="currentColor" stroke="none" /><path d="M9.5 8.5a5 5 0 0 1 0 7" /><path d="M12.5 6a8.5 8.5 0 0 1 0 12" /><path d="M15.5 3.5a12 12 0 0 1 0 17" /></Svg>
);
const IconPhone = () => <Svg size={32}><rect x="7" y="2.5" width="10" height="19" rx="2.5" /><path d="M11 18.5h2" /></Svg>;
const IconChevron = () => <Svg size={24}><path d="M9.5 6l6 6-6 6" /></Svg>;
const IconDown = () => <Svg size={24}><path d="M12 5v14M6.5 13.5L12 19l5.5-5.5" /></Svg>;

export default function HomeOptionA() {
  return (
    <div className={styles.screen}>
      <WanderBlobs blobs={BLOBS} width={1280} height={800} blur={75} speed={23} keep={80} pad={170} />
      <div className={styles.logo}><LogoKamleon width={156} height={29} color="#8C8C8C" /></div>

      <h1 className={styles.title}>Urinate to track<br />your hydration</h1>

      <div className={styles.save}>
        <p className={styles.label}>Save your sample</p>
        <div className={styles.row}>
          <button className={`${styles.card} ${styles.cardOn}`}>
            <span className={styles.top}><IconPerson /><span className={styles.aside}><IconChevron /></span></span>
            <span className={styles.text}>Select profile</span>
          </button>
          <div className={styles.card}>
            <span className={styles.top}><IconContactless /><span className={styles.aside}><IconDown /></span></span>
            <span className={styles.text}>Contactless scan</span>
          </div>
          <div className={`${styles.card} ${styles.cardQr}`}>
            <span className={styles.col}><IconPhone /><span className={styles.text}>QR scan</span></span>
            <span className={styles.qr}><QrPlaceholder size={91} color="#000" /></span>
          </div>
        </div>
      </div>
    </div>
  );
}
