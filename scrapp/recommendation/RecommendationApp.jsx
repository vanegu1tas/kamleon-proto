import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import DeviceFrame from '../components/DeviceFrame';
import StartScreen from './screens/StartScreen';
import ScoreScreen from './screens/ScoreScreen';
import RecommendationScreen from './screens/RecommendationScreen';
import Countdown from './components/Countdown';
import LogoKamleon from '../../design-system/icons/LogoKamleon';
import RangeMenu from './components/RangeMenu';
import { getZoneIndex, ZONES } from './gauge';
import TweakPanel from '../components/TweakPanel';
import ItemMenu from '../components/ItemMenu';
import RecoNeutral from './explorations/neutral/RecoNeutral';
import RecoFullBottle from './explorations/full-bottle/RecoFullBottle';
import RecoMix from './explorations/mix/RecoMix';
import RecoOutline from './explorations/outline/RecoOutline';
import RecoMorph from './explorations/morph/RecoMorph';
import ZoneTrace from './explorations/morph/ZoneTrace';
import RecoSpiral from './explorations/spiral/RecoSpiral';
import RecoSplit from './explorations/split/RecoSplit';
import RecoReveal from './explorations/reveal/RecoReveal';
import RecoQuarters, { QuartersHeaderLabel } from './explorations/quarters/RecoQuarters';
import RecoTimeline from './explorations/timeline/RecoTimeline';
import RecoLevel from './explorations/level/RecoLevel';
import RecoShrink from './explorations/shrink/RecoShrink';
import Stripes from './explorations/stripes/Stripes';
import styles from './RecommendationApp.module.css';

// el engranaje (TweakPanel) se esconde por CSS con el easter egg de la "i"
if (typeof document !== 'undefined' && !document.getElementById('reco-chrome-style')) {
  const st = document.createElement('style');
  st.id = 'reco-chrome-style';
  st.textContent = 'body[data-chrome="hidden"] [class*="dock"] { display: none !important; }';
  document.head.appendChild(st);
}

// Demo del Recommendation Engine (fase 0). Entrada aparte de la scrapp interna: el link se
// comparte con business y de ahí con el cliente, así que acá no aparece el menú de
// explorations ni los flujos internos.
//
// Por defecto el score cae en "dehydrated", que es el caso que interesa para la
// recomendación: si el jugador ya está hidratado no hay nada que recomendarle.
const DEFAULT_ZONE = 'dehydrated';

// Un solo contador para las dos pantallas: arranca al aparecer el score y no se reinicia al
// pasar a la recomendación — desde el punto de vista del jugador es el mismo tiempo frente a
// la unidad, no dos turnos.
const TOTAL_SECONDS = 12;
const SWITCH_AT     = 7;    // segundos restantes cuando el score se va y entra la recomendación
                            // → 5 s de score y 7 s de recomendación. El score no necesita más:
                            // su animación dura 2,2 s y lo que sobra se siente como una espera.
const EXIT_MS       = 750;  // lo que tarda el número en llegar a la esquina (igual que en su CSS;
                            // el arco se apaga antes, en 600 ms)

// El botón de volver solo aparece si se llega desde el microsite de la scrapp (la card de Tareas
// añade ?from=tasks). El link que tiene business no lo lleva, así que ellos no ven nada nuestro.
const FROM = new URLSearchParams(window.location.search).get('from');
const BACK = FROM === 'tasks' ? { href: './#/tasks', label: 'Tareas' } : null;

