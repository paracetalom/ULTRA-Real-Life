/** Relights a photo in real time from its relief map (see scripts/build-relief.py):
 *  rounded shading, shadows traced across the relief, and a wet highlight on the dark pulp. */

const VERT = `attribute vec2 p; varying vec2 v; void main(){ v = p * .5 + .5; v.y = 1. - v.y; gl_Position = vec4(p, 0., 1.); }`;

const FRAG = `precision highp float;
varying vec2 v;
uniform sampler2D photo, relief;
uniform vec4 crop;    // object-fit: cover -> offset.xy, size.zw in photo space
uniform float aspect; // photo width / height
uniform vec2 lamp;    // photo space, y in 0..1, x in 0..aspect
uniform vec3 look;    // ambient, strength, reach
uniform float power, height, hasRelief, cutout, wetFrom, feather;

vec3 lin(vec3 c){ return c * c; }

void main(){
  vec2 uv = crop.xy + v * crop.zw;
  vec4 src = texture2D(photo, uv);
  if (src.a < .01) { gl_FragColor = vec4(0.); return; }
  float alpha = src.a;
  vec3 base = lin(src.rgb);
  vec2 q = vec2(uv.x * aspect, uv.y);
  vec3 L = vec3(lamp - q, .42);
  float dist = length(L.xy);
  float fall = 1. / (1. + pow(dist / look.z, 2.) * 1.6);
  L = normalize(L);

  float diff = L.z, spec = 0., sun = 1.;
  if (hasRelief > .5) {
    vec4 r = texture2D(relief, uv);
    vec3 n = vec3(r.rg * 2. - 1., 0.);
    n.z = sqrt(max(.05, 1. - dot(n.xy, n.xy)));
    n = normalize(n);
    diff = max(dot(n, L), 0.);
    if (cutout > .5) {
      float tint = max(src.r, max(src.g, src.b)) - min(src.r, min(src.g, src.b));
      alpha *= max(smoothstep(.1, .24, r.b), smoothstep(.1, .2, tint));
    }

    // walk from this point towards the lamp: anything taller on the way blocks the light
    float h0 = r.b * height, block = 0.;
    vec2 way = lamp - q;
    float run = min(length(way), .34);
    vec2 dir = normalize(way + 1e-5);
    float rise = (.42 - h0) / max(length(way), .12);
    float jitter = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
    for (int i = 0; i < 12; i++) {
      float s = run * (float(i) + .35 + jitter) / 12.;
      vec2 at = q + dir * s;
      float h = texture2D(relief, vec2(at.x / aspect, at.y)).b * height;
      block = max(block, (h - h0 - rise * s - .006) / (.012 + s * .22));
    }
    sun = 1. - clamp(block, 0., 1.) * .82;

    // sticky pulp and seeds: dark, reddish pixels shine; the dry shell barely does
    float red = (src.r - src.b) / (src.r + .02);
    float wet = smoothstep(.62, .85, red) * smoothstep(.62, .3, src.r) * smoothstep(.12, .24, src.r) * smoothstep(wetFrom - .01, wetFrom + .12, r.b);
    vec3 hv = normalize(L + vec3(0., 0., 1.));
    float nh = max(dot(n, hv), 0.);
    spec = (pow(nh, 46.) * wet * .5 + pow(nh, 12.) * .03) * sun;
  }

  vec3 warm = vec3(1.1, .98, .82), cool = vec3(1., .97, .95);
  float key = diff * sun * fall * look.y * power;
  vec3 c = base * (cool * look.x * mix(.35, 1., power) + warm * key) + warm * spec * fall * power;
  c = c * (1. + c * .12) / (1. + c * .38);          // soft shoulder, keeps the shell from burning out
  c = max(mix(vec3(dot(c, vec3(.3, .59, .11))), c, 1.1), 0.);
  if (feather > .5) alpha *= min(v.y / .3, 1.) * min(min(v.x, 1. - v.x) / .1, 1.);
  gl_FragColor = vec4(sqrt(c) * alpha, alpha);
}`;

