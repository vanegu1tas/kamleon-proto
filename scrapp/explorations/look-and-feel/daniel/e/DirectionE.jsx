import { useState } from 'react';
import { BARE } from '../../../../components/DeviceFrame';
import TweakPanel from '../../../../components/TweakPanel';
import ScreenTabs from '../../../../components/ScreenTabs';
import CompareToday, { useCompareToday } from '../../../../components/CompareToday';
import ScoreE from './ScoreE';
import PinE from './PinE';
import HomeE from './HomeE';
import RosterE from './RosterE';
import WizardE from './WizardE';
import { CLUBS } from './clubs';
import MoodboardView, { RAW } from '../../../../components/Moodboard';
import MoodboardE from './MoodboardE';
import MoodboardE2 from './MoodboardE2';
import ViewSwitch from '../../../../components/ViewSwitch';
import { deckFor } from '../moodboards';

// Switch abajo: Moodboard | Pantallas clave, como en la A (Daniel, 24/11); al entrar, siempre el moodboard.
const VIEWS = [{ value: 'moodboard', label: 'Moodboard' }, { value: 'screens', label: 'Pantallas clave' }];

/**
 * Dirección E · Escenario (17/11). Ficha en docs/scrapp/look-and-feel.md. Mismo esqueleto que las otras
 * (pestañas, engranaje por pantalla). Detrás de todo, el agua de semitono (opciones comunes Agua · altura,
 * intensidad, velocidad, y Movimiento lento / quieto); encima, paneles negros translúcidos. Cambian de estructura
 * la Home (panel abajo), Elegir jugador (panel lateral o completo), el PIN (panel centrado) y el Score (número sin caja + banda).
 */
const SCREENS = [
  { value: 'home', label: 'Home' },
  { value: 'roster', label: 'Elegir jugador' },
  { value: 'pin', label: 'PIN' },
  { value: 'score', label: 'Score' },
  { value: 'wizard', label: 'Wizard' },
];
const CLUB_OPTS = Object.entries(CLUBS).map(([value, c]) => ({ value, label: c.label }));

