import { useCallback, useEffect, useRef, useState } from 'react';
import { BOTTLE_ML, getZoneIndex, mlToOz, ZONES } from '../../gauge';
import botellaFondo from '../../assets/explo5/botella-fondo.png';
import drops from '../../assets/explo5/drops.png';
import botella from '../../assets/explo5/botella.png';
import botellaGlow from '../../assets/explo5/botella-glow.svg';
import flecha from '../../assets/explo5/flecha-der.svg';
import placa from '../../assets/explo5/placa.svg';
import placaOz from '../../assets/explo5/placa-oz.svg';
import rayo1 from '../../assets/explo5/rayo-1.svg';
import rayo2 from '../../assets/explo5/rayo-2.svg';
import Spiral from '../morph/Spiral';
import { OUTLINE_LEFT, OUTLINE_RIGHT } from '../outline/bottleOutline';
import Stripes from '../stripes/Stripes';
import { floatClass, GlowBreath, parallaxClass, Sheen } from '../idle/BottleIdle';
import styles from './RecoTimeline.module.css';

/**
 * Exploración 14 · Línea de tiempo (Daniel, 26/11; wireframe 13A): la 12 tal cual, pero el "cuándo" deja de ser una
 * frase ("in the next 30 min") y pasa a ser una barra de ahora a 30 min que se dibuja después de la cantidad. Y la botella
 * grande va en cuartos: la foto partida en 4 con las marcas 1/4…4/4 a la izquierda; el gris sube hasta la marca y esa
 * marca se enciende con una flecha (sin la placa "HALF BOTTLE").
 */
const pts = d => d.slice(1).split(' L').map(p => p.trim());
const SILHOUETTE = `M${[...pts(OUTLINE_RIGHT), ...pts(OUTLINE_LEFT).reverse()].join(' L')} Z`;
const CUT_AT = 1.7, CUT_STEP = 0.18;   // las separaciones y sus marcas: la primera a 1.7 s y cada una 0.18 después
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

export default function RecoTimeline({ idle = 'floatSheen', bg = 'bottle', bgIn = 'spring', bgAt = 'flash', bgFlow = 'still', bgGlow = 'yes', mode = 'ghost', pop = 'one', plateOz = false, score = 48, playerName = 'Carlos', product = 'Gatorlyte' }) {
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
  const [on, setOn] = useState(false);
  useEffect(() => { const t = setTimeout(() => setOn(true), 2450); return () => clearTimeout(t); }, []);
  return (
    <div className={styles.screen}>
      {/* fondo de franjas inclinadas (engranaje "Fondo", 26/11) */}
      <Stripes mode={bg} color={color} enter={bgIn} at={bgAt} idle={idle === 'parallax'} flow={bgFlow === 'loop'} glow={bgGlow === 'yes'} />
      {/* la botella y todo lo suyo (fondo, placa, rayo), corrido a la izquierda: botella centrada en x 400 como en la 2 */}
      {/* idle (engranaje "Botella en reposo", 26/11): flotar + brillo, paralaje o el halo que respira */}
      <div className={`${styles.left} ${idle === 'floatSheen' ? floatClass : idle === 'parallax' ? parallaxClass : ''}`}>
      {/* fondo: la botella gigante girada, las gotas y el rayo */}
      <div className={styles.bigBottleBox}>
        <div className={styles.bigBottle}><img src={botellaFondo} alt="" /></div>
      </div>
      <img className={styles.drops} src={drops} alt="" />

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
        <div className={styles.bottleLit} style={{ clipPath: `inset(0 0 ${BOTTLE_H - (on ? (fill ? cut : 0) : LIQ_BOTTOM)}px 0)` }}>
          <img src={botella} alt="" />
        </div>
        {/* la botella en cuartos: tres separaciones finas sobre la foto */}
        <svg className={styles.cuts} viewBox="0 0 264 659" width="264" height="659" aria-hidden="true">
          <defs><clipPath id="t14sil"><path d={SILHOUETTE} /></clipPath></defs>
          <g clipPath="url(#t14sil)">
            {/* entran una a una, de arriba abajo (Daniel, 26/11); después sube el gris */}
            {[1, 2, 3].map(k => <rect key={k} x="0" y={LIQ_TOP + ((LIQ_BOTTOM - LIQ_TOP) * k) / 4 - 2} width="264" height="4" style={{ animationDelay: `${CUT_AT + (k - 1) * CUT_STEP}s` }} />)}
          </g>
        </svg>
      </div>
      {/* las marcas a la izquierda, en cada corte (cuánto se ha tomado al llegar ahí, desde arriba) */}
      {amount && [1, 2, 3, 4].map(k => {
        const active = k === fill * 4;
        return (
          <div key={k} className={`${styles.tick} ${active ? styles.tickOn : ''}`} style={{ top: BOTTLE_TOP + LIQ_TOP + ((LIQ_BOTTOM - LIQ_TOP) * k) / 4, animationDelay: `${CUT_AT + (k - 1) * CUT_STEP}s` }}>
            <span className={styles.tickLabel}>{k}/4</span>
            <span className={styles.tickArrow} />
          </div>
        );
      })}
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


      <img className={`${styles.bolt} ${styles.bolt2}`} src={rayo2} alt="" />
      <img className={`${styles.bolt} ${styles.bolt1}`} src={rayo1} alt="" />
      </div>

      {/* score encabezando el bloque de texto (opción C, 26/11): el número llega viajando hasta aquí (exitTo en RecommendationApp) */}
      <div className={styles.scoreBox} style={{ color }}>
        <span className={styles.scoreNumber}>{score}</span>
        <span className={styles.scorePercent}>%</span>
      </div>
      <span className={styles.scoreLabel} style={{ color }}>{zone.label}</span>
      <span className={styles.divider} />

      {/* qué, cuánto, cuándo y por qué (el bloque de la 2) */}
      <div className={styles.text}>
        {amount ? (
          <>
            <p className={styles.kicker}>{playerName}, drink</p>
            <h1 className={styles.product}>{product}</h1>
            <p className={styles.amount}>{mlToOz(ml)} oz <span>· {Math.round(ml)} mL</span></p>
            <p className={styles.amountHint}>{amount.hint}</p>
            {/* cuándo: la ventana de ahora a 30 min */}
            <div className={styles.timeline} aria-label="Drink within the next 30 minutes">
              <div className={styles.tlBar}><span className={styles.tlFill} /><span className={styles.tlNow} /><span className={styles.tlEnd} /></div>
              <div className={styles.tlLabels}><span>Now</span><span>30 min</span></div>
            </div>
            <p className={styles.why}>Rehydrates faster with extra electrolytes.</p>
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
