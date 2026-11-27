import { useCallback, useEffect, useRef, useState } from 'react';
import { BOTTLE_ML, getZoneIndex, mlToOz, ZONES } from '../../gauge';
import botella from '../../assets/explo5/botella.png';
import botellaGlow from '../../assets/explo5/botella-glow.svg';
import Spiral from '../morph/Spiral';
import BottleQuarters, { FILL_S, useFillProgress } from './BottleQuarters';
import Stripes from '../stripes/Stripes';
import { floatClass, GlowBreath, parallaxClass, Sheen } from '../idle/BottleIdle';
import styles from './RecoQuarters.module.css';

/**
 * Exploración 13 · Cuartos (Daniel, 26/11): la 12 tal cual, pero debajo de "Gatorlyte" la cantidad va con una
 * representación de la botella en cuartos (4/4) en la que se resaltan los que hay que tomar, junto a los oz y "2/4 of a
 * bottle". (26/11) Sin la placa "HALF BOTTLE" ni el porqué; los cuartos se llenan como líquido, desde abajo o desde
 * arriba (engranaje "Cuartos").
 */
// chispas del estallido: fijas (mismo reparto en cada pasada), desde el contorno de la botella hacia fuera
const BURST = Array.from({ length: 44 }, (_, i) => {
  const r = n => { const x = Math.sin((i + 1) * 9301 + n * 49297) * 233280; return x - Math.floor(x); };
  const ang = (i / 44) * Math.PI * 2 + r(1) * 0.3;
  const x0 = 132 + Math.cos(ang) * 120, y0 = 360 + Math.sin(ang) * 300;   // del borde (elipse de la botella)
  const dist = 50 + r(2) * 130;
  return { x0, y0, dx: Math.cos(ang) * dist, dy: Math.sin(ang) * dist + 30 * r(3), size: 2 + r(4) * 3.5, delay: r(5) * 0.08, white: r(6) < 0.55 };
});
// el amarillo del frame (hydration-ranges/dehydrated) es #FFD952; el resto de rangos, el color del gauge
const RANGE_COLOR = { dehydrated: '#FFD952' };
// la botella en su caja (264×659): medida en la foto de este frame, la tapa acaba en 66 y la botella en 646; el líquido
// va de 68 a 646 (los topes de la Exploración 2, 150–636, son de otra foto y dejaban la mitad demasiado abajo)
const BOTTLE_TOP = 89, LIQ_TOP = 68, LIQ_BOTTOM = 646, BOTTLE_H = 659;
const LINE_Y = 159.5;   // la línea de la placa en el frame (botella entera)
// cuánto, al cuarto más cercano: la placa, la frase
const AMOUNT = {
  1: { plate: 'Full bottle', hint: 'A full bottle' },
  0.75: { plate: '¾ bottle', hint: '¾ of a bottle' },
  0.5: { plate: 'Half bottle', hint: '½ of a bottle' },
  0.25: { plate: '¼ bottle', hint: '¼ of a bottle' },
};

const HIDDEN = { WebkitMaskImage: 'linear-gradient(transparent, transparent)', maskImage: 'linear-gradient(transparent, transparent)' };

