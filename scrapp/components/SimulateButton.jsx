import styles from './SimulateButton.module.css';

// Affordance de desarrollo: dispara eventos que en el dispositivo real
// vienen del hardware (sensor RFID, cámara QR, sensor de flujo).
// Se distingue visualmente de la UI real del end user (naranja + borde punteado).
// ?nosim (20/11): sin el botón, para capturas de slides (no es UI real)
const NOSIM = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('nosim');

export default function SimulateButton({ label, onClick }) {
  if (NOSIM) return null;
  return (
    <button className={styles.button} onClick={onClick}>
      <span className={styles.tag}>SIM</span>
      {label}
    </button>
  );
}
