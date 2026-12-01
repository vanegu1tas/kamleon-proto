import styles from './LoginGlows.module.css';

/**
 * El fondo que se mueve del login de la webapp (LoginBackground): dos manchas turquesa muy difuminadas que cruzan en
 * diagonal, de arriba a la izquierda a abajo a la derecha, apareciendo y desvaneciéndose, en bucle de 21 s; la segunda
 * unos segundos por detrás. Se pinta a 1920×1200 (el login × 4/3) y se escala al ancho que se le pida (misma
 * proporción 16:10). strength: la fuerza (a tope tapa lo de encima; Opción B, Daniel 27/11: 0,45).
 */
export default function LoginGlows({ width = 1920, strength = 0.45 }) {
  return (
    <div className={styles.glows} style={{ opacity: strength, transform: `scale(${width / 1920})` }}>
      <div className={`${styles.blob} ${styles.blob1}`} />
      <div className={`${styles.blob} ${styles.blob2}`} />
    </div>
  );
}