export type Look = { /** fade the top and side edges of the photo into the page */ feather?: boolean; /** the photo is a loose cut-out: drop the bits of dark background around the subject */ cutout?: boolean; ambient?: number; strength?: number; reach?: number; height?: number; /** lowest relief that may shine: keeps dark gaps from glinting */ wetFrom?: number };

export class Relight {
  private gl: WebGLRenderingContext;
  private u: Record<string, WebGLUniformLocation | null> = {};
  private size = "";
  private last = "";
  private at = { x: 50, y: 50 };
  private dead = false;

  /** Returns null when WebGL is missing, so the plain photo simply stays. */
  static create(canvas: HTMLCanvasElement, photo: HTMLImageElement, relief: HTMLImageElement | null, look: Look) {
    try { return new Relight(canvas, photo, relief, look); } catch { return null; }
  }

  private constructor(private canvas: HTMLCanvasElement, private photo: HTMLImageElement, relief: HTMLImageElement | null, look: Look) {
    const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "high-performance" });
    if (!gl || gl.isContextLost()) throw new Error("no webgl");
    this.gl = gl;
    const prog = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) || "link");
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    for (const n of ["photo", "relief", "crop", "aspect", "lamp", "look", "power", "height", "hasRelief", "cutout", "wetFrom", "feather"]) this.u[n] = gl.getUniformLocation(prog, n);
    this.texture(0, photo);
    if (relief) this.texture(1, relief);
    gl.uniform1i(this.u.photo, 0); gl.uniform1i(this.u.relief, relief ? 1 : 0);
    gl.uniform1f(this.u.hasRelief, relief ? 1 : 0);
    gl.uniform1f(this.u.aspect, photo.naturalWidth / photo.naturalHeight);
    gl.uniform3f(this.u.look, look.ambient ?? 0.5, look.strength ?? 1.2, look.reach ?? 0.8);
    gl.uniform1f(this.u.cutout, look.cutout ? 1 : 0);
    gl.uniform1f(this.u.feather, look.feather ? 1 : 0);
    gl.uniform1f(this.u.wetFrom, look.wetFrom ?? 0);
    gl.uniform1f(this.u.height, look.height ?? 0.1);
  }

  private texture(unit: number, img: HTMLImageElement) {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  }

  /** Draws with the lamp at a viewport position. Does nothing when neither the lamp nor the photo has moved. */
  draw(lampX: number, lampY: number, power: number, box: DOMRect, quality = 1) {
    if (this.dead || !box.width || !box.height) return;
    const { gl, canvas, photo } = this;
    const key = [(lampX - box.x) / 2, (lampY - box.y) / 2, box.width / 4, box.height / 4].map((n) => n.toFixed(0)).join() + power.toFixed(3) + quality;
    if (key === this.last) return;
    this.last = key;

    const iw = photo.naturalWidth, ih = photo.naturalHeight;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const s = Math.max(w / iw, h / ih), cw = w / (iw * s), ch = h / (ih * s);
    // no sharper than the photo itself: more pixels would only cost battery
    const res = Math.min(devicePixelRatio || 1, 2, Math.max(1, 1 / s)) * quality;
    const size = `${Math.round(w * res)}x${Math.round(h * res)}`;
    if (size !== this.size) {
      this.size = size;
      [canvas.width, canvas.height] = size.split("x").map(Number);
      gl.viewport(0, 0, canvas.width, canvas.height);
      const [x = 50, y = 50] = getComputedStyle(photo).objectPosition.split(" ").map(parseFloat);
      this.at = { x, y };
    }
    const ox = (1 - cw) * (this.at.x / 100), oy = (1 - ch) * (this.at.y / 100);
    gl.uniform4f(this.u.crop, ox, oy, cw, ch);
    gl.uniform2f(this.u.lamp, (ox + ((lampX - box.x) / box.width) * cw) * (iw / ih), oy + ((lampY - box.y) / box.height) * ch);
    gl.uniform1f(this.u.power, power);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  stop() { this.dead = true; }
}
