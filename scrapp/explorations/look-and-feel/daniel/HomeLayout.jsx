import LogoKamleon from '../../../../design-system/icons/LogoKamleon';
import styles from './HomeLayout.module.css';

/**
 * Homes nuevas (Daniel, 25/11: "la Home respeta demasiado la actual"). KAMLEON® grande y las tres formas de guardar la
 * muestra: buscarse en la lista (el "Log in"; copy: Find your name), el QR de la app y el brazalete RFID, que siempre
 * va abajo en el centro porque el lector está ahí. Entrar sin guardar se mantiene. Wireframes elegidos (ASCII 25/11):
 *   'marca'  (1) marca arriba al centro · nombre a la izquierda, QR a la derecha · banda abajo
 *   'split'  (2) marca y titular a la izquierda · nombre y QR en columna a la derecha · banda abajo
 *   'guardar' (4B) marca arriba · titular "Save your hydration." · nombre y QR grandes · orinar sin cuenta abajo · banda
 *   'barra'  (4) "Just pee." arriba · abajo una barra para guardar: nombre · banda (sobre el lector) · QR
 * La misma distribución para A, C y E: cada dirección pasa sus piezas (base = su .module.css con card, primary, link,
 * enter) y sus colores (text, text2) como variables CSS; el marco (ScreenA/C/E) va fuera, sin el KAMLEON® pequeño.
 */
