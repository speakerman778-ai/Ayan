/**
 * «Локальное улучшение чёткости»: видео рисуется на холст через шейдер.
 * Это обработка на устройстве, новых деталей в картинке она не создаёт.
 *  light — адаптивная резкость; high — ещё и поджатые контуры (идея Anime4K) с увеличением до размера экрана.
 */
export type Sharpness = 'off' | 'light' | 'high';

const VERT = `#version 300 es
out vec2 uv;
void main(){ vec2 p = vec2((gl_VertexID<<1)&2, gl_VertexID&2); uv = vec2(p.x, 1.0-p.y); gl_Position = vec4(p*2.0-1.0,0,1); }`;
const FRAG = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform sampler2D t; uniform vec2 px; uniform float high;
// Бикубическая выборка: при увеличении контуры ровнее, чем при обычной линейной.
vec3 cubic(vec2 p){
  vec2 s=p/px, c=floor(s-.5)+.5, f=s-c;
  vec2 w0=f*(-.5+f*(1.-.5*f)), w1=1.+f*f*(-2.5+1.5*f), w2=f*(.5+f*(2.-1.5*f)), w3=f*f*(-.5+.5*f), w=w1+w2;
  vec2 a=(c-1.)*px, b=(c+w2/w)*px, d=(c+2.)*px;
  return (texture(t,vec2(b.x,a.y)).rgb*w.x*w0.y + texture(t,vec2(a.x,b.y)).rgb*w0.x*w.y + texture(t,b).rgb*w.x*w.y
    + texture(t,vec2(d.x,b.y)).rgb*w3.x*w.y + texture(t,vec2(b.x,d.y)).rgb*w.x*w3.y)
    / (w.x*w0.y + w0.x*w.y + w.x*w.y + w3.x*w.y + w.x*w3.y);
}
float luma(vec2 p){ return dot(texture(t,p).rgb, vec3(.299,.587,.114)); }
void main(){
  vec2 p = uv;
  if (high > .5) {
    float c=luma(p), l=luma(p-vec2(px.x,0)), r=luma(p+vec2(px.x,0)), u=luma(p-vec2(0,px.y)), d=luma(p+vec2(0,px.y));
    vec2 g = vec2(r-l, d-u);
    float curve = l+r+u+d-4.0*c, m = length(g);
    if (m > .02) p -= sign(curve) * g/m * px * .6 * smoothstep(.02, .2, abs(curve)+m*.5);
  }
  vec3 c=high > .5 ? clamp(cubic(p),0.,1.) : texture(t,p).rgb, a=texture(t,p-vec2(0,px.y)).rgb, b=texture(t,p-vec2(px.x,0)).rgb,
       d=texture(t,p+vec2(px.x,0)).rgb, e=texture(t,p+vec2(0,px.y)).rgb;
  vec3 mn=min(c,min(min(a,b),min(d,e))), mx=max(c,max(max(a,b),max(d,e)));
  vec3 w = -sqrt(clamp(min(mn,1.0-mx)/max(mx,1e-4),0.0,1.0)) / mix(7.5,5.2,high);
  o = vec4(clamp((c+(a+b+d+e)*w)/(1.0+4.0*w),0.0,1.0),1);
}`;

/** Возвращает остановку. onFail вызывается, если видеокарта или сервер видео не дают обработать кадр. */
export function startSharpen(video: HTMLVideoElement, canvas: HTMLCanvasElement, mode: 'light' | 'high', target: number, onFail: () => void): () => void {
  let stopped = false;
  let handle = 0;
  const hasFrames = 'requestVideoFrameCallback' in video;
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false });
  const fail = () => {
    if (!stopped) queueMicrotask(onFail);
    return () => {};
  };
  if (!gl) return fail();

  const program = gl.createProgram();
  const shaders = ([[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const).map(([type, code]) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, code);
    gl.compileShader(s);
    gl.attachShader(program, s);
    return s;
  });
  gl.linkProgram(program);
  shaders.forEach((s) => gl.deleteShader(s));
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return fail();
  gl.useProgram(program);
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  for (const [k, v] of [
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
  ] as const) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.uniform1f(gl.getUniformLocation(program, 'high'), mode === 'high' ? 1 : 0);
  const px = gl.getUniformLocation(program, 'px');

  const draw = () => {
    const { videoWidth: w, videoHeight: h } = video;
    if (!w || video.readyState < 2) return;
    // Без явной цели больше, чем видно на экране, не рисуем.
    const screen = (canvas.clientWidth * devicePixelRatio) / w;
    const scale = target ? Math.max(1, target / h) : mode === 'high' ? Math.min(2, Math.max(1, screen), 3840 / w) : 1;
    const W = Math.round(w * scale);
    const H = Math.round(h * scale);
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
    }
    gl.viewport(0, 0, W, H);
    gl.uniform2f(px, 1 / w, 1 / h);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const loop = () => {
    if (stopped) return;
    try {
      draw();
    } catch {
      stop();
      onFail();
      return;
    }
    handle = hasFrames ? video.requestVideoFrameCallback(loop) : requestAnimationFrame(loop);
  };
  const lost = () => {
    stop();
    onFail();
  };
  const stop = () => {
    if (stopped) return;
    stopped = true;
    canvas.removeEventListener('webglcontextlost', lost);
    if (hasFrames) video.cancelVideoFrameCallback(handle);
    else cancelAnimationFrame(handle);
    gl.deleteTexture(texture);
    gl.deleteProgram(program);
  };
  canvas.addEventListener('webglcontextlost', lost);
  loop();
  return stop;
}
