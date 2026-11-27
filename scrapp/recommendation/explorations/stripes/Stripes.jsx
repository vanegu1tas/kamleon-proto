import { useId } from 'react';
import styles from './Stripes.module.css';

/**
 * Fondo de franjas (Daniel, 26/11): franjas verticales de anchos distintos, como un código de barras, inclinadas hacia la
 * derecha para dar dinamismo. Va detrás de todo, en las exploraciones marcadas (13, 14, 15). Engranaje "Fondo":
 * 'all' (A) todo el fondo tono sobre tono · 'bottle' (B) solo detrás de la botella, se desvanece hacia el texto ·
 * 'thin' (C) rayas finas del color del rango que bajan una a una con el destello · 'none' sin fondo.
 */
const W = 1280, H = 800, SKEW = 12;   // grados
// reparto fijo (mismo en cada pasada)
const rnd = (i, n) => { const x = Math.sin((i + 1) * 12.9898 + n * 78.233) * 43758.5453; return x - Math.floor(x); };
function build(thin) {
  const out = [];
  // la inclinación desplaza las franjas: se empieza antes y se acaba después del borde
  let x = -200, i = 0;
  while (x < W + 200) {
    const w = 1.5 + rnd(i, 1) * 1.5;
    out.push({ x, w, o: rnd(i, 3) });
    x += w + 34 + rnd(i, 2) * 70;
    i++;
  }
  return out;
}
// A y B (26/11, como la referencia): no al azar sino en degradado. Mismo paso entre franjas y cada una más fina que la
// anterior: anchas a la izquierda, se van afinando hasta desaparecer (B, antes del texto; A, en el borde derecho)
const P = 80;   // paso: de una franja a la siguiente (26/11: menos y más anchas; antes 30, 56, 64)
function gradient(x0, x1) {
  const out = [];
  const width = x => P * Math.min(0.94, 0.94 * Math.max(0, 1 - (x - x0) / (x1 - x0)) ** 1.6);   // de casi llena a nada
  // empieza un paso antes del borde: en el loop (flow) esa es la que entra por la izquierda
  for (let x = x0 - P; x < x1; x += P) {
    const w = width(x);
    if (w >= 0.6) out.push({ x, w, wn: width(x + P) });   // wn: el ancho de la siguiente (en el loop se convierte en ella)
  }
  return out;
}
// (26/11, como la referencia) a medida que se afinan también se vuelven más transparentes: la opacidad va con el ancho,
// de BAND_O en las anchas a un cuarto de eso en las más finas
const BAND_O = 0.06, WMAX = P * 0.94;
const fadeK = w => 0.25 + 0.75 * Math.min(1, w / WMAX) ** 0.7;
const THIN = build(true);
const GRADIENT = { all: gradient(-220, W + 120), bottle: gradient(-220, 820) };

