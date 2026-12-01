import { useEffect, useState } from 'react';

/**
 * La cuenta atrás de los Score de sus Figma (Opciones N y B; Daniel, 27/11): el anillo gris que se vacía y el número,
 * de 8 a 0 (el anillo, como en el Figma, es lo que queda de 9 s). style: dónde va (left/top de la caja de 54 px).
 */
const FROM = 8, TOTAL = 9, R = 22, L = 2 * Math.PI * R;

export default function Countdown({ style }) {
  const [left, setLeft] = useState(FROM);
  useEffect(() => { const iv = setInterval(() => setLeft(v => Math.max(0, v - 1)), 1000); return () => clearInterval(iv); }, []);
  return (
    <div style={{ position: 'absolute', width: 54, height: 54, display: 'grid', placeItems: 'center', fontFamily: 'var(--font-family-primary)', color: '#fff', ...style }}>
      <svg width="54" height="54" viewBox="0 0 54 54" aria-hidden="true" style={{ position: 'absolute', inset: 0 }}>
        <circle cx="27" cy="27" r={R} fill="rgba(107, 114, 128, 0.5)" stroke="#7F7F7F" strokeWidth="1" />
        <circle cx="27" cy="27" r={R} fill="none" stroke="#7F7F7F" strokeWidth="5" strokeLinecap="round"
          strokeDasharray={`${(left / TOTAL) * L} ${L}`} transform="translate(54 0) scale(-1 1) rotate(-90 27 27)"
          style={{ transition: 'stroke-dasharray 1s linear' }} />
      </svg>
      <span style={{ position: 'relative', fontSize: 24, lineHeight: '31px' }}>{left}</span>
    </div>
  );
}