export default function DirectionE({ present = null } = {}) {
  const [view, setView] = useState('moodboard');
  const [board, setBoard] = useState('v2');   // moodboard nuevo (feedback 24/11) · 'v1' = el de Figma 2130:14522
  const [screen, setScreen] = useState(present && present !== 'moodboard' ? present : 'home');
  const [cmp, setCmp] = useCompareToday();   // Comparar con hoy (CompareToday)
  const [shape, setShape] = useState('wave');
  const [height, setHeight] = useState('mid');
  const [strength, setStrength] = useState('soft');
  const [speed, setSpeed] = useState('calm');
  const [motion, setMotion] = useState('slow');
  const [panels, setPanels] = useState('none');
  const [homeButtons, setHomeButtons] = useState('surface');   // 4B: botones en superficie o en blanco (25/11)
  const [home, setHome] = useState('wave');   // 24/11: solo 'wave' (ola 3D del moodboard) y 'actual' (Anterior); las de marca salen del engranaje
  const [clubKey, setClubKey] = useState('arsenal');
  const [bgTone, setBgTone] = useState('black');
  const [blur, setBlur] = useState('all');   // 26/11: blur detrás de las superficies translúcidas   // experimento 26/11: el fondo de la F (degradado del Sidebar)
  const [panel, setPanel] = useState('float');
  const [cardMaterial, setCardMaterial] = useState('veil');   // 26/11: velo claro (como el moodboard) · 'dark' = antes
  const [playerCard, setPlayerCard] = useState('actual');   // por defecto la anterior; la de la B queda como opción (Daniel, 24/11)
  const [networks, setNetworks] = useState('6');
  const [scroll, setScroll] = useState('fade');
  const layout = 'center';   // solo el gauge (Daniel, 17/11): la disposición Escenario sale del menú
  const [behind, setBehind] = useState('water');
  const [gauge, setGauge] = useState('fino');
  const [compare, setCompare] = useState('yes');
  const [continueMode, setContinueMode] = useState('button');
  const [result, setResult] = useState('ok');

  const club = CLUBS[clubKey];
  const common = { blur, bgTone, clubKey, club, motion, panels, water: { shape, height, strength, speed } };
  const screenGroups = {
    home: [{ id: 'home', label: 'Home', value: home, onChange: setHome, options: [{ value: 'wave', label: 'Ola de puntos' }, { value: 'actual', label: 'Anterior' }, { value: 'marca', label: '1 · Marca arriba' }, { value: 'split', label: '2 · Marca a la izquierda' }, { value: 'barra', label: '4 · Barra para guardar' }, { value: 'guardar', label: '4B · Guardar como titular' }] },
      ...(home === 'guardar' ? [{ id: 'homeButtons', label: 'Botones', value: homeButtons, onChange: setHomeButtons, options: [{ value: 'surface', label: 'Superficie' }, { value: 'white', label: 'Blanco' }] }] : [])],
    roster: [{ id: 'panel', label: 'Disposición', value: panel, onChange: setPanel, options: [{ value: 'float', label: 'Tarjetas flotando' }, { value: 'circles', label: 'Círculos' }, { value: 'side', label: 'Panel lateral' }, { value: 'full', label: 'Panel completo' }] },
      ...(panel === 'float' ? [{ id: 'cardMaterial', label: 'Material', value: cardMaterial, onChange: setCardMaterial, options: [{ value: 'veil', label: 'Velo claro (como el moodboard)' }, { value: 'dark', label: 'Oscuro (antes)' }] }] : []),
      ...(panel === 'circles' ? [] : [{ id: 'playerCard', label: 'Tarjeta', value: playerCard, onChange: setPlayerCard, options: [{ value: 'dorsal', label: 'Dorsal (como la B)' }, { value: 'actual', label: 'Anterior' }] }])],
    wizard: [
      { id: 'networks', label: 'Redes', value: networks, onChange: setNetworks, options: [{ value: '6', label: '6' }, { value: '20', label: '20' }] },
      { id: 'scroll', label: 'Scroll', value: scroll, onChange: setScroll, options: [{ value: 'fade', label: 'Difuminado' }, { value: 'bar', label: 'Barra' }] },
    ],
    score: [
      { id: 'gauge', label: 'Gauge', value: gauge, onChange: setGauge, options: [{ value: 'fino', label: 'Fino' }, { value: 'actual', label: 'Actual' }] },
      { id: 'behind', label: 'Detrás del número', value: behind, onChange: setBehind, options: [{ value: 'water', label: 'Esfera de agua' }, { value: 'soft', label: 'Degradado suave' }, { value: 'gradient', label: 'Degradado' }] },
      { id: 'compare', label: 'Comparación', value: compare, onChange: setCompare, options: [{ value: 'yes', label: 'Sí' }, { value: 'no', label: 'No' }] },
    ],
    pin: [
      { id: 'continue', label: 'Continue', value: continueMode, onChange: setContinueMode, options: [{ value: 'button', label: 'Botón' }, { value: 'auto', label: 'Automático' }] },
      { id: 'result', label: 'PIN', value: result, onChange: setResult, options: [{ value: 'ok', label: 'Correcto' }, { value: 'wrong', label: 'Incorrecto' }] },
    ],
  };
  const commonGroups = [
    { id: 'blur', label: 'Blur', value: blur, onChange: setBlur, options: [{ value: 'all', label: 'Los dos (oscuro y claro)' }, { value: 'dark', label: 'Solo el oscuro' }, { value: 'none', label: 'Sin blur (antes)' }] },
    { id: 'bgTone', label: 'Fondo', value: bgTone, onChange: setBgTone, options: [{ value: 'black', label: 'Negro (el de la E)' }, { value: 'webapp', label: 'El de la F (webapp)' }] },
    { id: 'shape', label: 'Agua · forma', value: shape, onChange: setShape, options: [{ value: 'wave', label: 'Ola abajo' }, { value: 'sphere', label: 'Esfera que se esparce' }], defaultClosed: true },
    { id: 'height', label: 'Agua · altura / tamaño', value: height, onChange: setHeight, options: [{ value: 'low', label: 'Baja' }, { value: 'mid', label: 'Media' }, { value: 'high', label: 'Alta' }], defaultClosed: true },
    { id: 'strength', label: 'Agua · intensidad', value: strength, onChange: setStrength, options: [{ value: 'faint', label: 'Muy suave' }, { value: 'soft', label: 'Suave' }, { value: 'more', label: 'Marcada' }], defaultClosed: true },
    { id: 'speed', label: 'Agua · velocidad', value: speed, onChange: setSpeed, options: [{ value: 'slow', label: 'Lenta' }, { value: 'calm', label: 'Tranquila' }, { value: 'lively', label: 'Viva' }], defaultClosed: true },
    { id: 'panels', label: 'Paneles', value: panels, onChange: setPanels, options: [{ value: 'none', label: 'Sin paneles' }, { value: 'on', label: 'Con paneles' }], defaultClosed: true },
    { id: 'motion', label: 'Movimiento', value: motion, onChange: setMotion, options: [{ value: 'slow', label: 'Se mueve lento' }, { value: 'still', label: 'Quieto' }], defaultClosed: true },
    { id: 'club', label: 'Club', value: clubKey, onChange: setClubKey, options: CLUB_OPTS, defaultClosed: true },
  ];
  const groups = [...(screenGroups[screen] ?? []), ...commonGroups];
  const screenLabel = SCREENS.find(s => s.value === screen)?.label;

  // present (Presentación, 25/11): solo la lámina o la pantalla, sin pestañas ni engranaje, con los valores por defecto
  if (present === 'moodboard') return board === 'v2' ? <MoodboardE2 /> : <MoodboardE />;
  if (present) return {
    home: <HomeE {...common} home={home} buttons={homeButtons} />,
    // en la Presentación, sin botón Continue: entra solo al meter el cuarto número, como la C (Daniel, 27/11)
    pin: <PinE {...common} continueMode="auto" result={result} hold />,
    score: <ScoreE {...common} layout={layout} behind={behind} gauge={gauge} compare={compare === 'yes'} />,
  }[present];

  const viewSwitch = !BARE && !RAW && <ViewSwitch value={view} onChange={setView} options={VIEWS} />;
  if (view === 'moodboard') return (
    <>
      <MoodboardView bg="#000" deck={deckFor('e')}>{board === 'v2' ? <MoodboardE2 /> : <MoodboardE />}</MoodboardView>
      {viewSwitch}
      {!RAW && <TweakPanel title="E · Moodboard" groups={[{ id: 'board', label: 'Moodboard', value: board, onChange: setBoard, options: [{ value: 'v2', label: 'Nuevo (en curso)' }, { value: 'v1', label: 'Anterior' }] }]} />}
    </>
  );

  return (
    <>
      <CompareToday on={cmp} screen={screen} label="E · Inmersiva">
        {screen === 'home' && <HomeE {...common} home={home} buttons={homeButtons} />}
        {screen === 'roster' && <RosterE {...common} panel={panel} card={playerCard} material={cardMaterial} />}
        {screen === 'pin' && <PinE {...common} continueMode={continueMode} result={result} />}
        {screen === 'score' && <ScoreE {...common} layout={layout} behind={behind} gauge={gauge} compare={compare === 'yes'} />}
        {screen === 'wizard' && <WizardE {...common} networks={networks} scroll={scroll} />}
      </CompareToday>
      {!BARE && <ScreenTabs value={screen} onChange={setScreen} options={SCREENS} comparing={cmp} onCompare={() => setCmp(v => !v)} onClose={() => setView('moodboard')} />}
      <TweakPanel title={`E · ${screenLabel}`} groups={groups} />
    </>
  );
}
