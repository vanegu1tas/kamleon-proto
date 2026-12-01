import { useEffect, useRef } from 'react';

/**
 * Agua lenta detrás del vidrio (Home de la C, idea 2; Daniel, 25/11): cáusticas de agua casi negras con reflejos en
 * el turquesa de Kamleon que se mueven muy despacio, solo en el óvalo del halo. Las tarjetas de vidrio de la C
 * quedan como si estuvieran sobre agua. WebGL, un solo shader a pantalla completa (en Qt: ShaderEffect).
 */
const W = 1280, H = 800;
const VS = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;
const FS = `precision mediump float;
uniform float t; uniform vec2 res; uniform vec4 oval;
// cáusticas clásicas por iteración (patrón de agua tileable), muy lentas
float caustic(vec2 uv, float time){
  vec2 p = mod(uv * 6.2831, 6.2831) - 250.0;
  vec2 i = p; float c = 1.0; float inten = 0.005;
  for (int n = 0; n < 4; n++) {
    float tt = time * (1.0 - (3.5 / float(n + 1)));
    i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
    c += 1.0 / length(vec2(p.x / (sin(i.x + tt) / inten), p.y / (cos(i.y + tt) / inten)));
  }
  c /= 4.0;
  c = 1.17 - pow(c, 1.4);
  return pow(abs(c), 8.0);
}
void main(){
  vec2 uv = gl_FragCoord.xy / res;
  vec2 q = vec2(uv.x * res.x / res.y, uv.y) * 0.55;
  float c = caustic(q, t * 0.12);
  // óvalo del halo (50 % / 46 % desde arriba), se apaga hacia los bordes
  vec2 e = (uv - oval.xy) / oval.zw;
  float m = clamp(1.0 - dot(e, e), 0.0, 1.0);
  m = m * m;
  vec3 turq = vec3(0.184, 0.835, 0.796);
  float a = clamp(c, 0.0, 1.0) * m * 0.22;
  gl_FragColor = vec4(turq * a, a);
}`;

// w/h: tamaño del lienzo; oval: centro (x, y desde abajo) y radios del óvalo, en fracción del lienzo.
// Por defecto, la pantalla de 1280×800 con el óvalo del halo; el moodboard lo pone sobre su halo (25/11).
export default function WaterC({ w = W, h = H, oval = [0.5, 0.54, 0.48, 0.58], style }) {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current;
    const gl = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true });
    if (!gl) return;
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    cv.width = w * dpr; cv.height = h * dpr;
    gl.viewport(0, 0, cv.width, cv.height);
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(pr)); return; }
    gl.useProgram(pr);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uT = gl.getUniformLocation(pr, 't'); gl.uniform2f(gl.getUniformLocation(pr, 'res'), cv.width, cv.height);
    gl.uniform4f(gl.getUniformLocation(pr, 'oval'), ...oval);
    const t0 = performance.now(); let raf;
    const draw = now => { raf = requestAnimationFrame(draw); gl.uniform1f(uT, (now - t0) / 1000); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [w, h, oval.join()]);   // eslint-disable-line react-hooks/exhaustive-deps
  return <canvas ref={ref} aria-hidden="true" style={{ position: 'absolute', inset: 0, width: w, height: h, zIndex: -1, pointerEvents: 'none', ...style }} />;
}
