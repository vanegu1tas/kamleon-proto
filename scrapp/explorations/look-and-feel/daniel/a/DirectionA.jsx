import { useState } from 'react';
import { BARE } from '../../../../components/DeviceFrame';
import TweakPanel from '../../../../components/TweakPanel';
import ScreenTabs from '../../../../components/ScreenTabs';
import CompareToday, { useCompareToday } from '../../../../components/CompareToday';
import ScoreA from './ScoreA';
import PinA from './PinA';
import HomeA from './HomeA';
import RosterA from './RosterA';
import WizardA from './WizardA';
import { CLUBS } from './clubs';
import MoodboardView, { RAW } from '../../../../components/Moodboard';
import MoodboardA from './MoodboardA';
import ViewSwitch from '../../../../components/ViewSwitch';
import { deckFor } from '../moodboards';

// Switch abajo: Moodboard | Pantallas clave (Daniel, 23/11); al entrar, siempre el moodboard. En las pantallas el
// switch se vuelve una X al principio de las pestañas, que vuelve al moodboard.
const VIEWS = [{ value: 'moodboard', label: 'Moodboard' }, { value: 'screens', label: 'Pantallas clave' }];
// Bandas de pantalla completa (pantallas más altas que 16:9): la lámina de la A va en degradado #2E2E2E → #121212,
// así que la banda de arriba lleva el gris de arriba y la de abajo el de abajo (con un solo color, arriba salía una
// franja más oscura: Daniel, 24/11)
const A_LETTERBOX = 'linear-gradient(180deg, #2E2E2E 0 50%, #121212 50% 100%)';

/**
 * Dirección A · Kamleon evolucionado (17/11). Ficha en docs/scrapp/look-and-feel.md.
 * Todas las pantallas de la A con el mismo juego de estilos (A.module.css). La pantalla se elige en las pestañas de
 * debajo del dispositivo (Daniel, 17/11: con 6 pantallas, todas las opciones juntas serían un caos); el engranaje
 * enseña primero las opciones de esa pantalla y al final las comunes (fondo, club), plegadas, que se mantienen al
 * cambiar de pantalla.
 */
const SCREENS = [
  { value: 'home', label: 'Home' },
  { value: 'roster', label: 'Elegir jugador' },
  { value: 'pin', label: 'PIN' },
  { value: 'score', label: 'Score' },
  { value: 'wizard', label: 'Wizard' },
];
const LIGHTS = [{ value: 'flat', label: 'Liso' }, { value: 'top', label: '1 · Luz arriba' }, { value: 'spot', label: '2 · Foco' }];
const STRENGTH = [{ value: 'soft', label: 'Suave' }, { value: 'more', label: 'Marcada' }];
const CLUB_OPTS = Object.entries(CLUBS).map(([value, c]) => ({ value, label: c.label }));

export default function DirectionA({ present = null } = {}) {
  const [view, setView] = useState('moodboard');
  const [screen, setScreen] = useState(present && present !== 'moodboard' ? present : 'home');
  const [cmp, setCmp] = useCompareToday();   // Comparar con hoy (CompareToday)
  const [light, setLight] = useState('top');
  const [strength, setStrength] = useState('soft');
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

  const common = { light, strength, clubKey, club: CLUBS[clubKey] };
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
    { id: 'strength', label: 'Intensidad', value: strength, onChange: setStrength, options: STRENGTH, defaultClosed: true },
    { id: 'club', label: 'Club', value: clubKey, onChange: setClubKey, options: CLUB_OPTS, defaultClosed: true },
  ];
  const groups = [...(screenGroups[screen] ?? []), ...commonGroups];
  const screenLabel = SCREENS.find(s => s.value === screen)?.label;

  // present (Presentación, 25/11): solo la lámina o la pantalla, sin pestañas ni engranaje, con los valores por defecto
  if (present === 'moodboard') return <MoodboardA />;
  if (present) return {
    home: <HomeA {...common} layout={homeLayout} beam={beam} beamCount={beamCount} />,
    pin: <PinA {...common} continueMode={continueMode} result={result} hold />,
    score: <ScoreA {...common} gauge={gauge} compare={compare === 'yes'} />,
  }[present];

  const viewSwitch = !BARE && !RAW && <ViewSwitch value={view} onChange={setView} options={VIEWS} />;
  if (view === 'moodboard') return (
    <>
      <MoodboardView bg={A_LETTERBOX} deck={deckFor('a')}><MoodboardA /></MoodboardView>
      {viewSwitch}
    </>
  );

  return (
    <>
      <CompareToday on={cmp} screen={screen} label="A · Kamleon evolucionado">
        {screen === 'home' && <HomeA {...common} layout={homeLayout} beam={beam} beamCount={beamCount} />}
        {screen === 'roster' && <RosterA {...common} cards={cards} card={playerCard} />}
        {screen === 'pin' && <PinA {...common} continueMode={continueMode} result={result} />}
        {screen === 'score' && <ScoreA {...common} gauge={gauge} compare={compare === 'yes'} />}
        {screen === 'wizard' && <WizardA {...common} cards={cards} scroll={scroll} />}
      </CompareToday>
      {!BARE && <ScreenTabs value={screen} onChange={setScreen} options={SCREENS} comparing={cmp} onCompare={() => setCmp(v => !v)} onClose={() => setView('moodboard')} />}
      <TweakPanel title={`A · ${screenLabel}`} groups={groups} />
    </>
  );
}
