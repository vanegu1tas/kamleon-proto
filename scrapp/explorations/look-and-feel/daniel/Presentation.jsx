import { useCallback, useEffect, useRef, useState } from 'react';
// (30/11) A y C fuera de la presentación, comentadas para no perderlas: para volver, descomentar estos dos imports y
// sus dos líneas en DIRS
// import LookA from './a/DirectionA';
// import LookC from './c/DirectionC';
import LookE from './e/DirectionE';
import { darken } from './c/darken';
import { TodayScreen } from '../../../components/CompareToday';
import deviceImg from '../../../assets/device-frame.png';
import MoodboardOptionA from './presentacion/MoodboardOptionA';
import HomeOptionA from './presentacion/HomeOptionA';
import PinOptionA from './presentacion/PinOptionA';
import ScoreOptionA from './presentacion/ScoreOptionA';
import MoodboardOptionB from './presentacion/MoodboardOptionB';
import HomeOptionB from './presentacion/HomeOptionB';
import PinOptionB from './presentacion/PinOptionB';
import ScoreOptionB from './presentacion/ScoreOptionB';
import styles from './Presentation.module.css';

/**
 * Presentación del Look & feel (Daniel, 25/11). Un recorrido cerrado para presentar: por cada dirección (A, C, E; la B
 * no va) su moodboard y tres pantallas clave (Home, PIN, Score), con los valores que cada dirección tiene por defecto.
 * Sin engranaje ni pestañas: no se puede llegar a nada que no esté aquí.
 *
 *   ↑ / ↓          dirección anterior / siguiente (siempre entra por su moodboard), en bucle
 *   → / clic / ␣   siguiente lámina (al acabar el Score pasa al moodboard de la siguiente dirección); en el PIN el clic
 *                  no avanza: se pulsan los números hasta el "Welcome"
 *   ←              lámina anterior
 *   C              comparar con hoy (en las pantallas): la pantalla actual de la scrapp al lado
 *   F              pantalla completa
 *
 * Los botones (comparar y pantalla completa) salen arriba a la derecha al mover el ratón y se esconden a los 2 s.
 * Las pantallas van dentro del marco del dispositivo (como en las pantallas clave del hub; Daniel, 25/11); los
 * moodboards ocupan la lámina entera; al comparar, las dos pantallas lado a lado sin marco.
 * Cada lámina se monta de cero al entrar, para que las animaciones (la ola, el score contando) empiecen siempre.
 */
const DIRS = [
  // (30/11) fuera de la presentación (siguen en Look & feel, en sus propias rutas):
  // { id: 'a', label: 'A · Kamleon evolucionado', Look: LookA, bg: () => 'linear-gradient(180deg, #2E2E2E 0 50%, #121212 50% 100%)' },
  // { id: 'c', label: 'C · Calma', Look: LookC, bg: () => darken('#121110', readCDark() / 100) },
  { id: 'e', label: 'E · Inmersiva', Look: LookE, bg: () => '#000' },
  // solo el moodboard, tal cual del Figma (Scrapp explorations, sección "Option A", frame 2160:17571; Daniel, 27/11)
  // las manchas grises del fondo se mueven despacio (Daniel, 27/11)
  // pantallas clave: las de su Figma, a 1280×800 (27/11: Home, PIN y Score)
  { id: 'option-a', label: 'Opción N', bg: () => '#000', board: () => <MoodboardOptionA />,
    screens: { home: () => <HomeOptionA />, pin: () => <PinOptionA />, score: () => <ScoreOptionA /> } },
  // otro moodboard (Figma Scrapp explorations, sección "Option B", frame 2160:18078; Daniel, 27/11), en su proporción 16:10;
  // el turquesa se mueve como el fondo del login de la webapp; pantallas clave: las de su Figma, a 1280×800
  { id: 'option-b', label: 'Opción B', bg: () => '#000', board: () => <MoodboardOptionB />,
    screens: { home: () => <HomeOptionB />, pin: () => <PinOptionB />, score: () => <ScoreOptionB /> } },
];
const SLIDES = [
  { id: 'moodboard', label: 'Moodboard' },
  { id: 'home', label: 'Home' },
  { id: 'pin', label: 'PIN' },
  { id: 'score', label: 'Score' },
];
// las láminas de cada dirección (las que solo traen moodboard, solo esa)
const slidesOf = d => (DIRS[d].slides ? SLIDES.filter(x => DIRS[d].slides.includes(x.id)) : SLIDES);
// el gris de la C lo guarda su engranaje (DirectionC, DARK_KEY)
function readCDark() { try { return Number(localStorage.getItem('look-and-feel:c:dark')) || 0; } catch { return 0; } }

