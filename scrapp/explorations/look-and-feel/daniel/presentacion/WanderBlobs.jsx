import { useEffect, useRef } from 'react';

/**
 * Manchas grises difuminadas que se pasean (Option A; Daniel, 27/11). Cada mancha es un "Background+Blur" de Figma con su
 * matriz relativa al frame, y se pasea por toda la superficie con su propio rumbo; al acercarse a otra se apartan con
 * un empuje suave (nunca se chocan) y si se sale demasiado por un borde, vuelve.
 *   blobs: [{ w, h, op, r, m: [a, b, c, d, e, f] }] · blur: px de CSS (≈ la mitad del layer blur de Figma)
 *   speed: px/s de crucero · keep: aire mínimo entre manchas · pad: cuánto pueden salirse por los bordes
 */
export default function WanderBlobs({ blobs, width, height, blur, speed, keep, pad, color = '#3D3D3D' }) {
  const refs = useRef([]);
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    // centro y radio de choque de cada mancha (su lado corto: con el desenfoque se ve redonda)
    const body = blobs.map(b => {
      const [a, bb, c, d, e, f] = b.m;
      return { x: a * b.w / 2 + c * b.h / 2 + e, y: bb * b.w / 2 + d * b.h / 2 + f, r: Math.min(b.w, b.h) * 0.42 };
    });
    const st = body.map((b, i) => ({ x: b.x, y: b.y, vx: 0, vy: 0, ph: i * 1.7, f1: 0.07 + i * 0.013, f2: 0.031 + i * 0.007 }));
    let raf, last = performance.now(), t = Math.random() * 100;
    const tick = now => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
      st.forEach((s, i) => {
        // rumbo que gira despacio: dos senos por mancha, nunca iguales
        const ang = s.ph + Math.sin(t * s.f1 + i) * 2.2 + Math.sin(t * s.f2 * 1.3 + i * 3) * 1.6 + t * 0.05;
        let ax = (Math.cos(ang) * speed - s.vx) * 0.6, ay = (Math.sin(ang) * speed - s.vy) * 0.6;
        st.forEach((o, j) => {
          if (i === j) return;
          const dx = s.x - o.x, dy = s.y - o.y, dist = Math.hypot(dx, dy) || 1;
          const min = (body[i].r + body[j].r + keep) * 1.35;
          if (dist < min) { const k = ((min - dist) / min) ** 2 * speed * 14; ax += dx / dist * k; ay += dy / dist * k; }
        });
        if (s.x < -pad) ax += (-pad - s.x) * 0.5; if (s.x > width + pad) ax -= (s.x - width - pad) * 0.5;
        if (s.y < -pad) ay += (-pad - s.y) * 0.5; if (s.y > height + pad) ay -= (s.y - height - pad) * 0.5;
        s.vx += ax * dt; s.vy += ay * dt;
        const v = Math.hypot(s.vx, s.vy), max = speed * 2.2;
        if (v > max) { s.vx *= max / v; s.vy *= max / v; }
        s.x += s.vx * dt; s.y += s.vy * dt;
        const el = refs.current[i];
        if (el) el.style.transform = `translate(${(s.x - body[i].x).toFixed(1)}px, ${(s.y - body[i].y).toFixed(1)}px)`;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [blobs, width, height, speed, keep, pad]);

  return blobs.map((b, i) => (
    <div key={i} ref={el => { refs.current[i] = el; }} style={{ position: 'absolute', inset: 0, willChange: 'transform', pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', background: color, filter: `blur(${blur}px)`, width: b.w, height: b.h, opacity: b.op, borderRadius: b.r, transform: `matrix(${b.m.join(',')})` }} />
    </div>
  ));
}
