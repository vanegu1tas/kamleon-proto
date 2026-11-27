import { useCallback, useEffect, useRef, useState } from 'react';
import { BOTTLE_ML, getZoneIndex, mlToOz, ZONES } from '../../gauge';
import botella from '../../assets/explo5/botella.png';
import botellaGlow from '../../assets/explo5/botella-glow.svg';
import Spiral from '../morph/Spiral';
import Stripes from '../stripes/Stripes';
import { floatClass, GlowBreath, parallaxClass, Sheen } from '../idle/BottleIdle';
import styles from './RecoLevel.module.css';

/**
 * Exploración 15 · Nivel de agua (Daniel, 26/11; wireframe 15C): la 13 sin la botella en cuartos. La cantidad va en la
 * botella protagonista: tras el destello, una capa translúcida del color del rango sube desde el fondo como agua hasta
 * lo que hay que tomar, y los oz cuentan de 0 a 10 a la altura de la superficie, a la derecha de la botella.
 * (26/11) Engranaje "Agua", para que valga con cualquier botella (también una de agua): 'white' (A) agua blanca suave,
 * 'line' (B) solo la superficie, 'dim' (C) lo que sobra se apaga en gris, 'color' el color del rango (la primera).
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
const TANK_BOTTOM = 649;
// la onda del tanque: la de la 15 (66 px de cresta a valle) repetida a lo ancho; se desplaza 396 px (3 ondas) en bucle
const TANK_WAVE_W = 449 + 396;
const TANK_WAVE = `M0 8 Q33 0 66 8${Array.from({ length: Math.ceil(TANK_WAVE_W / 66) }, (_, k) => ` T${132 + k * 66} 8`).join('')}`;   // 16: la base del tanque en la caja de la botella (738 en el frame de Figma, botella en 89)
const LINE_Y = 159.5;   // la línea de la placa en el frame (botella entera)
// cuánto, al cuarto más cercano: la placa, la frase
const AMOUNT = {
  1: { plate: 'Full bottle', hint: 'A full bottle' },
  0.75: { plate: '¾ bottle', hint: '¾ of a bottle' },
  0.5: { plate: 'Half bottle', hint: '½ of a bottle' },
  0.25: { plate: '¼ bottle', hint: '¼ of a bottle' },
};

const HIDDEN = { WebkitMaskImage: 'linear-gradient(transparent, transparent)', maskImage: 'linear-gradient(transparent, transparent)' };

// cuándo empieza a subir el agua (s desde que monta la pantalla; el pulso del destello acaba en 1.87) y cuánto tarda
const DOSE_AT = 1.9, RISE_S = 1.3;
// la foto dentro de la caja de la botella (como .bottle img): sirve de máscara para que el agua tenga su forma
const MASK = { size: '938.8px 940.4px', pos: '-328.2px -152.8px' };
// 0 → 1 entre delay y delay + duration (s), con la misma curva suave que el llenado
function useFillProgress(delay, duration) {
  const [t, setT] = useState(0);
  useEffect(() => {
    let raf;
    const start = performance.now() + delay * 1000;
    const tick = now => {
      const k = duration > 0 ? Math.min(1, Math.max(0, (now - start) / (duration * 1000))) : 1;
      setT(k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [delay, duration]);
  return t;
}

export default function RecoLevel({ idle = 'floatSheen', bg = 'bottle', bgIn = 'spring', bgAt = 'flash', bgFlow = 'still', bgGlow = 'yes', water = 'white', when = 'below', mode = 'ghost', pop = 'one', plateOz = false, score = 48, playerName = 'Carlos', product = 'Gatorlyte' }) {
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
  const doseT = useFillProgress(DOSE_AT, RISE_S);
  // el agua: de LIQ_BOTTOM hacia arriba, la fracción exacta de la botella (no el cuarto redondeado)
  const level = (LIQ_BOTTOM - LIQ_TOP) * (ml / BOTTLE_ML) * doseT;
  const surface = LIQ_BOTTOM - level;   // y de la superficie en la caja de la botella
  const [on, setOn] = useState(false);
  useEffect(() => { const t = setTimeout(() => setOn(true), 2150); return () => clearTimeout(t); }, []);
  return (
    <div className={styles.screen}>
      {/* fondo de franjas inclinadas (engranaje "Fondo", 26/11) */}
      <Stripes mode={bg} color={color} enter={bgIn} at={bgAt} idle={idle === 'parallax'} flow={bgFlow === 'loop'} glow={bgGlow === 'yes'} />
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
        {/* agua 'dim' (C): a color solo lo que queda bajo la superficie, el resto en gris; mientras arranca el agua la
            botella a color se apaga encima para que el gris no aparezca de golpe */}
        <div className={styles.bottleLit} style={water === 'dim' ? { clipPath: `inset(${surface}px 0 0 0)`, transition: 'none' } : undefined}>
          <img src={botella} alt="" />
        </div>
        {water === 'dim' && (
          <div className={styles.bottleLit} style={{ opacity: 1 - Math.min(1, doseT * 3), transition: 'none' }}>
            <img src={botella} alt="" />
          </div>
        )}
        {/* el agua del color del rango, con la forma de la botella (máscara con la propia foto) y una superficie que ondula */}
        {amount && water !== 'tank' && (
          <div className={`${styles.water} ${styles['water_' + water]}`} style={{ '--c': color, WebkitMaskImage: `url(${botella})`, maskImage: `url(${botella})`,
            WebkitMaskSize: MASK.size, maskSize: MASK.size, WebkitMaskPosition: MASK.pos, maskPosition: MASK.pos }}>
            <div className={styles.waterBody} style={{ top: surface }}>
              <svg className={styles.wave} viewBox="0 0 528 16" width="528" height="16" preserveAspectRatio="none" aria-hidden="true">
                <path className={styles.waveFill} d="M0 8 Q33 0 66 8 T132 8 T198 8 T264 8 T330 8 T396 8 T462 8 T528 8 V16 H0 Z" />
                <path className={styles.waveLine} d="M0 8 Q33 0 66 8 T132 8 T198 8 T264 8 T330 8 T396 8 T462 8 T528 8" />
              </svg>
            </div>
          </div>
        )}
      </div>
      {idle === 'floatSheen' && <Sheen />}
      {/* water 'tank' (Exploración 16, 27/11; Figma 2018:54164): el agua no va dentro de la botella sino por encima, un
          tanque translúcido más ancho que ella (92 px a cada lado) que sube desde su base, con la superficie en gris claro */}
      {amount && water === 'tank' && (
        <div className={styles.tank} style={{ top: BOTTLE_TOP + surface, height: TANK_BOTTOM - surface, opacity: doseT > 0 ? 1 : 0 }}>
          {/* la superficie ondula como en la 15 (27/11): la misma onda, que se desplaza a lo ancho */}
          <svg className={styles.tankWave} viewBox={`0 0 ${TANK_WAVE_W} 16`} width={TANK_WAVE_W} height="16" aria-hidden="true">
            <path className={styles.tankWaveFill} d={`${TANK_WAVE} V16 H0 Z`} />
            <path className={styles.tankWaveLine} d={TANK_WAVE} />
          </svg>
        </div>
      )}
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

      {/* los oz, a la derecha de la botella, a la altura de la superficie: suben con el agua y cuentan de 0 a lo que toca */}
      {amount && (
        <div className={`${styles.levelTag} ${water === 'tank' ? styles.levelTagIn : ''}`} style={{ top: BOTTLE_TOP + surface, '--c': water === 'color' ? color : '#FFFFFF' }}>
          <span className={styles.levelTick} />
          <span className={styles.levelOz}>{Math.round(mlToOz(ml) * doseT)}<small> oz</small></span>
        </div>
      )}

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
            {/* cuánto: la fracción y los mL; los oz van en la botella */}
            <p className={styles.levelHint}>{amount.hint} <span>· {Math.round(ml)} mL</span></p>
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