// pantalla de una dirección que trae las suyas (sin Look): screens[id]
const ScreenOf = ({ dir, id }) => dir.screens[id]?.() ?? null;

const POS_KEY = 'look-and-feel:presentation';
const CMP_KEY = 'look-and-feel:presentation:compare';
const load = (k, d) => { try { const v = sessionStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } };
const save = (k, v) => { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch { /* sin almacenamiento */ } };

const GAP = 64, CAPTION = 36;

function useViewport() {
  const [vp, setVp] = useState({ w: window.innerWidth, h: window.innerHeight, full: !!document.fullscreenElement });
  useEffect(() => {
    const on = () => setVp({ w: window.innerWidth, h: window.innerHeight, full: !!document.fullscreenElement });
    window.addEventListener('resize', on);
    document.addEventListener('fullscreenchange', on);
    return () => { window.removeEventListener('resize', on); document.removeEventListener('fullscreenchange', on); };
  }, []);
  return vp;
}

// controles que salen al mover el ratón y se esconden solos
function useIdle(ms = 2000) {
  const [awake, setAwake] = useState(false);
  const t = useRef(0);
  const poke = useCallback(() => { setAwake(true); clearTimeout(t.current); t.current = setTimeout(() => setAwake(false), ms); }, [ms]);
  useEffect(() => { window.addEventListener('mousemove', poke); return () => { window.removeEventListener('mousemove', poke); clearTimeout(t.current); }; }, [poke]);
  return [awake, poke];
}