// Exploraciones (25/11): solo desde el microsite (?from=tasks) o con ?explore=1. El link de business no lleva
// ninguno de los dos y ve la demo de siempre (la exploración 1).
const EXPLORE = FROM === 'tasks' || new URLSearchParams(window.location.search).has('explore');
// 2–4 (26/11): la neutra, una exploración por cada forma de enseñar cuánto de la botella (antes, opción del engranaje
// "Cantidad en la botella"), para trabajar cada una por separado. graphic = la forma que pinta RecoNeutral.
const EXPLORATIONS = [
  { value: '1', label: 'Exploración 1', name: 'Dallas', author: 'Daniel' },
  { value: '2', label: 'Exploración 2', name: 'Marca', author: 'Daniel', graphic: 'mark' },
  { value: '3', label: 'Exploración 3', name: 'Cuartos', author: 'Daniel', graphic: 'quarters' },
  { value: '4', label: 'Exploración 4', name: 'Arco', author: 'Daniel', graphic: 'ring' },
  // 5 (26/11): del Figma de Daniel (Explorations - Web App 2.1, 2009:53922)
  // exitTo: el número del score viaja hasta el 48 de esta pantalla (88 px, centrado en x 279; 200 px × 0,44)
  { value: '5', label: 'Exploración 5', name: 'Botella entera', author: 'Daniel', reco: 'full-bottle', exitTo: { x: -233, y: -234, s: 0.44 } },
  { value: '6', label: 'Exploración 6', name: 'Mezcla', author: 'Daniel', reco: 'mix', exitTo: { x: 310, y: -133, s: 0.32 } },
  // 7: el score entero se encoge a la izquierda (centro del arco de (640, 423) a (190, 400), a la mitad)
  { value: '7', label: 'Exploración 7', name: 'Score encogido', author: 'Daniel', reco: 'shrink', shrinkTo: { x: -450, y: -23, s: 0.5 } },
  // 8: la 6 con la botella que se dibuja como un rayo antes de desvelarse (el número aterriza igual que en la 6)
  { value: '8', label: 'Exploración 8', name: 'Silueta', author: 'Daniel', reco: 'outline', exitTo: { x: 310, y: -133, s: 0.32 } },
  // 9: la 8, pero la silueta la dibuja el tramo del rango del score (keepZone: se queda en su sitio al salir)
  { value: '9', label: '★ Exploración 9', name: 'Del rango a la botella', author: 'Daniel', reco: 'morph', keepZone: true, exitTo: { x: 310, y: -133, s: 0.32 } },
  // 10: la 9 sin la silueta: espiral alrededor de la botella y destello fuerte con chispas (el número, como en la 6)
  { value: '10', label: 'Exploración 10', name: 'Espiral', author: 'Daniel', reco: 'spiral', exitTo: { x: 310, y: -133, s: 0.32 } },
  // 11: la 9 + la 10: el punto dibuja la silueta en dos líneas, espiral con chispas y destello fuerte
  { value: '11', label: 'Exploración 11', name: 'Silueta y espiral', author: 'Daniel', reco: 'split', keepZone: true, trace: { split: true, traceMs: 600, fadeAt: 1.6 }, exitTo: { x: 310, y: -133, s: 0.32 } },
  // 12: la 10 con la botella que se desvela de abajo arriba con la espiral; destello al llegar al tapón
  { value: '12', label: 'Exploración 12', name: 'Desvelado', author: 'Daniel', reco: 'reveal', exitTo: { x: 310, y: -133, s: 0.32 } },
  // 13: la 12 con la botella en cuartos (4/4) debajo del producto, resaltando los que hay que tomar
  // 13: todo 56 px a la izquierda (26/11), también el destino del número
  { value: '13', label: '★ Exploración 13', name: 'Cuartos', author: 'Daniel', reco: 'quarters', exitTo: { x: 254, y: -133, s: 0.32, pop: true, ms: 550 }, offset: -56 },
  // 14: la 12 con el "cuándo" como línea de tiempo de ahora a 30 min (wireframe 13A)
  { value: '14', label: '★ Exploración 14', name: 'Línea de tiempo', author: 'Daniel', reco: 'timeline', revealDefault: 'image', exitTo: { x: 310, y: -133, s: 0.32 } },
  // 15: la 13 sin la botella en cuartos; la cantidad, como agua del color del rango dentro de la botella (wireframe 15C)
  { value: '15', label: 'Exploración 15', name: 'Nivel de agua', author: 'Daniel', reco: 'level', revealDefault: 'image', exitTo: { x: 310, y: -133, s: 0.32 } },
  // 16: la 15 con el agua por encima de la botella, un tanque translúcido más ancho (Figma 2018:54164)
  { value: '16', label: '★ Exploración 16', name: 'Agua por encima', author: 'Daniel', reco: 'level', water: 'tank', revealDefault: 'image', exitTo: { x: 310, y: -133, s: 0.32 } },
];
// (26/11) las y de exitTo llevan +20: el número del score subió 20 px y aterriza en el mismo sitio
// el ☰ en el mismo sitio que en el microsite (debajo del "‹ Tareas"); el menú de rangos baja debajo de él
const MENU_TOP = BACK ? 72 : 20;
const ss = { get: (k, d) => { try { return sessionStorage.getItem(k) ?? d; } catch { return d; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch { /* comodidad */ } } };

export default function RecommendationApp() {
  const [screen, setScreen]   = useState('start');
  const [zoneKey, setZoneKey] = useState(DEFAULT_ZONE);
  const [exiting, setExiting] = useState(false);
  // A = repetir solo la animación (Daniel, 26/11): el score ya quieto, sin la cuenta, y enseguida la salida y la recomendación
  const [replay, setReplay] = useState(0);   // 0 = flujo normal; >0 = id de la repetición (remonta el score)
  const replayTimers = useRef([]);
  // franjas "Con el Dehydrated" (26/11): arrancan en la pantalla del score, cuando sale la etiqueta (la cuenta dura 2,2 s;
  // con la tecla A el score ya está quieto: casi al momento) y la recomendación las sigue en el mismo punto
  const stripesAt = useRef(0);
  const score = ZONES.find(z => z.key === zoneKey)?.sample ?? 48;
  const [explo, setExploState] = useState(() => { const v = EXPLORE ? ss.get('reco:explo', '2') : '1'; return EXPLORATIONS.some(o => o.value === v) ? v : '1'; });
  const setExplo = v => { setExploState(v); ss.set('reco:explo', v); setExiting(false); setScreen('start'); };
  // 12: cómo se desvela la botella. Se guarda por exploración: la 14, 15 y 16 arrancan en la imagen (Daniel, 27/11)
  const [revealPick, setRevealPick] = useState({});
  const [popMode, setPopMode] = useState(() => ss.get('reco:pop', 'one'));   // 12: el pulso de la botella con el destello
  const [path, setPath] = useState(() => ss.get('reco:path', 'straight'));   // cómo viaja el número del score (26/11); recta por defecto (27/11)
  const [plateOz, setPlateOz] = useState(() => ss.get('reco:plateoz', 'no'));   // 12: el letrero pequeño de los oz
  const [quartersFrom, setQuartersFrom] = useState(() => ss.get('reco:quarters', 'bottom'));   // 13: qué cuartos se llenan
  const [waterMode, setWaterMode] = useState(() => ss.get('reco:water', 'white'));   // 15: cómo se ve el agua
  const [bgMode, setBgMode] = useState(() => ss.get('reco:bg', 'bottle'));   // 13, 14, 15: fondo de franjas
  const [bgIn, setBgIn] = useState(() => ss.get('reco:bgin', 'spring'));   // 13, 14, 15: cómo entran las franjas
  const [bgAt, setBgAt] = useState(() => ss.get('reco:bgat', 'flash'));   // 13, 14, 15: cuándo entran las franjas
  const [idleMode, setIdleMode] = useState(() => { const v = ss.get('reco:idle', 'floatSheen'); return v === 'move' ? 'floatSheen' : v; });   // 13, 14, 15: la botella en reposo
  const [qInset, setQInset] = useState(() => ss.get('reco:qinset', 'gapTint') === 'flush' ? 'flush' : 'gapTint');   // 13: el líquido de la botella de cuartos, con margen o pegado
  const [bgFlow, setBgFlow] = useState(() => ss.get('reco:bgflow', 'still'));   // 13, 14, 15: franjas quietas o en loop
  const [bgGlow, setBgGlow] = useState(() => ss.get('reco:bgglow', 'yes'));   // 13, 14, 15: resplandor bajo las franjas anchas
  const [labelIn, setLabelIn] = useState(() => ss.get('reco:labelin', 'push'));   // 13: cómo entra el "Dehydrated"
  const [whenMode, setWhenMode] = useState(() => ss.get('reco:when', 'below'));   // 13: "in the next 30 min" más abajo o sin él
  const [timer, setTimer] = useState('on');         // 'off' = la recomendación se queda (para mirarla con calma)
  const graphic = EXPLORATIONS.find(o => o.value === explo)?.graphic;
  const exploration = EXPLORATIONS.find(o => o.value === explo);
  const revealMode = revealPick[explo] ?? ss.get(`reco:reveal:${explo}`, exploration?.revealDefault ?? 'ghost');
  const setRevealMode = v => { setRevealPick(p => ({ ...p, [explo]: v })); ss.set(`reco:reveal:${explo}`, v); };
  const neutral = explo !== '1';   // 2 en adelante: sin el escudo de Dallas en la portada

  const stripesOn = ['quarters', 'timeline', 'level'].includes(exploration?.reco) && bgMode !== 'none' && bgAt === 'label';
  const headerEarly = exploration?.reco === 'quarters' && labelIn === 'push';   // 13 (27/11)
  useEffect(() => {
    if (screen === 'score') stripesAt.current = performance.now() + (replay > 0 ? 50 : 2000);
  }, [screen, replay, zoneKey]);
  // en la recomendación: cuánto llevan ya (negativo) — se calcula una vez al entrar
  const recoBgAt = useMemo(() => (screen === 'reco' ? (stripesAt.current - performance.now()) / 1000 : 0), [screen]);
  const stripeColor = getZoneIndex(score) === 1 ? '#FFD952' : ZONES[getZoneIndex(score)].color;

  // sin contador: el score dura lo mismo (5 s) y la recomendación se queda
  useEffect(() => {
    if (timer !== 'off' || screen !== 'score') return;
    const t1 = setTimeout(() => setExiting(true), (TOTAL_SECONDS - SWITCH_AT) * 1000);
    const t2 = setTimeout(() => setScreen('reco'), (TOTAL_SECONDS - SWITCH_AT) * 1000 + EXIT_MS);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [timer, screen, zoneKey]);

  const handleTick = useCallback(remaining => {
    if (remaining <= SWITCH_AT) {
      setExiting(prev => {
        if (!prev) setTimeout(() => setScreen('reco'), EXIT_MS);
        return true;
      });
    }
  }, []);

  // Easter egg (27/11, como en Look & feel): "i" tres veces seguidas (de invisible) esconde o enseña el engranaje de la
  // derecha. Escondido por defecto (27/11: el link se comparte y nadie debe tocar el engranaje); se recuerda en la sesión
  // con su propia clave
  const [chromeHidden, setChromeHidden] = useState(() => ss.get('reco:chrome-hidden', '1') !== '0');
  useEffect(() => {
    let presses = [];
    const onKey = e => {
      if (e.target.closest?.('input, select, textarea, [contenteditable]')) return;
      if (e.key.toLowerCase() !== 'i' || e.metaKey || e.ctrlKey || e.altKey) { presses = []; return; }
      const now = performance.now();
      presses = [...presses.filter(t => now - t < 900), now];
      if (presses.length >= 3) { presses = []; setChromeHidden(h => !h); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  useEffect(() => {
    document.body.dataset.chrome = chromeHidden ? 'hidden' : '';
    ss.set('reco:chrome-hidden', chromeHidden ? '1' : '0');
  }, [chromeHidden]);

  // R = restart: vuelve a la portada (Daniel, 26/11), salvo escribiendo en un campo
  useEffect(() => {
    const onKey = e => {
      const k = e.key.toLowerCase();
      if ((k !== 'r' && k !== 'a') || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target.closest?.('input, textarea, [contenteditable="true"]')) return;
      replayTimers.current.forEach(clearTimeout);
      setExiting(false);
      if (k === 'r') { setReplay(0); setScreen('start'); return; }
      setReplay(n => n + 1); setScreen('score');
      replayTimers.current = [
        setTimeout(() => setExiting(true), 700),
        setTimeout(() => setScreen('reco'), 700 + EXIT_MS),
      ];
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  function startRun(key = zoneKey) {
    setZoneKey(key);
    replayTimers.current.forEach(clearTimeout); setReplay(0);
    setExiting(false);
    setScreen('score');
  }

  return (
    <>
      <DeviceFrame>
        <div className={styles.stage}>
          {screen === 'start' && <StartScreen onStart={() => startRun()} club={!neutral} />}
          {/* todas: el score de producción (Figma 1122:3291: punto del color del rango; Daniel, 26/11). 'dallas' = el de antes */}
          {screen === 'score' && <ScoreScreen key={`${zoneKey}-${replay}`} score={score} instant={replay > 0} exiting={exiting} variant="original" exitTo={exploration?.exitTo} shrinkTo={exploration?.shrinkTo} keepZone={exploration?.keepZone} curve={path === 'curve'}
            backdrop={(stripesOn || headerEarly) ? <>
              {stripesOn && <Stripes mode={bgMode} color={stripeColor} enter={bgIn} at={replay > 0 ? 0.05 : 2} offset={exploration?.offset ?? 0} glow={bgGlow === 'yes'} />}
              {/* la 13: "DEHYDRATED" y la línea salen al asentarse el número (~330 ms del viaje de 550), aún en el score */}
              {headerEarly && exiting && <QuartersHeaderLabel score={score} delay={0.33} />}
            </> : null} />}
          {screen === 'reco'  && (exploration?.reco === 'full-bottle'
            ? <RecoFullBottle key={zoneKey} score={score} />
            : exploration?.reco === 'shrink'
            ? <RecoShrink key={zoneKey} score={score} shrinkTo={exploration.shrinkTo} />
            : exploration?.reco === 'timeline'
            ? <RecoTimeline key={`${zoneKey}-${revealMode}-${popMode}-${plateOz}-${bgMode}-${bgIn}-${bgAt}-${idleMode}-${bgFlow}-${bgGlow}`} score={score} idle={idleMode} bg={bgMode} bgIn={bgIn} bgAt={bgAt === 'label' ? recoBgAt : bgAt} bgFlow={bgFlow} bgGlow={bgGlow} mode={revealMode} pop={popMode} plateOz={plateOz === 'yes'} />
            : exploration?.reco === 'level'
            ? <RecoLevel key={`${explo}-${zoneKey}-${revealMode}-${popMode}-${whenMode}-${waterMode}-${bgMode}-${bgIn}-${bgAt}-${idleMode}-${bgFlow}-${bgGlow}`} score={score} idle={idleMode} bg={bgMode} bgIn={bgIn} bgAt={bgAt === 'label' ? recoBgAt : bgAt} bgFlow={bgFlow} bgGlow={bgGlow} mode={revealMode} pop={popMode} when={whenMode} water={exploration.water ?? waterMode} />
            : exploration?.reco === 'quarters'
            ? <RecoQuarters labelIn={labelIn} qInset={qInset} key={`${zoneKey}-${labelIn}-${quartersFrom}-${qInset}-${bgMode}-${bgIn}-${bgAt}-${idleMode}-${bgFlow}-${bgGlow}`} score={score} idle={idleMode} bg={bgMode} bgIn={bgIn} bgAt={bgAt === 'label' ? recoBgAt : bgAt} bgFlow={bgFlow} bgGlow={bgGlow} mode="image" pop="spring" quartersFrom={quartersFrom} when="none" />
            : exploration?.reco === 'reveal'
            ? <RecoReveal key={`${zoneKey}-${revealMode}-${popMode}-${plateOz}`} score={score} mode={revealMode} pop={popMode} plateOz={plateOz === 'yes'} />
            : exploration?.reco === 'split'
            ? <RecoSplit key={zoneKey} score={score} />
            : exploration?.reco === 'spiral'
            ? <RecoSpiral key={zoneKey} score={score} />
            : exploration?.reco === 'morph'
            ? <RecoMorph key={`${zoneKey}-${idleMode}`} score={score} idle={idleMode} />
            : exploration?.reco === 'outline'
            ? <RecoOutline key={zoneKey} score={score} />
            : exploration?.reco === 'mix'
            ? <RecoMix key={zoneKey} score={score} />
            : neutral
              ? <RecoNeutral key={`${zoneKey}-${graphic}`} score={score} graphic={graphic} />
              : <RecommendationScreen score={score} />)}
          {/* 9: el punto del score que dibuja la botella, por encima de las dos pantallas (arranca al salir del score) */}
          {(exploration?.reco === 'morph' || exploration?.reco === 'split') && (exiting || screen === 'reco') && (
            <ZoneTrace key={`trace-${zoneKey}-${replay}`} score={score} {...exploration.trace} color={getZoneIndex(score) === 1 ? '#FFD952' : ZONES[getZoneIndex(score)].color} />
          )}

          {/* El logo es fijo: se mantiene igual entre pantallas y no entra con ninguna
              animación — es la marca de la unidad, no parte del contenido. */}
          {screen !== 'start' && (
            <div className={styles.logo}><LogoKamleon width={180} height={33} /></div>
          )}

          {/* Vive fuera de las pantallas: es el mismo contador de principio a fin. */}
          {screen !== 'start' && timer === 'on' && (
            <Countdown
              key={`cd-${zoneKey}`}
              seconds={TOTAL_SECONDS}
              onTick={handleTick}
              onFinish={() => { setExiting(false); setScreen('start'); }}
            />
          )}
        </div>
      </DeviceFrame>

      {/* Mismo botón y mismo sitio que el "‹ Scrapp" del microsite (hub/Hub.module.css .back) */}
      {BACK && <a className={styles.back} href={BACK.href}>‹ {BACK.label}</a>}

      {/* Exploraciones (solo con EXPLORE): el menú ☰ del microsite (ItemMenu, como en Look & feel; 26/11) y el engranaje; cada fila con su autor, como en Look & feel (26/11) */}
      {EXPLORE && (
        <div style={{ position: 'fixed', top: MENU_TOP, left: 20, zIndex: 110 }}   /* por encima del menú de rangos (100) al abrirse */>
          <ItemMenu entry={{ id: 're', title: 'Recommendation Engine', items: EXPLORATIONS.map(o => ({ id: o.value, label: o.label, author: o.author })) }}
            item={{ id: explo }} onSelect={setExplo} />
        </div>
      )}
      {EXPLORE && (
        <TweakPanel title={`${EXPLORATIONS.find(o => o.value === explo)?.label} · ${EXPLORATIONS.find(o => o.value === explo)?.name}`} groups={[
          // el rango del score, aquí dentro (26/11) en vez del menú suelto de arriba a la izquierda: elegir uno lanza otra
          // pasada (score → recomendación) con ese rango. Volver a la portada: tecla R
          { id: 'range', label: 'Rango', value: zoneKey, onChange: startRun, options: ZONES.map(z => ({ value: z.key, label: z.short })) },
          // la 13 ya no los tiene (27/11): Desvelado fijo en Imagen y Pulso fijo en Muelle
          ...(['reveal', 'timeline', 'level'].includes(exploration?.reco) ? [{ id: 'reveal', label: 'Desvelado', value: revealMode, onChange: setRevealMode, options: [
            { value: 'ghost', label: 'Blanco 3D' }, { value: 'image', label: 'Imagen' },
          ] }, { id: 'pop', label: 'Pulso', value: popMode, onChange: v => { setPopMode(v); ss.set('reco:pop', v); }, options: [
            { value: 'one', label: 'Un rebote' }, { value: 'spring', label: 'Muelle' },
          ] }, ...(['quarters', 'level'].includes(exploration?.reco) ? [] : [{ id: 'plateoz', label: 'Letrero de oz en la placa', value: plateOz, onChange: v => { setPlateOz(v); ss.set('reco:plateoz', v); }, options: [
            { value: 'no', label: 'No' }, { value: 'yes', label: 'Sí' },
          ] }])] : []),
          // 13 (27/11): Desvelado = Imagen, Pulso = Muelle y sin "in the next 30 min", fijos en el RecoQuarters de arriba
          ...(exploration?.reco === 'quarters' ? [{ id: 'quarters', label: 'Cuartos que se llenan', value: quartersFrom, onChange: v => { setQuartersFrom(v); ss.set('reco:quarters', v); }, options: [
            { value: 'bottom', label: 'Los de abajo' }, { value: 'top', label: 'Los de arriba' },
          ] }, { id: 'labelin', label: 'Entrada del Dehydrated', value: labelIn, onChange: v => { setLabelIn(v); ss.set('reco:labelin', v); }, options: [
            { value: 'push', label: 'Late y sube' }, { value: 'fade', label: 'Fundido' },
          ] }, { id: 'qinset', label: 'Botella 2', value: qInset, onChange: v => { setQInset(v); ss.set('reco:qinset', v); }, options: [
            { value: 'gapTint', label: 'Borde' }, { value: 'flush', label: 'Pegado' },
          ] }] : []),
          // la 9 (27/11): solo la botella en reposo (sus franjas van fijas)
          ...(exploration?.reco === 'morph' ? [{ id: 'idle', label: 'Botella en reposo', value: idleMode, onChange: v => { setIdleMode(v); ss.set('reco:idle', v); }, options: [
            { value: 'floatSheen', label: 'Flotar + brillo' }, { value: 'parallax', label: 'Paralaje' },
            { value: 'glow', label: 'El halo respira' }, { value: 'still', label: 'Quieta' },
          ] }] : []),
          ...(['quarters', 'timeline', 'level'].includes(exploration?.reco) ? [{ id: 'bg', label: 'Fondo', value: bgMode, onChange: v => { setBgMode(v); ss.set('reco:bg', v); }, options: [
            { value: 'bottle', label: 'B · Tras la botella' }, { value: 'all', label: 'A · Todo' },
            { value: 'thin', label: 'C · Finas del rango' }, { value: 'none', label: 'Sin fondo' },
          ] }, { id: 'bgin', label: 'Entrada de las franjas', value: bgIn, onChange: v => { setBgIn(v); ss.set('reco:bgin', v); }, options: [
            { value: 'spring', label: 'Barrido con rebote' }, { value: 'fade', label: 'Fundido' },
          ] }, { id: 'bgat', label: 'Cuándo entran las franjas', value: bgAt, onChange: v => { setBgAt(v); ss.set('reco:bgat', v); }, options: [
            { value: 'flash', label: 'Con el destello' }, { value: 'early', label: 'Antes de la botella' },
            { value: 'label', label: 'Con el "Dehydrated"' },
          ] }, { id: 'bgflow', label: 'Franjas en movimiento', value: bgFlow, onChange: v => { setBgFlow(v); ss.set('reco:bgflow', v); }, options: [
            { value: 'still', label: 'Quietas' }, { value: 'loop', label: 'En loop (de anchas a finas)' },
          ] }, { id: 'bgglow', label: 'Resplandor bajo las anchas', value: bgGlow, onChange: v => { setBgGlow(v); ss.set('reco:bgglow', v); }, options: [
            { value: 'yes', label: 'Sí' }, { value: 'no', label: 'No' },
          ] }, { id: 'idle', label: 'Botella en reposo', value: idleMode, onChange: v => { setIdleMode(v); ss.set('reco:idle', v); }, options: [
            { value: 'floatSheen', label: 'Flotar + brillo' }, { value: 'parallax', label: 'Paralaje' },
            { value: 'glow', label: 'El halo respira' }, { value: 'still', label: 'Quieta' },
          ] }] : []),
          ...(exploration?.reco === 'level' && !exploration.water ? [{ id: 'water', label: 'Agua', value: waterMode, onChange: v => { setWaterMode(v); ss.set('reco:water', v); }, options: [
            { value: 'white', label: 'A · Blanca' }, { value: 'line', label: 'B · Solo superficie' },
            { value: 'dim', label: 'C · Se apaga' }, { value: 'color', label: 'Color del rango' },
          ] }] : []),
          // la 13 ya no lo tiene (27/11): sin "in the next 30 min"
          ...(exploration?.reco === 'level' ? [{ id: 'when', label: '"In the next 30 min"', value: whenMode, onChange: v => { setWhenMode(v); ss.set('reco:when', v); }, options: [
            { value: 'below', label: 'Más abajo' }, { value: 'none', label: 'Sin él' },
          ] }] : []),
          { id: 'path', label: 'Trayectoria del score', value: path, onChange: v => { setPath(v); ss.set('reco:path', v); }, options: [
            { value: 'straight', label: 'Recta' }, { value: 'curve', label: 'Curva' },
          ] },
          { id: 'timer', label: 'Contador', value: timer, onChange: setTimer, options: [
            { value: 'on', label: 'Sí (12 s)' }, { value: 'off', label: 'No: se queda' }] },
        ]} />
      )}

      {/* Control de la demo: no se ve en la pantalla de la unidad, es para quien presenta.
          Con el botón de volver arriba, baja para no taparlo (igual que el menú del visor). */}
      {!EXPLORE && screen !== 'start' && (
        <RangeMenu value={zoneKey} onChange={startRun} onRestart={() => setScreen('start')} top={BACK ? 72 : undefined} />
      )}
    </>
  );
}
