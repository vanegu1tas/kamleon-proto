import { useEffect, useRef } from 'react';

/**
 * Moodboard de la E · v2 (feedback del 24/11: aprovechar todo el espacio, collage de piezas sueltas y que la ola de
 * puntos se vea moverse). Paso 1 (Daniel, 24/11): solo el fondo.
 * La ola es la de la imagen del moodboard anterior (moodboard/ola.png), hecha de verdad: una malla de puntos en 3D
 * vista en perspectiva, con montañas (Daniel: "que tengan profundidad, como medio montañas"). Los puntos de cerca son
 * más grandes, los de lejos se apagan; las crestas brillan. Se mueve: las montañas respiran y unas olas la recorren.
 * Es de la familia del Stage de las pantallas clave (puntos, turquesa → azul) pero no igual: allí es semitono plano.
 * Se usa en el moodboard (v2) y en la Home 'wave' (Daniel, 24/11). El canvas va a la resolución de la pantalla (hasta 2×) para que en pantalla completa salga nítido.
 */
const COLS = 170, ROWS = 70;
const VERT = `
attribute vec2 g;                 // rejilla 0..1
uniform float t; uniform float aspect; uniform float px; uniform float drop;
varying float vB; varying float vX;
float hgt(vec2 q){
  // Daniel, 24/11: montañas más bajas, que se sienta líquido y más lento. T = tiempo a 0,6×.
  float T = t*0.6;
  // las montañas se desplazan y cambian de forma como agua que se balancea (no como roca)
  vec2 c1 = vec2(0.55 + 0.35*sin(T*0.11), 2.1 + 0.25*cos(T*0.09));
  vec2 c2 = vec2(-1.7 + 0.35*cos(T*0.10), 2.5 + 0.2*sin(T*0.13));
  float w1 = 0.9 + 0.25*sin(T*0.23), w2 = 0.8 + 0.2*cos(T*0.19);
  float m = 0.55*(0.88 + 0.12*sin(T*0.31)) * exp(-(pow(q.x - c1.x, 2.0)*w1 + pow(q.y - c1.y, 2.0)*1.1));
  m += 0.38*(0.85 + 0.15*cos(T*0.27)) * exp(-(pow(q.x - c2.x, 2.0)*w2 + pow(q.y - c2.y, 2.0)*0.9));
  // oleaje: varias olas largas que se cruzan (sentidos distintos) y un rizo fino encima
  m += 0.08*sin(q.x*1.4 + q.y*0.8 - T*0.9);
  m += 0.06*sin(q.x*-1.9 + q.y*1.5 + T*0.7);
  m += 0.035*sin(q.x*0.6 - q.y*2.6 - T*1.1);
  m += 0.015*sin(q.x*4.5 + q.y*3.2 - T*1.6);
  return m;
}
void main(){
  vec2 q = vec2(mix(-4.2, 4.2, g.x), mix(0.4, 3.6, g.y));   // x a lo ancho, y = profundidad (corta: Daniel, 24/11, que no se vaya tan al fondo)
  float h = hgt(q);
  vec3 p = vec3(q.x, h - 0.75, q.y);
  // cámara un poco por encima, mirando ligeramente hacia abajo
  float a = 0.20;
  float y2 = p.y*cos(a) + p.z*sin(a);
  float z2 = -p.y*sin(a) + p.z*cos(a);
  float f = 1.25;
  gl_Position = vec4(p.x*f/aspect, y2*f - drop*z2, 0.0, z2);
  gl_PointSize = max(1.0, 14.0*px / z2);
  // luz: las crestas y la ladera que mira a cámara brillan; lo lejano y los bordes se apagan
  float e = 0.05;
  float slope = (hgt(q + vec2(0.0, e)) - h) / e;            // >0 sube alejándose: ladera de cara
  float lit = 0.18 + 0.75*smoothstep(0.0, 1.0, h) + 0.35*clamp(slope, 0.0, 1.5);
  float fog = smoothstep(4.5, 1.5, z2);
  float edge = smoothstep(0.0, 0.12, g.x) * smoothstep(1.0, 0.88, g.x) * smoothstep(1.0, 0.75, g.y);
  vB = lit * fog * edge;
  vX = (gl_Position.x / gl_Position.w) * 0.5 + 0.5 + 0.1*sin(t*0.15);
}`;
const FRAG = `
precision mediump float;
varying float vB; varying float vX;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  float a = smoothstep(0.5, 0.32, d);
  vec3 col = mix(vec3(0.10, 0.36, 0.78), vec3(0.20, 0.88, 0.80), smoothstep(0.05, 0.95, vX));
  gl_FragColor = vec4(col * vB * a, 1.0);
}`;

// drop: cuánto baja la malla en la pantalla (0,40 en la lámina; más en la Home para no tocar el texto)
export default function WaveMesh({ width = 1920, height = 1080, drop = 0.40, className = '' }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current;
    const dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1) * (document.fullscreenElement ? window.innerWidth / width : 1));
    c.width = Math.round(width * dpr); c.height = Math.round(height * dpr);
    const gl = c.getContext('webgl', { antialias: true, alpha: false });
    if (!gl) return undefined;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(prog)); return undefined; }
    gl.useProgram(prog);
    const pts = new Float32Array(COLS * ROWS * 2);
    for (let j = 0, k = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) { pts[k++] = i / (COLS - 1); pts[k++] = j / (ROWS - 1); }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, pts, gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'g');
    gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.viewport(0, 0, c.width, c.height);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);     // los puntos suman luz sobre el negro
    gl.uniform1f(gl.getUniformLocation(prog, 'aspect'), width / height);
    gl.uniform1f(gl.getUniformLocation(prog, 'px'), c.width / 1920);   // tamaño del punto relativo al ancho (en la lámina de 1920, 14 px)
    gl.uniform1f(gl.getUniformLocation(prog, 'drop'), drop);
    const uT = gl.getUniformLocation(prog, 't');
    let raf; const t0 = performance.now();
    const draw = now => {
      gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uT, (now - t0) / 1000);
      gl.drawArrays(gl.POINTS, 0, COLS * ROWS);
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [width, height, drop]);
  return <canvas ref={ref} className={className} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }} aria-hidden="true" />;
}
