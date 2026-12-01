import LogoKamleon from '../../../../../design-system/icons/LogoKamleon';
import ScreenE from './ScreenE';
import WaveMesh from './WaveMesh';
import HomeLayout from '../HomeLayout';
import base from './E.module.css';
import styles from './HomeE.module.css';

/**
 * Home / reposo · E (17/11). El escenario es el protagonista: el agua ocupa la pantalla y la
 * interfaz va en un panel negro centrado (título, Log in, entrar sin cuenta). El QR en otro panel
 * pequeño abajo a la derecha y "Tap your card" en el centro de abajo, como en la A.
 * home 'brand' (feedback de business, 18/11: en la Home se respetó demasiado la actual; más marca, logo grande y
 * colores de Kamleon): los puntos del agua forman el mandala en turquesa, debajo KAMLEON® grande y el contenido de
 * siempre. 'actual' = la Home de antes (se conserva como opción).
 * 24/11 (Daniel): en el engranaje quedan solo 'actual' (Anterior) y 'wave' = la misma Home con la ola de puntos 3D del
 * moodboard v2 de fondo en lugar del agua de semitono. Las de marca (top, side, center) siguen aquí pero sin opción.
 */
// Homes de marca (feedback de business 18/11; variantes Daniel 20/11). Mandala de agua en px de pantalla:
// cx, cy, d (diámetro), k (brillo extra).
// cls = cómo se coloca el bloque de texto.
const BRAND = {
  top:    { logo: { cx: 640, cy: 196, d: 340 } },                                    // arriba, info debajo
  center: { logo: { cx: 640, cy: 392, d: 660, k: 0.15 }, cls: 'brandCenter' },       // detrás, apagado
  side:   { logo: { cx: 1280, cy: 400, d: 780 }, cls: 'brandSide', qrLeft: true },   // medio mandala: el centro en el borde derecho
};

const LAYOUTS = ['marca', 'split', 'barra', 'guardar'];

export default function HomeE({ home = 'actual', buttons = 'surface', ...props }) {
  if (BRAND[home]) return <HomeBrand key={home} {...props} variant={home} />;
  // Homes nuevas (25/11): KAMLEON® grande y las tres formas de guardar (HomeLayout), con la ola 3D de fondo
  if (LAYOUTS.includes(home)) return (
    <ScreenE {...props} hideWordmark={home !== 'split'} background={<WaveMesh width={1280} height={800} drop={0.62} />}>
      <HomeLayout key={home} layout={home} base={base} text="var(--e-text)" text2="var(--e-text-2)" barraOneLine buttons={buttons} />
    </ScreenE>
  );   // key: al cambiar de variante, las entradas vuelven a empezar
  return (
    <ScreenE {...props} background={home === 'wave' ? <WaveMesh width={1280} height={800} drop={0.58} /> : null}>
      <section className={`${styles.hero} ${base.panel} ${base.slideUp}`}>
        <h1 className={styles.title}>Track your hydration</h1>
        <p className={base.body}>Log in to save your results and get your recommendation.</p>
        <div className={styles.actions}>
          <button className={base.primary}>Log in</button>
          <button className={base.link}>Or just urinate and see your score</button>
        </div>
      </section>

      <div className={`${styles.qr} ${base.panel} ${base.keepPanel} ${base.slideUp}`} style={{ animationDelay: '0.1s' }}>
        <QrMark />
        <span className={styles.hint}>Scan to sign in</span>
      </div>

      <div className={styles.rfid}>
        <span className={styles.hint}>Tap your card below</span>
        <svg className={styles.chevron} width="24" height="14" viewBox="0 0 24 14" fill="none" aria-hidden="true">
          <path d="M2 2L12 12L22 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </ScreenE>
  );
}

function HomeBrand({ water, variant, ...props }) {
  const v = BRAND[variant];
  const logo = v.logo;
  const at = s => ({ animationDelay: `${s}s` });
  return (
    <ScreenE {...props} water={{ ...water, height: 'low' }} logo={logo} hideWordmark hideClub>
      <section className={`${styles.brand} ${v.cls ? styles[v.cls] : ''}`}>
        <div className={`${styles.wordmark} ${base.slideUp}`} style={at(0)}><LogoKamleon width={208} height={38} color="#FFFFFF" /></div>
        <h1 className={`${styles.brandTitle} ${base.slideUp}`} style={at(0.1)}>Track your hydration</h1>
        <div className={`${styles.brandActions} ${base.slideUp}`} style={at(0.18)}>
          <button className={base.primary}>Log in</button>
          <button className={base.link}>Or just urinate and see your score</button>
        </div>
      </section>

      <div className={`${styles.qr} ${v.qrLeft ? styles.qrLeft : ''} ${base.panel} ${base.keepPanel} ${base.slideUp}`} style={at(0.1)}>
        <QrMark />
        <span className={styles.hint}>Scan to sign in</span>
      </div>

      <div className={styles.rfid}>
        <span className={styles.hint}>Tap your card below</span>
        <svg className={styles.chevron} width="24" height="14" viewBox="0 0 24 14" fill="none" aria-hidden="true">
          <path d="M2 2L12 12L22 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </ScreenE>
  );
}

function QrMark() {
  const cells = [
    '1111111010111', '1000001011001', '1011101001011', '1011101110101', '1011101010001', '1000001001101',
    '1111111010101', '0000000011100', '1101011100111', '0110100101001', '1011011011101', '0100110100011', '1110101011011',
  ];
  return (
    <svg width="96" height="96" viewBox="0 0 13 13" shapeRendering="crispEdges" aria-hidden="true">
      {cells.flatMap((row, y) => [...row].map((c, x) => c === '1' && <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#FFFFFF" />))}
    </svg>
  );
}
