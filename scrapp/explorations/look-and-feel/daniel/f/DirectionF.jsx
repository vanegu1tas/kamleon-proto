import { useState } from 'react';
import { BARE } from '../../../../components/DeviceFrame';
import TweakPanel from '../../../../components/TweakPanel';
import ScreenTabs from '../../../../components/ScreenTabs';
import CompareToday, { useCompareToday } from '../../../../components/CompareToday';
import ScoreF from './ScoreF';
import PinF from './PinF';
import HomeF from './HomeF';
import RosterF from './RosterF';
import WizardF from './WizardF';
import { CLUBS } from './clubs';
import MoodboardView, { RAW } from '../../../../components/Moodboard';
import MoodboardF from './MoodboardF';
import ViewSwitch from '../../../../components/ViewSwitch';
import { deckFor } from '../moodboards';

// Switch abajo: Moodboard | Pantallas clave, como la A (26/11)
const VIEWS = [{ value: 'moodboard', label: 'Moodboard' }, { value: 'screens', label: 'Pantallas clave' }];

/**
 * Dirección F · Webapp (Daniel, 26/11). Prueba rápida: las pantallas clave de la A con la piel de la webapp de
 * Kamleon (design-system): el degradado oscuro del Sidebar de fondo, los grises fríos del DS, tarjetas con el borde
 * y el radio del Sidebar, y el degradado turquesa → azul del avatar como acento. Moodboard (26/11): la lámina de la A con la misma piel (MoodboardF).
 */
const SCREENS = [
  { value: 'home', label: 'Home' },
  { value: 'roster', label: 'Elegir jugador' },
  { value: 'pin', label: 'PIN' },
  { value: 'score', label: 'Score' },
  { value: 'wizard', label: 'Wizard' },
];
const LIGHTS = [{ value: 'flat', label: 'Liso (#0B0F12)' }, { value: 'sidebar', label: 'Degradado del Sidebar' }, { value: 'sidebarMore', label: 'Sidebar marcado' }];
const ACCENTS = [{ value: 'gradient', label: 'Log in turquesa → azul' }, { value: 'white', label: 'Todo blanco' }];
const CLUB_OPTS = Object.entries(CLUBS).map(([value, c]) => ({ value, label: c.label }));

export default function DirectionF() {
    const [view, setView] = useState('moodboard');
  const [screen, setScreen] = useState('home');
  const [cmp, setCmp] = useCompareToday();   // Comparar con hoy (CompareToday)
  const [light, setLight] = useState('sidebarMore');
  const [accent, setAccent] = useState('gradient');
  const [clubKey, setClubKey] = useState('arsenal');
  const cards = 'fill';   // tarjetas siempre con relleno (Daniel, 17/11); sale del menú
  const [scroll, setScroll] = useState('fade');
  const [playerCard, setPlayerCard] = useState('dorsal');   // tarjeta de la B (Daniel, 24/11)
  const [homeLayout, setHomeLayout] = useState('actual');   // Homes nuevas (25/11) · 'actual' = la de siempre
  const [beam, setBeam] = useState('turquoise');
  const [beamCount, setBeamCount] = useState('2');
  const [gauge, setGauge] = useState('actual');
  const [compare, setCompare] = useState('yes');
  const [continueMode, setContinueMode] = useState('button');
  const [result, setResult] = useState('ok');

  const common = { light, accent, clubKey, club: CLUBS[clubKey] };
  // Tarjetas (borde o relleno) solo donde se nota: Elegir jugador y Wizard (Daniel, 17/11)
  const screenGroups = {
    home: [{ id: 'homeLayout', label: 'Distribución', value: homeLayout, onChange: setHomeLayout, options: [{ value: 'actual', label: 'Actual' }, { value: 'marca', label: '1 · Marca arriba' }, { value: 'split', label: '2 · Marca a la izquierda' }, { value: 'barra', label: '4 · Barra para guardar' }] },
      ...(homeLayout !== 'actual' ? [] : [{ id: 'beam', label: 'Brillo Log in', value: beam, onChange: setBeam, options: [{ value: 'none', label: 'Sin luz' }, { value: 'white', label: 'Blanca' }, { value: 'turquoise', label: 'Turquesa' }] },
      { id: 'beamCount', label: 'Luces', value: beamCount, onChange: setBeamCount, options: [{ value: '1', label: '1' }, { value: '2', label: '2' }] }])],
    roster: [{ id: 'playerCard', label: 'Tarjeta', value: playerCard, onChange: setPlayerCard, options: [{ value: 'dorsal', label: 'Dorsal (como la B)' }, { value: 'actual', label: 'Anterior' }] }],
    wizard: [{ id: 'scroll', label: 'Scroll', value: scroll, onChange: setScroll, options: [{ value: 'fade', label: 'Difuminado' }, { value: 'bar', label: 'Barra' }] }],
    score: [
      { id: 'gauge', label: 'Gauge', value: gauge, onChange: setGauge, options: [{ value: 'actual', label: 'Actual' }, { value: 'fino', label: 'Fino' }] },
      { id: 'compare', label: 'Comparación', value: compare, onChange: setCompare, options: [{ value: 'yes', label: 'Sí' }, { value: 'no', label: 'No' }] },
    ],
    pin: [
      { id: 'continue', label: 'Continue', value: continueMode, onChange: setContinueMode, options: [{ value: 'button', label: 'Botón' }, { value: 'auto', label: 'Automático' }] },
      { id: 'result', label: 'PIN', value: result, onChange: setResult, options: [{ value: 'ok', label: 'Correcto' }, { value: 'wrong', label: 'Incorrecto' }] },
    ],
  };
  // comunes a todas las pantallas de la A: al final y plegadas (plegadas siguen enseñando el valor)
  const commonGroups = [
    { id: 'light', label: 'Fondo', value: light, onChange: setLight, options: LIGHTS, defaultClosed: true },
    { id: 'accent', label: 'Acento', value: accent, onChange: setAccent, options: ACCENTS, defaultClosed: true },
    { id: 'club', label: 'Club', value: clubKey, onChange: setClubKey, options: CLUB_OPTS, defaultClosed: true },
  ];
  const groups = [...(screenGroups[screen] ?? []), ...commonGroups];
  const screenLabel = SCREENS.find(s => s.value === screen)?.label;

  const viewSwitch = !BARE && !RAW && <ViewSwitch value={view} onChange={setView} options={VIEWS} />;
  if (view === 'moodboard') return (
    <>
      <MoodboardView bg="#0B0F12" deck={deckFor('f')}><MoodboardF /></MoodboardView>
      {viewSwitch}
    </>
  );

  return (
    <>
      <CompareToday on={cmp} screen={screen} label="F · Webapp">
        {screen === 'home' && <HomeF {...common} layout={homeLayout} beam={beam} beamCount={beamCount} />}
        {screen === 'roster' && <RosterF {...common} cards={cards} card={playerCard} />}
        {screen === 'pin' && <PinF {...common} continueMode={continueMode} result={result} />}
        {screen === 'score' && <ScoreF {...common} gauge={gauge} compare={compare === 'yes'} />}
        {screen === 'wizard' && <WizardF {...common} cards={cards} scroll={scroll} />}
      </CompareToday>
      {!BARE && <ScreenTabs value={screen} onChange={setScreen} options={SCREENS} comparing={cmp} onCompare={() => setCmp(v => !v)} onClose={() => setView('moodboard')} />}
      <TweakPanel title={`F · ${screenLabel}`} groups={groups} />
    </>
  );
}
