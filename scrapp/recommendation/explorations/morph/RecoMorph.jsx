import { BOTTLE_ML, getZoneIndex, mlToOz, ZONES } from '../../gauge';
import botellaFondo from '../../assets/explo5/botella-fondo.png';
import drops from '../../assets/explo5/drops.png';
import botella from '../../assets/explo5/botella.png';
import botellaGlow from '../../assets/explo5/botella-glow.svg';
import rayo1 from '../../assets/explo5/rayo-1.svg';
import rayo2 from '../../assets/explo5/rayo-2.svg';
import Spiral from './Spiral';
import Stripes from '../stripes/Stripes';
import { floatClass, GlowBreath, parallaxClass, Sheen } from '../idle/BottleIdle';
import BottleQuarters, { FILL_S, useFillProgress } from '../quarters/BottleQuarters';
import styles from './RecoMorph.module.css';

/**
 * Exploración 9 · Del rango a la botella (Daniel, 26/11). El trazo lo pinta ZoneTrace, por encima del score y de esta
 * pantalla (arranca a la vez que el número viaja): el tramo del rango baja adelgazando hasta el tapón y, en una sola
 * línea, da la vuelta a la silueta; al cerrarse (1.65 s desde que sale del score = 0.9 s desde que entra esta
 * pantalla) se desvela la botella. (27/11) Nada encima de la botella (sin la placa "HALF BOTTLE" ni el gris): la
 * cantidad va a la derecha con la botella en cuartos de la 13; detrás, las franjas en loop.
 */
// el amarillo del frame (hydration-ranges/dehydrated) es #FFD952; el resto de rangos, el color del gauge
const RANGE_COLOR = { dehydrated: '#FFD952' };
// la botella en su caja (264×659): medida en la foto de este frame, la tapa acaba en 66 y la botella en 646; el líquido
// va de 68 a 646 (los topes de la Exploración 2, 150–636, son de otra foto y dejaban la mitad demasiado abajo)
// cuándo empiezan a llenarse los cuartos (s desde que entra esta pantalla; la cantidad entraba a 1.7)
const DOSE_AT = 1.8;
// cuánto, al cuarto más cercano: la placa, la frase
const AMOUNT = {
  1: { plate: 'Full bottle', hint: 'A full bottle' },
  0.75: { plate: '¾ bottle', hint: '¾ of a bottle' },
  0.5: { plate: 'Half bottle', hint: '½ of a bottle' },
  0.25: { plate: '¼ bottle', hint: '¼ of a bottle' },
};

export default function RecoMorph({ idle = 'floatSheen', score = 48, playerName = 'Carlos', product = 'Gatorlyte' }) {
  const zone = ZONES[getZoneIndex(score)];
  const color = RANGE_COLOR[zone.key] ?? zone.color;
  const ml = Math.min(BOTTLE_ML, zone.drinkMl ?? 0);
  const fill = Math.round((ml / BOTTLE_ML) * 4) / 4;   // 0, ¼, ½, ¾, 1
  const amount = AMOUNT[fill];
  // los oz y los mL cuentan desde 0 mientras se llenan los cuartos (como en la 13)
  const doseT = useFillProgress(DOSE_AT, fill * 4 * FILL_S);
  return (
    <div className={styles.screen}>
      {/* franjas de fondo (27/11): entran de izquierda a derecha sin rebote al desvelarse la botella (0.9 s) y luego en loop */}
      <Stripes mode="bottle" color={color} enter="slide" at={0.9} flow idle={idle === 'parallax'} />
      {/* la botella y todo lo suyo (fondo, placa, rayo), corrido a la izquierda: botella centrada en x 400 como en la 2 */}
      {/* idle (engranaje "Botella en reposo", 27/11): flotar + brillo, paralaje o el halo que respira */}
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
      <Spiral layer="back" color={color} />
      {/* sin el gris (Daniel, 27/11): la botella entera a color; la cantidad la cuenta la botella en cuartos */}
      <div className={styles.bottle}>
        <div className={styles.bottleLit}>
          <img src={botella} alt="" />
        </div>
      </div>
      {idle === 'floatSheen' && <Sheen />}
      {/* y la de delante, encima */}
      <Spiral layer="front" color={color} />

      {/* sin la placa "HALF BOTTLE" ni su línea (Daniel, 27/11: nada encima de la botella); la cantidad la cuenta la
          botella en cuartos del bloque de la derecha, como en la 13 */}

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
            {/* cuánto: la botella en cuartos de la 13 (con borde, se llenan los de abajo) y, al lado, los oz y la fracción */}
            <div className={styles.dose}>
              <BottleQuarters quarters={fill * 4} height={184} delay={DOSE_AT} from="bottom" inset sep="tint" />
              <div className={styles.doseText}>
                <p className={styles.amount}><span className={styles.num}>{Math.round(mlToOz(ml) * doseT)}</span> oz <span>· <span className={styles.num}>{Math.round(ml * doseT)}</span> mL</span></p>
                <p className={styles.amountHint}>{fill * 4}/4 of a bottle</p>
              </div>
            </div>
            <p className={styles.when}>in the next 30 min</p>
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
