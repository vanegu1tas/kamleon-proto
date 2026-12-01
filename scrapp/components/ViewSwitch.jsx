import styles from './ViewSwitch.module.css';

/**
 * Switch de dos vistas abajo al centro (andamiaje del microsite, Daniel 23/11): en Look & feel,
 * "Moodboard | Pantallas clave". Solo se ve en el moodboard: al elegir Pantallas clave, en su sitio salen las
 * pestañas de pantallas (ScreenTabs) con una X al principio que vuelve aquí. Si un día hay más diapositivas de
 * concepto, irán dentro de Moodboard.
 *
 *   <ViewSwitch value={view} onChange={setView} options={[{ value: 'moodboard', label: 'Moodboard' }, …]} />
 */
export default function ViewSwitch({ value, onChange, options }) {
  return (
    <nav className={styles.switch} aria-label="Vista">
      {options.map(o => (
        <button
          key={o.value}
          className={`${styles.opt} ${o.value === value ? styles.active : ''}`}
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </nav>
  );
}
