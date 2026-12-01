import { useEffect, useRef, useState } from 'react';
import {
  CX, CY, R, SW, ANGLES, ZONES,
  arcPath, getMessageText, getZoneIndex, polar, roundedZonePath, scoreToAngle,
} from '../gauge';
import styles from './ScoreScreen.module.css';

// Score con los estilos nuevos (Figma "Score Exploration" 1184:2913). La geometría y los
// rangos vienen de la Exploration 5 sin tocar: lo que cambia es cómo se pinta.
//
// Diferencias con la exploración: solo la zona donde cae el score se ve encendida (las otras
// quedan atenuadas), el marcador es un punto en el arco y el número vive sobre un halo del
// color de la zona.

const ANIM_MS = 2200;

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

// variant 'original' (exploraciones 2–4; Daniel 26/11, Figma "Score Exploration" 1122:3291): el punto se pinta del
// color del rango con anillo blanco, y la línea blanca interior marca siempre el rango óptimo (no el tramo alcanzado).
// exitTo (26/11): a dónde viaja el número al salir, si la recomendación lo pone en otro sitio ({ x, y, s }: translate y
// escala desde su caja); sin él, a la esquina de siempre (CSS .screenExiting .center)
// shrinkTo (Exploración 7, 26/11): en vez de apagarse y mandar el número a la esquina, el score entero (arco, número y
// rango) se encoge y se va a un lado ({ x, y, s }: translate desde su sitio y escala desde el centro del arco); la frase
// de debajo del rango se apaga. settled: ya llegado (sin animación), para que la recomendación lo pinte igual.
export default function ScoreScreen({ score = 48, exiting = false, variant = 'dallas', exitTo, shrinkTo, settled = false, instant = false, keepZone = false, curve = false, backdrop = null, center = null, dissolve = false }) {
  // dissolve (Exploración 18, 30/11): al salir, el número no viaja: se apaga en su sitio y lo sustituyen sus puntos (NumberDots)
  // center (Look & feel, Opción N; 27/11): función (número que va subiendo, revealed: el indicador ya paró) → lo que va en
  // el centro en vez del número y
  // su halo; sin él, como siempre
  // keepZone (Exploración 9, 26/11): al salir todo se apaga en su sitio (sin encogerse) salvo el punto, que recoge ZoneTrace
  // ahí mismo: es el que dibuja la silueta de la botella
  const fadeOut = keepZone && exiting ? { opacity: 0, transition: 'opacity 0.5s ease-out' } : undefined;
  const done = settled || instant;   // instant (tecla A): el score ya quieto, sin la cuenta, pero en su sitio
  const original = variant === 'original';
  const [display, setDisplay] = useState(done ? score : 0);   // número que va subiendo
  const [angle, setAngle]     = useState(done ? scoreToAngle(score) : ANGLES[0].a1);
  const [revealed, setRevealed] = useState(done); // etiquetas de abajo y halo
  const shrunk = shrinkTo && (exiting || settled);
  const rafRef = useRef(null);
  const numRef = useRef(null);

  // curve (engranaje "Trayectoria", 26/11): el número viaja en curva suave, primero hacia el lado y luego sube (un
  // Bézier cuadrático con el control a la altura de la salida), en vez de en línea recta. Mismo destino, escala, tiempo
  // y curva de tiempo que la recta.
  useEffect(() => {
    const el = numRef.current;
    const to = exitTo ?? (original ? { x: -410, y: -203, s: 0.32 } : { x: -410, y: -241, s: 0.32 });
    // en recta solo hace falta cuando hay salto o tiempo propio (la 13): el resto lo hace la transición de CSS
    if ((!curve && !to.pop && !to.ms) || !exiting || shrinkTo || dissolve || !el) return undefined;
    // control: en curva avanza de lado antes de subir (poco pronunciada); en recta, a mitad de camino (línea recta)
    const cx = curve ? to.x * 0.7 : to.x / 2, cy = curve ? 0 : to.y / 2;
    // to.pop (la 13, 27/11): el número llega a su sitio ya más pequeño de la cuenta (85 %) y de ahí salta a su tamaño,
    // pasándose un pelo, todo dentro del mismo viaje (no llega, se queda y luego late). Hasta popAt viaja y se encoge;
    // el resto es el salto, en el sitio
    const popAt = to.pop ? 0.8 : 1;
    const backOut = q => { const c = 1.7; return 1 + (c + 1) * (q - 1) ** 3 + c * (q - 1) ** 2; };
    const frames = Array.from({ length: 25 }, (_, i) => {
      const t = i / 24, tp = Math.min(1, t / popAt), u = 1 - tp;
      const x = 2 * u * tp * cx + tp * tp * to.x, y = 2 * u * tp * cy + tp * tp * to.y;
      const small = to.pop ? to.s * 0.85 : to.s;
      const sc = t <= popAt ? 1 + (small - 1) * tp : to.s * (0.85 + 0.15 * backOut((t - popAt) / (1 - popAt)));
      return { transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${sc.toFixed(3)})` };
    });
    const a = el.animate(frames, { duration: to.ms ?? 750,   // to.ms: la 13 viaja más rápido (550, 27/11)
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' });
    return () => a.cancel();
  }, [curve, exiting, exitTo, shrinkTo, original, dissolve]);

  // Cada vez que cambia el score objetivo, la aguja arranca de cero otra vez: es la misma
  // lectura que haría la unidad al terminar la muestra.
  useEffect(() => {
    if (done) return undefined;
    cancelAnimationFrame(rafRef.current);
    setRevealed(false);
    setDisplay(0);
    setAngle(ANGLES[0].a1);

    const from = ANGLES[0].a1;
    const to   = scoreToAngle(score);
    const t0   = performance.now();

    function frame(now) {
      const p = Math.min(1, (now - t0) / ANIM_MS);
      const e = easeOutCubic(p);
      setAngle(from + (to - from) * e);
      setDisplay(Math.round(score * e));
      if (p < 1) rafRef.current = requestAnimationFrame(frame);
      else setRevealed(true);
    }
    rafRef.current = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafRef.current);
  }, [score]);

  const zoneIdx = getZoneIndex(display || score);
  const zone    = ZONES[zoneIdx];
  const [mx, my] = polar(CX, CY, R, angle);
  const optimal = ANGLES[2];

  return (
    <div className={`${styles.screen} ${exiting ? styles.screenExiting : ''}`} style={backdrop ? { isolation: 'isolate' } : undefined}>
      {/* backdrop: un fondo que va detrás de todo el score (las franjas de la 13–15 con "Con el Dehydrated", 26/11) */}
      {backdrop && <div style={{ position: 'absolute', inset: 0, zIndex: -1 }}>{backdrop}</div>}
      {/* Arco, número y textos viven en el mismo contenedor: al salir se encogen y se apagan
          como una sola pieza, no cada uno por su lado. */}
      {/* original: todo 18 px más arriba, como en el Figma 1122:3291 (Daniel, 26/11) */}
      <div className={original ? styles.lift : undefined} style={shrinkTo ? {
        transformOrigin: '640px 441px',
        transition: settled ? 'none' : 'transform 0.75s cubic-bezier(0.22, 1, 0.36, 1)',
        ...(shrunk && { transform: `translate(${shrinkTo.x}px, ${shrinkTo.y - (original ? 18 : 0)}px) scale(${shrinkTo.s})` }),
      } : undefined}>
      <div className={styles.stage} style={shrinkTo || keepZone ? { opacity: 1, transform: 'none' } : undefined}>
      <svg className={styles.gauge} width="1280" height="800" viewBox="0 0 1280 800">
        <defs>
          <linearGradient id="rcZone1" x1="390" y1="555" x2="390" y2="266" gradientUnits="userSpaceOnUse">
            <stop offset="0%"   stopColor="#E04F4A" />
            <stop offset="100%" stopColor="#FAC63E" />
          </linearGradient>
          <linearGradient id="rcZone2" x1="662" y1="117" x2="412" y2="239" gradientUnits="userSpaceOnUse">
            <stop offset="0%"   stopColor="#96D68F" />
            <stop offset="45%"  stopColor="#FFF170" />
            <stop offset="100%" stopColor="#FAC63E" />
          </linearGradient>
          <linearGradient id="rcZone3" x1="912" y1="382" x2="682" y2="119" gradientUnits="userSpaceOnUse">
            <stop offset="0%"   stopColor="#96D68F" />
            <stop offset="11%"  stopColor="#2FD5CB" />
            <stop offset="75%"  stopColor="#2FD5CB" />
            <stop offset="100%" stopColor="#96D68F" />
          </linearGradient>
          <linearGradient id="rcZone4" x1="912" y1="401" x2="876" y2="524" gradientUnits="userSpaceOnUse">
            <stop offset="0%"   stopColor="#96D68F" />
            <stop offset="23%"  stopColor="#FAC63E" />
            <stop offset="100%" stopColor="#E04F4A" />
          </linearGradient>

          {/* Halo detrás del número, del color de la zona donde cayó el score */}
          {ZONES.map(z => (
            <radialGradient key={z.key} id={`rcGlow-${z.key}`} cx={CX} cy={CY} r="250" gradientUnits="userSpaceOnUse">
              <stop offset="0%"   stopColor={z.color} stopOpacity="0.55" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>
          ))}

          <path id="rcOptimalPath" d={arcPath(CX, CY, R + SW / 2 + 28, optimal.a1, optimal.a2)} fill="none" />
        </defs>

        {ZONES.map(z => (
          <circle
            key={`glow-${z.key}`}
            cx={CX} cy={CY} r={250}
            fill={`url(#rcGlow-${z.key})`}
            className={styles.glow}
            style={{ opacity: !center && revealed && zone.key === z.key && !(keepZone && exiting) ? 1 : 0 }}
          />
        ))}

        {/* Tramos: el de la zona alcanzada se queda encendido, el resto se apaga */}
        {ZONES.map((z, i) => {
          const active = zoneIdx === i;
          return (
            <g key={z.key} style={keepZone && exiting
              // todo el arco se apaga (el tramo del rango también); el punto lo recoge ZoneTrace
              ? { opacity: 0, transition: 'opacity 0.5s ease-out' }
              : { opacity: active ? 1 : 0.32, transition: 'opacity 0.6s ease-out' }}>
              <path
                d={roundedZonePath(CX, CY, R, SW, ANGLES[i].a1, ANGLES[i].a2, 8)}
                fill={`url(#rcZone${i + 1})`}
                style={{ filter: active ? `drop-shadow(0 0 18px ${z.color}66)` : 'none' }}
              />
              {/* Línea interior blanca: marca cuál es el tramo en el que estás */}
              {(original ? i === 2 : active) && (
                <path
                  d={roundedZonePath(CX, CY, R, 12, ANGLES[i].a1 + 3, ANGLES[i].a2 - 3, 4)}
                  fill="#ffffff"
                  opacity={original ? 0.55 : 0.92}
                />
              )}
            </g>
          );
        })}

        {/* "OPTIMAL RANGE" sigue la curva del tramo bueno */}
        <text className={styles.optimalLabel} style={fadeOut}>
          <textPath href="#rcOptimalPath" startOffset="50%" textAnchor="middle">
            OPTIMAL RANGE
          </textPath>
        </text>

        {/* Marcador sobre el arco, en la posición exacta del score */}
        {/* keepZone: el punto lo recoge ZoneTrace en el mismo sitio, al instante */}
        <g style={keepZone && exiting ? { opacity: 0, transition: 'none' } : undefined}>
        {original ? (
          <circle cx={mx} cy={my} r={18} fill={zone.color} stroke="#ffffff" strokeWidth="6" />
        ) : (
          <>
            <circle cx={mx} cy={my} r={13} fill="#ffffff" />
            <circle cx={mx} cy={my} r={20} fill="none" stroke={zone.color} strokeWidth="5" opacity="0.9" />
          </>
        )}
        </g>
      </svg>

      <div className={`${styles.result} ${revealed ? styles.resultVisible : ''}`} style={fadeOut}>
        <p className={styles.status} style={{ color: zone.color }}>{zone.label}</p>
        <p className={styles.message} style={shrinkTo ? { opacity: shrunk ? 0 : 1, transition: 'opacity 0.3s ease-out' } : undefined}>{getMessageText(score)}</p>
      </div>
      </div>

      {/* El número no se apaga con el resto: viaja hasta la esquina donde vive en la
          recomendación, para que se lea como el mismo dato y no como otro nuevo. */}
      {center ? center(display, revealed) : (
      <div ref={numRef} data-score-num="" className={`${styles.center} ${original ? styles.baseline : ''}`} style={dissolve && exiting ? { transform: 'none', opacity: 0, transition: 'opacity 0.2s ease-out 0.05s' } : curve && exiting && !shrinkTo ? { color: zone.color, transition: 'color 0.75s ease-out' } : shrinkTo ? { transform: 'none' } : exiting ? { color: zone.color, ...(exitTo && { transform: `translate(${exitTo.x}px, ${exitTo.y}px) scale(${exitTo.s})` }) } : undefined}>
        <span className={styles.number}>{display}</span>
        <span className={styles.percent}>%</span>
      </div>
      )}
      </div>
    </div>
  );
}