export default function Presentation() {
  const [pos, setPos] = useState(() => load(POS_KEY, { d: 0, s: 0 }));
  const [compare, setCompare] = useState(() => load(CMP_KEY, false));
  const { w, h, full } = useViewport();
  const [awake, poke] = useIdle();
  useEffect(() => save(POS_KEY, pos), [pos]);
  useEffect(() => save(CMP_KEY, compare), [compare]);

  const dir = DIRS[pos.d] ?? DIRS[0], slides = slidesOf(DIRS[pos.d] ? pos.d : 0), slide = slides[pos.s] ?? slides[0];
  const isBoard = slide.id === 'moodboard';
  const comparing = compare && !isBoard;

  const next = useCallback(() => setPos(({ d, s }) => (s < slidesOf(d).length - 1 ? { d, s: s + 1 } : { d: (d + 1) % DIRS.length, s: 0 })), []);
  const prev = useCallback(() => setPos(({ d, s }) => { if (s > 0) return { d, s: s - 1 }; const pd = (d - 1 + DIRS.length) % DIRS.length; return { d: pd, s: slidesOf(pd).length - 1 }; }), []);
  const toDir = useCallback(step => setPos(({ d }) => ({ d: (d + step + DIRS.length) % DIRS.length, s: 0 })), []);
  const toggleFull = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen());

  // teclado en fase de captura: las flechas no llegan a las del hub (que cambian de item)
  useEffect(() => {
    const onKey = e => {
      if (e.target.closest?.('input, select, textarea, [contenteditable]') || e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key;
      const act = {
        ArrowUp: () => toDir(-1), ArrowDown: () => toDir(1),
        ArrowRight: next, ' ': next, PageDown: next, ArrowLeft: prev, PageUp: prev,
        c: () => setCompare(v => !v), C: () => setCompare(v => !v),
        f: toggleFull, F: toggleFull,
      }[k];
      if (!act) return;
      e.preventDefault(); e.stopImmediatePropagation();
      act();
      if (k === 'c' || k === 'C') poke();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [next, prev, toDir, poke]);

  // tamaño: la lámina (1920×1080) o la pantalla (1280×800), o las dos pantallas al comparar, cabiendo en la ventana
  // las láminas son 1920×1080 salvo que la dirección diga otra cosa (boardSize; desde el 30/11 todas van a 1920×1080)
  const [BW, BH] = dir.boardSize ?? [1920, 1080];
  const W = isBoard ? BW : comparing ? 1280 * 2 : 1280;
  const H = isBoard ? BH : 800;
  const availW = full ? w : w - 160, availH = full ? h : h - 200;
  // al comparar, aire a los lados (Daniel, 25/11: las pantallas iban pegadas al borde): un 7 % del ancho por lado
  const side = Math.round(w * 0.07);
  const scale = comparing
    ? Math.min((availW - 2 * side - GAP) / W, (availH - CAPTION - 2 * side * 0.5) / H)
    : Math.min(availW / W, availH / H);

  const Look = dir.Look;
  const key = `${dir.id}-${slide.id}`;
  const frame = (children, caption) => (
    <figure className={styles.pane}>
      {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
      <div className={`${styles.window} ${full && !comparing ? styles.windowFull : ''}`} style={{ width: (isBoard ? BW : 1280) * scale, height: H * scale }}>
        <div className={styles.canvas} style={{ width: isBoard ? BW : 1280, height: H, transform: `scale(${scale})` }}>{children}</div>
      </div>
    </figure>
  );

  // marco del dispositivo (assets/device-frame.png, 1920×1391; el hueco de la pantalla medido en DeviceFrame.module.css)
  const devW = Math.min(availW * (full ? 0.92 : 1), availH * (full ? 0.92 : 1) * (1920 / 1391));
  const hole = { l: 0.0516 * devW, t: 0.0554 * devW * (1391 / 1920), w: 0.8979 * devW, h: 0.8066 * devW * (1391 / 1920) };
  const devScale = Math.min(hole.w / 1280, hole.h / 800);
  const device = children => (
    <div className={styles.device} style={{ width: devW, height: devW * (1391 / 1920) }}>
      <div className={styles.hole} style={{ left: hole.l, top: hole.t, width: hole.w, height: hole.h }}>
        <div className={styles.canvas} style={{ width: 1280, height: 800, left: (hole.w - 1280 * devScale) / 2, top: (hole.h - 800 * devScale) / 2, transform: `scale(${devScale})` }}>{children}</div>
      </div>
      <img className={styles.deviceImg} src={deviceImg} alt="" draggable={false} />
    </div>
  );

  return (
    <div
      className={`${styles.stage} ${full ? styles.full : ''}`}
      style={full ? { background: isBoard ? dir.bg() : '#111' } : undefined}
      // en el PIN el clic es para los botones del teclado (hasta el "Welcome"); se avanza con → (Daniel, 27/11)
      onClickCapture={e => { if (e.target.closest('[data-ctl]') || slide.id === 'pin') return; e.preventDefault(); e.stopPropagation(); next(); }}
    >
      {isBoard || comparing ? (
        <div className={styles.row} style={{ gap: comparing ? GAP : 0 }}>
          {comparing && frame(<TodayScreen key={`hoy-${key}`} screen={slide.id} />, 'Hoy')}
          {frame(dir.board && isBoard ? dir.board() : dir.screens ? <ScreenOf key={key} dir={dir} id={slide.id} /> : <Look key={key} present={slide.id} />, comparing ? dir.label : null)}
        </div>
      ) : device(dir.screens ? <ScreenOf key={key} dir={dir} id={slide.id} /> : <Look key={key} present={slide.id} />)}

      <div className={`${styles.meta} ${awake ? styles.on : ''}`}>
        <span>{dir.label}</span><span className={styles.sep}>·</span><span>{slide.label}</span>
        <span className={styles.count}>{slides.indexOf(slide) + 1} / {slides.length}</span>
      </div>

      <div className={`${styles.ctl} ${awake ? styles.on : ''}`} data-ctl>
        {!isBoard && (
          <button className={`${styles.btn} ${compare ? styles.btnOn : ''}`} onClick={() => setCompare(v => !v)} aria-pressed={compare} title="Comparar con hoy (C)">
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 6h11m0 0-3-3m3 3-3 3M15 12H4m0 0 3-3m-3 3 3 3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        )}
        <button className={styles.btn} onClick={toggleFull} title={full ? 'Salir de pantalla completa (F)' : 'Pantalla completa (F)'}>
          <svg width="16" height="16" viewBox="0 0 14 14" aria-hidden="true">{full
            ? <path d="M5 1.5V5H1.5M12.5 5H9V1.5M9 12.5V9h3.5M1.5 9H5v3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            : <path d="M1.5 5V1.5H5M9 1.5h3.5V5M12.5 9v3.5H9M5 12.5H1.5V9" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />}</svg>
        </button>
      </div>
    </div>
  );
}