// cuándo empiezan a llenarse los cuartos (s desde que monta la pantalla)
const DOSE_AT = 1.85;
export default function RecoQuarters({ labelIn = 'push', qInset = 'gapTint', idle = 'floatSheen', bg = 'bottle', bgIn = 'spring', bgAt = 'flash', bgFlow = 'still', bgGlow = 'yes', quartersFrom = 'bottom', when = 'below', mode = 'ghost', pop = 'one', plateOz = false, score = 48, playerName = 'Carlos', product = 'Gatorlyte' }) {
  const zone = ZONES[getZoneIndex(score)];
  const color = RANGE_COLOR[zone.key] ?? zone.color;
  const ml = Math.min(BOTTLE_ML, zone.drinkMl ?? 0);
  const fill = Math.round((ml / BOTTLE_ML) * 4) / 4;   // 0, ¼, ½, ¾, 1
  const amount = AMOUNT[fill];
  // dónde corta: px desde arriba de la foto; la placa baja hasta ahí (con la botella entera se queda donde el frame)
  const cut = LIQ_TOP + (LIQ_BOTTOM - LIQ_TOP) * fill;
  const partial = fill > 0 && fill < 1;
  const drop = partial ? BOTTLE_TOP + cut - LINE_Y : 0;
  // la placa sale de abajo de la botella y sube con el gris hasta la marca (Daniel, 26/11)
  const fromBottom = partial ? BOTTLE_TOP + LIQ_BOTTOM - LINE_Y : 0;
  // la botella entra a color y el gris sube desde abajo hasta la marca, con la placa encima (como la Exploración 2)
  // la botella se desvela de abajo arriba siguiendo a la espiral
  const bottleRef = useRef(null);
  // máscara con degradado en vez de un corte recto; va un poco por detrás del rayo (lo descubre a su paso, no antes)
  const onHead = useCallback(y => {
    const el = bottleRef.current; if (!el) return;
    const m = y <= 0 ? 'none' : `linear-gradient(to bottom, transparent ${(y + 10).toFixed(1)}px, #000 ${(y + 55).toFixed(1)}px)`;
    el.style.webkitMaskImage = m; el.style.maskImage = m;
  }, []);
  // los oz y los mL cuentan desde 0 mientras se llenan los cuartos (Daniel, 26/11): mismo arranque y misma duración
  const doseT = useFillProgress(DOSE_AT, fill * 4 * FILL_S);
  const [on, setOn] = useState(false);
  useEffect(() => { const t = setTimeout(() => setOn(true), 2150); return () => clearTimeout(t); }, []);
  return (
    <div className={styles.screen}>
      {/* fondo de franjas inclinadas (engranaje "Fondo", 26/11) */}
      <Stripes mode={bg} color={color} enter={bgIn} at={bgAt} idle={idle === 'parallax'} flow={bgFlow === 'loop'} glow={bgGlow === 'yes'}
        kick={bgAt === 'early' ? 1.2 : null} offset={-56} />   {/* con "Antes de la botella", el destello (1.2 s) las empuja (26/11) */}
      {/* la botella y todo lo suyo (fondo, placa, rayo), corrido a la izquierda: botella centrada en x 400 como en la 2 */}
      {/* idle (engranaje "Botella en reposo", 26/11): flotar + brillo, paralaje o el halo que respira */}
      <div className={`${styles.left} ${idle === 'floatSheen' ? floatClass : idle === 'parallax' ? parallaxClass : ''}`}>
      {/* fondo: la botella gigante girada, las gotas y el rayo */}
      {/* sin la botella gigante de fondo, las gotas ni el rayo naranja (Daniel, 26/11: distraían) */}

      {/* botella con su brillo */}
      <img className={styles.glow} src={botellaGlow} alt="" />
      {idle === 'glow' && <GlowBreath />}
      {/* espiral al desvelarse: la parte de atrás va debajo de la botella */}
      <Spiral layer="back" color={color} delay={350} duration={1300} css={styles} />
      {/* mientras sube la espiral se descubre la botella en blanco translúcido (su forma, no cuál es); el destello
          desvela la botella de verdad (Daniel, 26/11) */}
      {/* mode (engranaje "Desvelado"): 'ghost' = blanco con volumen, la foto con el destello; 'image' = la foto tal cual
          se descubre con la espiral (la primera versión) */}
      {mode === 'ghost' && (
        <div ref={bottleRef} className={styles.ghost} style={HIDDEN}>
          <div className={styles.ghostBody}><img src={botella} alt="" /></div>
        </div>
      )}
      <div ref={mode === 'image' ? bottleRef : undefined} className={`${styles.bottle} ${mode === 'image' ? styles.bottleImage : ''} ${pop === 'spring' ? styles.popSpring : ''}`} style={mode === 'image' ? HIDDEN : undefined}>
        <img className={styles.bottleDim} src={botella} alt="" />
        {/* el recorte va en una capa del tamaño de la caja (la imagen es más grande y está desplazada) */}
        {/* sin el gris (Daniel, 26/11): la botella entera a color; la cantidad la cuenta la botella en cuartos */}
        <div className={styles.bottleLit}>
          <img src={botella} alt="" />
        </div>
      </div>
      {idle === 'floatSheen' && <Sheen />}
      {/* y la de delante, encima */}
      <Spiral layer="front" color={color} delay={350} duration={1300} css={styles} sparkEvery={20} onHead={onHead} />
      {/* al llegar arriba: destello fuerte y estallido de chispas que desvelan la botella */}
      <div className={styles.flash} style={{ '--c': color }} />
      <svg className={styles.burst} viewBox="0 0 264 659" width="264" height="659" aria-hidden="true">
        {BURST.map((p, i) => (
          <circle key={i} cx={p.x0} cy={p.y0} r={p.size} fill={p.white ? '#FFFFFF' : color} className={styles.burstSpark}
            style={{ '--dx': `${p.dx}px`, '--dy': `${p.dy}px`, animationDelay: `${1.25 + p.delay}s` }} />
        ))}
      </svg>

      {/* sin la línea que sube (Daniel, 26/11): la cantidad la cuenta la botella en cuartos de la derecha */}

      </div>

      {/* score encabezando el bloque de texto (opción C, 26/11): el número llega viajando hasta aquí (exitTo en RecommendationApp) */}
      {/* labelIn (engranaje "Entrada del Dehydrated", 27/11): 'push' = el número llega pequeño y salta a su tamaño (en el
          viaje, exitTo.pop) y al asentarse sube la etiqueta y se dibuja la línea, ya en la pantalla del score · 'fade' = antes */}
      <div className={styles.scoreBox} style={{ color }}>
        <span className={styles.scoreNumber}>{score}</span>
        <span className={styles.scorePercent}>%</span>
      </div>
      {/* 'push': la etiqueta y la línea ya salieron en la pantalla del score (QuartersHeaderLabel); aquí están quietas */}
      <span className={`${styles.scoreLabel} ${labelIn === 'push' ? styles.headerStatic : ''}`} style={{ color }}>{zone.label}</span>
      <span className={`${styles.divider} ${labelIn === 'push' ? styles.headerStatic : ''}`} />

      {/* qué, cuánto, cuándo y por qué (el bloque de la 2) */}
      <div className={styles.text}>
        {amount ? (
          <>
            <p className={styles.kicker}>{playerName}, drink</p>
            <h1 className={styles.product}>{product}</h1>
            {/* cuánto: la botella en cuartos y, al lado, los oz y la fracción */}
            <div className={styles.dose}>
              <BottleQuarters quarters={fill * 4} height={184} delay={DOSE_AT} from={quartersFrom} inset={qInset !== 'flush'} sep={qInset === 'gapTint' ? 'tint' : 'bg'} />
              <div className={styles.doseText}>
                <p className={styles.amount}><span className={styles.num}>{Math.round(mlToOz(ml) * doseT)}</span> oz <span>· <span className={styles.num}>{Math.round(ml * doseT)}</span> mL</span></p>
                <p className={styles.amountHint}>{fill * 4}/4 of a bottle</p>
              </div>
            </div>
            {/* engranaje: más abajo, separado de la dosis, o sin él (Daniel, 26/11) */}
            {when !== 'none' && <p className={`${styles.when} ${styles.whenBelow}`}>in the next 30 min</p>}
            {/* sin el porqué (Daniel, 26/11: demasiada información) */}
          </>
        ) : (
          <>
            <p className={styles.kicker}>{playerName},</p>
            <h1 className={styles.product}>No drink needed</h1>
            <p className={styles.why}>You&apos;re above the optimal range. Skip it for now.</p>
          </>
        )}
      </div>
    </div>
  );
}

/**
 * La etiqueta del rango y la línea de la 13, solas, para la pantalla del score (27/11): salen al asentarse el número
 * (delay, en s desde que empieza a viajar) en vez de esperar a que entre la recomendación. Mismo sitio y estilo.
 */
export function QuartersHeaderLabel({ score = 48, delay = 0.33 }) {
  const zone = ZONES[getZoneIndex(score)];
  const color = RANGE_COLOR[zone.key] ?? zone.color;
  return (
    <div className={styles.headerOnly}>
      <span className={`${styles.scoreLabel} ${styles.labelPush}`} style={{ color, animationDelay: `${delay}s` }}>{zone.label}</span>
      <span className={`${styles.divider} ${styles.dividerPush}`} style={{ animationDelay: `${delay}s` }} />
    </div>
  );
}
