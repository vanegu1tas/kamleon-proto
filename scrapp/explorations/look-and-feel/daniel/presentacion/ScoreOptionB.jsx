import LogoKamleon from '../../../../../design-system/icons/LogoKamleon';
import ScoreScreen from '../../../../recommendation/screens/ScoreScreen';
import Countdown from './Countdown';

/**
 * Score de la Opción B (Figma Scrapp explorations, 2160:17787; Daniel, 27/11): el Score de hoy (el del Recommendation
 * Engine) con lo que su Figma cambia de sitio: KAMLEON® arriba a la izquierda (#E6E6E6, 30/11; antes gris #535353) y la cuenta atrás abajo a la derecha.
 * El 82 % del Figma.
 */
export default function ScoreOptionB() {
  return (
    <div style={{ position: 'relative', width: 1280, height: 800, overflow: 'hidden' }}>
      <ScoreScreen score={82} variant="original" />
      <div style={{ position: 'absolute', left: 56.7, top: 58.7, lineHeight: 0 }}><LogoKamleon width={180} height={33} color="#E6E6E6" /></div>
      <Countdown style={{ left: 1188.2, top: 713 }} />
    </div>
  );
}
