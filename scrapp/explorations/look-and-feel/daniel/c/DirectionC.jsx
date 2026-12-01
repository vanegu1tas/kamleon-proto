import { useState } from 'react';
import { BARE } from '../../../../components/DeviceFrame';
import TweakPanel from '../../../../components/TweakPanel';
import ScreenTabs from '../../../../components/ScreenTabs';
import CompareToday, { useCompareToday } from '../../../../components/CompareToday';
import ScoreC from './ScoreC';
import PinC from './PinC';
import HomeC from './HomeC';
import RosterC from './RosterC';
import WizardC from './WizardC';
import { CLUBS } from './clubs';
import MoodboardView, { RAW } from '../../../../components/Moodboard';
import MoodboardC from './MoodboardC';
import { darken } from './darken';
import ViewSwitch from '../../../../components/ViewSwitch';
import { deckFor } from '../moodboards';

// Switch abajo: Moodboard | Pantallas clave, como en la A y la E (Daniel, 24/11); al entrar, siempre el moodboard.
const VIEWS = [{ value: 'moodboard', label: 'Moodboard' }, { value: 'screens', label: 'Pantallas clave' }];

/**
 * Dirección C · Calma (17/11). Ficha en docs/scrapp/look-and-feel.md. Mismo esqueleto que la A (pantallas,
 * pestañas, engranaje por pantalla) con su juego de estilos (C.module.css). Elegir jugador cambia de estructura:
 * plantilla con fotos o "What's your number?" para comparar. El Score entra con el gauge fino.
 */
const SCREENS = [
  { value: 'home', label: 'Home' },
  { value: 'roster', label: 'Elegir jugador' },
  { value: 'pin', label: 'PIN' },
  { value: 'score', label: 'Score' },
  { value: 'wizard', label: 'Wizard' },
];
const CARDS = [{ value: 'glass', label: 'Vidrio' }, { value: 'fill', label: 'Relleno' }];
// Halo (Daniel, 17/11): el tono solo cambia el halo del centro, no el fondo ni los textos (que quedan como el original).
// Gris verdoso por defecto; Verde Kamleon (muy verde) y Cálido (el original) para comparar; club y agua como antes.
const HALOS = [
  { value: 'sage', label: 'Gris verdoso' }, { value: 'green', label: 'Verde Kamleon' }, { value: 'warm', label: 'Cálido' },
  { value: 'club', label: 'Color del club' }, { value: 'water', label: 'Agua' },
];
const HALO_COLOR = { sage: '#2A3331', green: '#1C3B38', warm: '#3A332C', water: '#0F4A47' };
// Fondo y textos (exploración de tonos, 17/11; se conserva como opción aparte del halo): Original (por defecto),
// gris verdoso o verde Kamleon en el fondo, los textos y el blanco del botón. El Score sigue en gris neutro.
const TONES = [{ value: 'warm', label: 'Original' }, { value: 'sage', label: 'Gris verdoso' }, { value: 'green', label: 'Verde Kamleon' }];
const TONE_VARS = {
  warm: {},
  sage: { '--c-tone-bg': '#111413', '--c-tone-text-3': '#636A68', '--c-tone-text-2': '#9DA4A2', '--c-tone-text': '#F2F5F4', '--c-tone-primary': '#EFF3F2' },
  green: { '--c-tone-bg': '#0D1312', '--c-tone-text-3': '#5C6B69', '--c-tone-text-2': '#93A3A0', '--c-tone-text': '#F0F6F5', '--c-tone-primary': '#EAF6F4' },
};
const SCORE_HALO = '#262626';
// Oscurecer grises (Daniel, 24/11): slider del engranaje → darken.js (también lo usa el moodboard).
const DARK_KEY = 'look-and-feel:c:dark';
const SCORE_BG = '#111111';
const CLUB_OPTS = Object.entries(CLUBS).map(([value, c]) => ({ value, label: c.label }));