// enter (engranaje "Entrada de las franjas", 26/11): 'spring' = cada franja entra deslizándose de izquierda a derecha,
// una tras otra desde la botella, y se pasa y rebota antes de asentarse · 'slide' = igual pero sin rebote (la 9, 27/11)
// · 'fade' = fundido de todas a la vez
const STEP = 0.035;   // s entre una franja y la siguiente
// at (engranaje "Cuándo entran las franjas", 26/11): 'flash' con el destello · 'early' antes de la botella, casi a la vez
// que arranca la espiral · un número: los segundos desde que se monta (negativo = ya empezó en la pantalla del score:
// opción "Con el Dehydrated", que arranca allí y sigue aquí en el mismo punto)
const START = { flash: 1.2, early: 0.25 };
// kick (solo la 13 con "Antes de la botella", 26/11): segundos a los que el destello sacude las franjas. Cada una se
// ensancha en su sitio, más cuanto más cerca de la botella (centro en x 453), y vuelve a su ancho con un muelle; la onda
// llega antes a las cercanas
const BOTTLE_X = 453;
export default function Stripes({ mode = 'bottle', color = '#FFFFFF', enter = 'spring', at = 'flash', idle = false, kick = null, offset = 0, flow = false, glow = true }) {
  const glowId = `sg${useId().replace(/:/g, '')}`;
  const t0 = typeof at === 'number' ? at : (START[at] ?? 1.2);
  if (mode === 'none') return null;
  const thin = mode === 'thin';
  // slide + flow (la 9, 27/11): sin parón entre la entrada y el loop. El loop arranca ya al entrar y cada franja solo
  // aparece (fundido, una tras otra de izquierda a derecha) mientras se mueve
  const slideFlow = enter === 'slide' && flow && !thin;
  const list = thin ? THIN : GRADIENT[mode];
  return (
    <svg style={{ animationDelay: `${t0 + 0.05}s` }} className={`${styles.stripes} ${styles[mode]} ${!thin && enter === 'spring' ? styles.springIn : ''} ${!thin && enter === 'slide' ? (flow ? styles.slideFlow : styles.slideIn) : ''}`} viewBox={`0 0 ${W} ${H}`} width={W} height={H} aria-hidden="true">
      {/* idle: paralaje, el fondo se mueve un poco al revés que la botella que flota (mismo ciclo) */}
      <g className={idle ? styles.drift : undefined}>
      {/* offset: la composición corrida (la 13 va 56 px a la izquierda, 26/11): las franjas la acompañan */}
      <g transform={`translate(${offset} 0)`}>
      {/* glow (engranaje "Resplandor bajo las anchas", 27/11, como la referencia): debajo de las franjas, un degradado
          circular del mismo blanco que las anchas. En el borde iguala su tono, así ese lado se lee como relleno de ese
          color y las franjas nacen de él; se apaga despacio hacia la botella */}
      {glow && !thin && (
        <>
          <defs>
            <radialGradient id={glowId} gradientUnits="userSpaceOnUse" cx={-60} cy={H * 0.55} r={760} gradientTransform={`translate(-60 ${H * 0.55}) scale(1 1.15) translate(60 ${-H * 0.55})`}>
              <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.07" />
              <stop offset="0.3" stopColor="#FFFFFF" stopOpacity="0.055" />
              <stop offset="0.65" stopColor="#FFFFFF" stopOpacity="0.02" />
              <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* entra con las franjas (no antes): mismo arranque y dura lo que tarda el barrido en cubrir las anchas */}
          <rect className={styles.glowIn} style={{ animationDelay: `${t0}s` }} x={-200} y={-40} width={mode === 'all' ? 1500 : 1000} height={H + 80} fill={`url(#${glowId})`} />
        </>
      )}
      <g transform={`translate(${W / 2} ${H / 2}) skewX(${-SKEW}) translate(${-W / 2} ${-H / 2})`}>
        {list.map((s, i) => {
          const rect = (
            <rect key={i} x={s.x} y={-20} width={s.w} height={H + 40}
              className={thin ? styles.thinLine : styles.band}
              style={thin
                ? { fill: color, animationDelay: `${t0 + (i % 12) * 0.035 + rnd(i, 4) * 0.12}s` }
                : { fillOpacity: BAND_O * fadeK(s.w), ...((enter === 'spring' || enter === 'slide') && { animationDelay: `${t0 + i * STEP}s` }) }} />
          );
          // flow (engranaje "Franjas en movimiento", 26/11): loop continuo, cada franja avanza un paso a la derecha a la vez
          // que se afina hasta el ancho de la siguiente; al acabar, cada una está donde estaba la siguiente y vuelve a
          // empezar sin salto: las anchas se van convirtiendo en las finas sin parar
          const el = flow && !thin ? (
            <g key={i} className={styles.flow} style={{ '--fx': `${P}px`, '--fs': (s.wn / s.w).toFixed(4), '--fo': (fadeK(s.wn) / fadeK(s.w)).toFixed(4), animationDelay: `${slideFlow ? t0 : t0 + 1.8}s` }}>{rect}</g>
          ) : rect;
          if (kick == null) return el;
          // el empujón va en un grupo propio: la franja ya usa su transform para entrar
          // (26/11) no se apartan (dejaban un hueco): se ensanchan en su sitio y vuelven; más cuanto más cerca de la botella
          const dist = Math.abs(s.x + s.w / 2 - BOTTLE_X);   // franjas y botella se corren lo mismo con offset
          const ks = 1 + Math.max(0.25, 1.1 * Math.exp(-dist / 420));
          return (
            <g key={i} className={styles.kick} style={{ '--ks': ks.toFixed(3), animationDelay: `${kick + dist / 1800}s` }}>{el}</g>
          );
        })}
      </g>
      </g>
      </g>
    </svg>
  );
}
