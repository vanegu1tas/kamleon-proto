import styles from './ScreenTabs.module.css';

/**
 * Pestañas de pantallas debajo del dispositivo (andamiaje del microsite, no producto). 17/11.
 * Para exploraciones con varias pantallas (Look & feel): se elige la pantalla aquí y el engranaje
 * solo enseña las opciones de esa pantalla.
 *
 *   <ScreenTabs value={screen} onChange={setScreen} options={[{ value: 'score', label: 'Score' }, …]} />
 * Con onCompare, al final va el botón "Comparar con hoy" (CompareToday), separado de las pestañas.
 * Con onClose, al principio va una X que vuelve al moodboard (Look & feel, Daniel 23/11: el switch Moodboard |
 * Pantallas clave se convierte en esta X al entrar en las pantallas).
 */
export default function ScreenTabs({ value, onChange, options, comparing = false, onCompare, onClose }) {
  return (
    <nav className={styles.tabs} aria-label="Pantallas">
      {onClose && (
        <>
          <button className={`${styles.tab} ${styles.close}`} onClick={onClose} aria-label="Volver al moodboard" title="Volver al moodboard">
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
          </button>
          <span className={styles.sep} aria-hidden="true" />
        </>
      )}
      {options.map(o => (
        <button
          key={o.value}
          className={`${styles.tab} ${o.value === value ? styles.active : ''}`}
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
      {onCompare && (
        <>
          <span className={styles.sep} aria-hidden="true" />
          <button className={`${styles.tab} ${comparing ? styles.compareOn : ''}`} aria-pressed={comparing} onClick={onCompare}>
            {comparing ? 'Cerrar comparación' : 'Comparar con hoy'}
          </button>
        </>
      )}
    </nav>
  );
}