export default function DirectionC({ present = null } = {}) {
  const [view, setView] = useState('moodboard');
  const [screen, setScreen] = useState(present && present !== 'moodboard' ? present : 'home');
  const [homeLayout, setHomeLayout] = useState('split');   // Homes nuevas (25/11): por defecto la 2 (Daniel); 'actual' = la de siempre
  const [homeButtons, setHomeButtons] = useState('surface');   // 4B: botones en superficie o en blanco (25/11)
  const [homeFx, setHomeFx] = useState('water');   // Home: efecto de fondo (25/11): agua lenta por defecto (Daniel); 'dots' = puntos turquesa
  const [splitLogo, setSplitLogo] = useState('swap');   // Home 2: dónde va KAMLEON® (25/11; Daniel eligió arriba a la izquierda)
  const [cmp, setCmp] = useCompareToday();   // Comparar con hoy (CompareToday)
  const [halo, setHalo] = useState('sage');
  // % de oscurecido de los grises. Se recuerda en este navegador hasta que se cambie (Daniel, 24/11: no debe volver a 0
  // al cambiar de moodboard, entrar en pantalla completa o recargar)
  const [dark, setDarkState] = useState(() => { try { return Number(localStorage.getItem(DARK_KEY)) || 0; } catch { return 0; } });
  const setDark = v => { setDarkState(v); try { localStorage.setItem(DARK_KEY, String(v)); } catch { /* solo comodidad */ } };
  const [tone, setTone] = useState('warm');
  const [clubKey, setClubKey] = useState('arsenal');
  const [cards, setCards] = useState('glass');
  const [rosterMode, setRosterMode] = useState('grid');
  const [perPage, setPerPage] = useState('30');
  const [find, setFind] = useState('bar');
  const [networks, setNetworks] = useState('6');
  const [scroll, setScroll] = useState('fade');
  const [gauge, setGauge] = useState('fino');
  const [compare, setCompare] = useState('sample');
  const [behind, setBehind] = useState('soft');   // glow suave por defecto (Daniel, 24/11)
  const [result, setResult] = useState('ok');

  const club = CLUBS[clubKey];
  const common = { clubKey, club };
  const cardsGroup = { id: 'cards', label: 'Tarjetas', value: cards, onChange: setCards, options: CARDS };
  const screenGroups = {
    home: [{ id: 'homeFx', label: 'Efecto', value: homeFx, onChange: setHomeFx, options: [{ value: 'dots', label: 'Puntos turquesa' }, { value: 'water', label: 'Agua lenta' }, { value: 'none', label: 'Ninguno' }] },
      { id: 'homeLayout', label: 'Distribución', value: homeLayout, onChange: setHomeLayout, options: [{ value: 'actual', label: 'Actual' }, { value: 'marca', label: '1 · Marca arriba' }, { value: 'split', label: '2 · Marca a la izquierda' }, { value: 'barra', label: '4 · Barra para guardar' }, { value: 'guardar', label: '4B · Guardar como titular' }] },
      ...(homeLayout === 'split' ? [{ id: 'splitLogo', label: 'Logo Kamleon', value: splitLogo, onChange: setSplitLogo, options: [{ value: 'corner', label: 'Esquina (como la actual)' }, { value: 'title', label: 'Encima del título' }, { value: 'swap', label: 'Arriba izquierda · escudo a la derecha' }] }] : []),
      ...(homeLayout === 'guardar' ? [{ id: 'homeButtons', label: 'Botones', value: homeButtons, onChange: setHomeButtons, options: [{ value: 'surface', label: 'Superficie' }, { value: 'white', label: 'Blanco' }] }] : [])],
    roster: [
      { id: 'rosterMode', label: 'Modo', value: rosterMode, onChange: setRosterMode, options: [{ value: 'grid', label: 'Plantilla' }, { value: 'number', label: 'Dorsal' }] },
      { id: 'find', label: 'Buscar por número', value: find, onChange: setFind, options: [{ value: 'bar', label: 'Botón abajo' }, { value: 'search', label: 'Buscador arriba' }] },
      { id: 'perPage', label: 'Por página', value: perPage, onChange: setPerPage, options: [{ value: '20', label: '20' }, { value: '30', label: '30' }] },
      cardsGroup,
    ],
    wizard: [cardsGroup, { id: 'networks', label: 'Redes', value: networks, onChange: setNetworks, options: [{ value: '6', label: '6' }, { value: '20', label: '20' }] },
      { id: 'scroll', label: 'Scroll', value: scroll, onChange: setScroll, options: [{ value: 'fade', label: 'Difuminado' }, { value: 'bar', label: 'Barra' }] }],
    score: [
      { id: 'gauge', label: 'Gauge', value: gauge, onChange: setGauge, options: [{ value: 'fino', label: 'Fino' }, { value: 'actual', label: 'Actual' }] },
      { id: 'behind', label: 'Detrás del número', value: behind, onChange: setBehind, options: [{ value: 'dots', label: 'Puntos · dentro del gauge' }, { value: 'dotsAll', label: 'Puntos · todo el fondo' }, { value: 'soft', label: 'Glow suave' }, { value: 'glow', label: 'Glow' }] },
      { id: 'compare', label: 'Debajo del mensaje', value: compare, onChange: setCompare, options: [{ value: 'sample', label: 'Electrolitos y volumen' }, { value: 'none', label: 'Nada' }] },
    ],
    pin: [
      { id: 'result', label: 'PIN', value: result, onChange: setResult, options: [{ value: 'ok', label: 'Correcto' }, { value: 'wrong', label: 'Incorrecto' }] },
    ],
  };
  const commonGroups = [
    { id: 'tone', label: 'Fondo y textos', value: tone, onChange: setTone, options: TONES, defaultClosed: true },
    { id: 'halo', label: 'Halo', value: halo, onChange: setHalo, options: HALOS, defaultClosed: true },
    { id: 'dark', label: 'Grises · más oscuros', control: 'range', value: dark, onChange: setDark, min: 0, max: 50, step: 5, format: v => `${v} %` },
    { id: 'club', label: 'Club', value: clubKey, onChange: setClubKey, options: CLUB_OPTS, defaultClosed: true },
  ];
  const groups = [...(screenGroups[screen] ?? []), ...commonGroups.filter(g => !(screen === 'score' && g.id === 'halo'))];
  const screenLabel = SCREENS.find(s => s.value === screen)?.label;
  const k = dark / 100;
  const haloColor = darken(screen === 'score' ? SCORE_HALO : (halo === 'club' ? club.color : HALO_COLOR[halo]), k);
  const toneVars = { ...TONE_VARS[tone], '--c-tone-bg': darken(TONE_VARS[tone]['--c-tone-bg'] ?? '#121110', k) };

  // present (Presentación, 25/11): solo la lámina o la pantalla, sin pestañas ni engranaje, con los valores por defecto
  if (present === 'moodboard') return <MoodboardC dark={k} />;
  if (present) return (
    <div style={{ '--c-halo': haloColor, ...toneVars, display: 'contents' }}>
      {present === 'home' && <HomeC {...common} layout={homeLayout} buttons={homeButtons} effect={homeFx} splitLogo={splitLogo} />}
      {present === 'pin' && <PinC {...common} continueMode="auto" result={result} hold />}
      {present === 'score' && <div style={{ '--c-bg-override': darken(SCORE_BG, k), display: 'contents' }}><ScoreC {...common} gauge={gauge} compare={compare} behind={behind} /></div>}
    </div>
  );

  const viewSwitch = !BARE && !RAW && <ViewSwitch value={view} onChange={setView} options={VIEWS} />;
  if (view === 'moodboard') return (
    <>
      <MoodboardView bg={darken('#121110', dark / 100)} deck={deckFor('c')}><MoodboardC dark={dark / 100} /></MoodboardView>
      {viewSwitch}
    </>
  );

  return (
    <>
      <CompareToday on={cmp} screen={screen} label="C · Calma">
        <div style={{ '--c-halo': haloColor, ...toneVars, display: 'contents' }}>
          {screen === 'home' && <HomeC {...common} layout={homeLayout} buttons={homeButtons} effect={homeFx} splitLogo={splitLogo} />}
          {screen === 'roster' && <RosterC {...common} cards={cards} mode={rosterMode} perPage={perPage} find={find} />}
          {screen === 'pin' && <PinC {...common} continueMode="auto" result={result} /* C: siempre automático (Daniel, 17/11) */ />}
          {screen === 'score' && <div style={{ '--c-bg-override': darken(SCORE_BG, k), display: 'contents' }}><ScoreC {...common} gauge={gauge} compare={compare} behind={behind} /></div>}
          {screen === 'wizard' && <WizardC {...common} cards={cards} networks={networks} scroll={scroll} />}
        </div>
      </CompareToday>
      {!BARE && <ScreenTabs value={screen} onChange={setScreen} options={SCREENS} comparing={cmp} onCompare={() => setCmp(v => !v)} onClose={() => setView('moodboard')} />}
      <TweakPanel title={`C · ${screenLabel}`} groups={groups} />
    </>
  );
}
