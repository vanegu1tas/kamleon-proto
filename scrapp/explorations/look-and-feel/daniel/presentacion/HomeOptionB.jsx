import LogoKamleon from '../../../../../design-system/icons/LogoKamleon';
import PrototypeGlows from './PrototypeGlows';
import content from './option-b-home-content.png';

/**
 * Home de la Opción B (Figma Scrapp explorations, 2160:17738; Daniel, 27/11), a 1280×800: el frame exportado a 2× sin su
 * relleno (los dos degradados turquesa) y, detrás, el mismo fondo que su moodboard (PrototypeGlows, 30/11; antes el del login, LoginGlows al 30 %).
 * (30/11) KAMLEON® en código y no en la imagen (exportada sin él): #E6E6E6 arriba a la izquierda, mismo sitio en las tres.
 */
export default function HomeOptionB() {
  return (
    <div style={{ position: 'relative', width: 1280, height: 800, overflow: 'hidden', background: '#000' }}>
      <PrototypeGlows width={1280} />
      <img src={content} alt="" draggable={false} style={{ position: 'absolute', inset: 0, width: 1280, height: 800, display: 'block' }} />
      <div style={{ position: 'absolute', left: 56.7, top: 58.7, lineHeight: 0 }}><LogoKamleon width={180} height={33} color="#E6E6E6" /></div>
    </div>
  );
}