// verb (C, Daniel 25/11): 'urinate' en vez de 'pee' en el titular de la barra (más científico)
// splitLogo (Home 2 de la C, 25/11): 'corner' = KAMLEON® pequeño en la cabecera · 'title' = grande encima del
// titular · 'swap' = grande arriba a la izquierda y el escudo a la derecha (lo hace ScreenC con swapHeader)
// buttons (Daniel, 25/11): 'surface' = superficie de la dirección · 'white' = Find your name en blanco (como el botón
// blanco del moodboard) y el QR en oscuro sobre blanco (un QR claro sobre oscuro no lo leen todos los lectores)
export default function HomeLayout({ layout, base, text, text2, barraOneLine = false, buttons = 'surface', verb = 'pee', splitLogo = 'corner' }) {
  const vars = { '--hl-text': text, '--hl-text-2': text2 };
  const at = s => ({ animationDelay: `${s}s` });
  const logo = w => <LogoKamleon width={w} height={(w * 24) / 130} color="var(--hl-text)" />;
  const guest = cls => <button className={`${base.link} ${styles.guest} ${cls ?? ''}`}>Or just urinate and see your score</button>;
  const name = cls => (
    <button className={`${base.card} ${styles.tile} ${styles.name} ${cls ?? ''}`}>
      <PersonIcon />
      <span className={styles.tileLabel}>Find your name</span>
      {/* sin chevron (Daniel, 25/11) */}
    </button>
  );
  const qr = (cls, size = 112) => (
    <div className={`${base.card} ${styles.tile} ${styles.qrTile} ${cls ?? ''}`}>
      <QrMark size={size} />
      <span className={styles.tileLabel}>Scan with<br />the app</span>
    </div>
  );
  const band = (
    <div className={`${styles.band} ${layout === 'split' ? styles.bandSoft : ''}`}>
      <span className={styles.rings} aria-hidden="true"><i /><i /><b /></span>
      <span className={styles.bandLabel}>Tap your band here</span>
      <svg className={styles.down} width="24" height="14" viewBox="0 0 24 14" fill="none" aria-hidden="true"><path d="M2 2L12 12L22 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </div>
  );

  if (layout === 'split') return (
    <div className={`${styles.root} ${styles.split}`} style={vars}>
      {/* 25/11: sin el logo grande; KAMLEON® arriba a la derecha como en la actual (la cabecera de la pantalla) */}
      <div className={`${styles.splitLeft} ${base.enter}`}>
        {splitLogo === 'title' && <div className={styles.splitLogo}>{logo(260)}</div>}
        <h1 className={styles.splitTitle}>Track your<br />hydration.</h1>
        {guest()}
      </div>
      <div className={styles.splitRight}>
        <div className={base.enter} style={at(0.08)}>{name()}</div>
        <div className={base.enter} style={at(0.16)}>{qr()}</div>
      </div>
      {band}
    </div>
  );

  if (layout === 'barra') return (
    <div className={`${styles.root} ${styles.barra}`} style={vars}>
      <div className={`${styles.barraTop} ${base.enter}`}>
        {/* barraOneLine (E, Daniel 25/11): la frase en una sola línea y KAMLEON® más grande */}
        {logo(barraOneLine ? 420 : 260)}
        {barraOneLine
          ? <h1 className={`${styles.barraTitle} ${styles.barraOne}`}>Just {verb}. <span>We&apos;ll show your score.</span></h1>
          : <h1 className={styles.barraTitle}>Just pee.<br /><span>We&apos;ll show your score.</span></h1>}
      </div>
      <div className={`${styles.barraRule} ${base.enter}`} style={at(0.08)}><span>Save it to your profile</span></div>
      <div className={`${styles.barraName} ${base.enter}`} style={at(0.12)}>{name()}</div>
      <div className={`${styles.barraQr} ${base.enter}`} style={at(0.16)}>{qr(null, 64)}</div>
      {band}
    </div>
  );

  // 'guardar' (4B, Daniel 25/11): marca arriba, el titular es la acción de guardar, nombre y QR grandes;
  // orinar sin cuenta pasa a ser la alternativa, encima de la banda
  if (layout === 'guardar') return (
    <div className={`${styles.root} ${styles.guardar} ${buttons === 'white' ? styles.white : ''}`} style={vars}>
      <div className={`${styles.guardarTop} ${base.enter}`}>
        {logo(360)}
        <h1 className={styles.guardarTitle}>Save your hydration.</h1>
      </div>
      <div className={`${styles.guardarName} ${base.enter}`} style={at(0.08)}>{name(styles.big)}</div>
      <div className={`${styles.guardarQr} ${base.enter}`} style={at(0.12)}>{qr(styles.big, 80)}</div>
      <div className={`${styles.guardarGuest} ${base.enter}`} style={at(0.16)}>
        <button className={`${base.link} ${styles.guest}`}>Or just pee, we&apos;ll show your score.</button>
      </div>
      {band}
    </div>
  );

  // 'marca'
  return (
    <div className={`${styles.root} ${styles.marca}`} style={vars}>
      <div className={`${styles.marcaTop} ${base.enter}`}>
        {logo(420)}
        <p className={styles.marcaSub}>Track your hydration</p>
      </div>
      <div className={`${styles.marcaName} ${base.enter}`} style={at(0.08)}>{name()}</div>
      <div className={`${styles.marcaQr} ${base.enter}`} style={at(0.12)}>{qr()}</div>
      <div className={`${styles.marcaGuest} ${base.enter}`} style={at(0.16)}>{guest()}</div>
      {band}
    </div>
  );
}

function PersonIcon() {
  return (
    <svg className={styles.icon} width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <circle cx="14" cy="10" r="5" stroke="currentColor" strokeWidth="2" />
      <path d="M5 24c1.4-4.6 5-7 9-7s7.6 2.4 9 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

// QR de muestra (no escaneable), como en las Homes actuales
function QrMark({ size }) {
  const cells = [
    '1111111010111', '1000001011001', '1011101001011', '1011101110101', '1011101010001', '1000001001101',
    '1111111010101', '0000000011100', '1101011100111', '0110100101001', '1011011011101', '0100110100011', '1110101011011',
  ];
  return (
    <svg width={size} height={size} viewBox="0 0 13 13" shapeRendering="crispEdges" aria-hidden="true">
      {cells.flatMap((row, y) => [...row].map((c, x) => c === '1' && <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="currentColor" />))}
    </svg>
  );
}
