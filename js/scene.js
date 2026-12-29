// The moving background: two 3D logos that break into glowing shards around the
// pointer and grow back, shards that fly from one logo to the other, and a cloud
// of triangles that takes a new shape at each step of "How a handoff works".
// Plain WebGL2, no libraries.

import { buildLogo, sampleSurface, sampleFile, DAMAGE_RANGE } from './shapes.js';

const DAMAGE = 48; // damage map resolution per logo
const EYE = 6;
const FOCAL = 1 / Math.tan((35 * Math.PI) / 360);

const mix = (a, b, t) => a + (b - a) * t;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

/* ---------- Shaders ---------- */

const COMMON = `#version 300 es
precision highp float;
uniform float uTime, uAspect;
const vec3 GOLD = vec3(1.0, .66, .2), MINT = vec3(.16, .92, .66), VIOLET = vec3(.44, .27, 1.0), CORAL = vec3(1.0, .42, .26);
mat3 spin(vec3 a, float t) {
  a = normalize(a); float c = cos(t), s = sin(t), k = 1. - c;
  return mat3(a.x*a.x*k + c, a.x*a.y*k + a.z*s, a.x*a.z*k - a.y*s,
              a.y*a.x*k - a.z*s, a.y*a.y*k + c, a.y*a.z*k + a.x*s,
              a.z*a.x*k + a.y*s, a.z*a.y*k - a.x*s, a.z*a.z*k + c);
}
vec4 project(vec3 w, float shift) {
  float z = ${EYE.toFixed(1)} - w.z;
  return vec4(w.x * ${FOCAL.toFixed(4)} / uAspect, w.y * ${FOCAL.toFixed(4)} + shift * z, z * 1.0067 - .2007, z);
}`;

const SCREEN_VS = `#version 300 es
out vec2 vUv;
void main() { vUv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(vUv * 2. - 1., 0, 1); }`;

const BACK_FS = `${COMMON}
in vec2 vUv; out vec4 o; uniform float uPage;
void main() {
  vec2 p = vec2((vUv.x - .5) * uAspect, vUv.y);
  vec3 c = vec3(.004, .017, .014);
  c += vec3(.0, .085, .058) * exp(-dot(p - vec2(.25, -.15), p - vec2(.25, -.15)) * 1.6);
  c += vec3(.045, .022, .12) * exp(-dot(p - vec2(-.75, .75), p - vec2(-.75, .75)) * 2.2) * (.55 + .45 * sin(uPage * 1.7));
  c += vec3(.09, .03, .012) * exp(-dot(p - vec2(.85, .6), p - vec2(.85, .6)) * 2.6) * (.55 + .45 * cos(uPage * 1.3));
  o = vec4(c, 1);
}`;

const FLECK_VS = `${COMMON}
layout(location=0) in vec4 aSeed; uniform float uPage; out vec2 vP; out vec3 vC; out float vA;
void main() {
  vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.;
  float depth = .35 + aSeed.z * .9;
  float x = fract(aSeed.x + uTime * .006 * depth * (aSeed.w > .5 ? 1. : -1.));
  float y = fract(aSeed.y + uTime * .004 * depth + uPage * .3 * depth);
  float r = fract(aSeed.w * 37.);
  vec2 size = vec2(mix(.004, .017, r * r), .0045) * (depth * 1.25);
  if (r < .25) size.x = size.y;
  vP = q * 1.9;
  vC = r < .4 ? VIOLET * 1.5 : r < .72 ? MINT : r < .92 ? GOLD : vec3(.9, .8, 1.);
  vA = (.15 + .6 * fract(aSeed.w * 91.)) * mix(.55, 1., y) * (.7 + .3 * sin(uTime * .8 + aSeed.x * 40.));
  gl_Position = vec4((vec2(x, y) * 2.2 - 1.1) + q * 1.9 * size * vec2(2. / max(uAspect, .8), 2.), 0, 1);
}`;
const FLECK_FS = `${COMMON}
in vec2 vP; in vec3 vC; in float vA; out vec4 o;
void main() {
  vec2 d = max(abs(vP) - .8, 0.);
  o = vec4(vC * vA * exp(-dot(d, d) * 5.), 1);
}`;

const LOGO_VS = `${COMMON}
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor; layout(location=2) in vec3 aCen; layout(location=3) in vec4 aRnd;
uniform mat3 uRot; uniform vec3 uAt; uniform float uScale, uShift, uBuild, uLeave; uniform sampler2D uDamage;
out vec3 vN, vW, vL; out float vA, vR;
void main() {
  float hurt = textureLod(uDamage, aCen.xy / ${(2 * DAMAGE_RANGE).toFixed(2)} + .5, 0.).r;
  float a = smoothstep(.08, .95, hurt * 1.25 - aRnd.x * .22);
  // First load: the logo grows from the bottom up. Scrolling away lifts it off from the top.
  float h = aCen.y * .5 + .5;
  float up = smoothstep(0., .42, h + aRnd.x * .16 - uBuild * 1.62 + .2);
  float off = smoothstep(0., .5, uLeave * 1.9 - (1. - h) - aRnd.x * .25);
  float fly = max(up, off);
  a = max(a, fly);
  float size = mix(1., .16 + .3 * aRnd.y * aRnd.y, smoothstep(.12, .9, a));
  mat3 turn = spin(aRnd.yzw - .5 + .001, a * (2.5 + 5. * aRnd.z) + a * uTime * (.4 + aRnd.w));
  vec3 dir = normalize(vec3(aCen.xy * .7, sign(aCen.z) * .55) + (aRnd.yzw - .5) * 1.3);
  vec3 p = aCen + turn * ((aPos - aCen) * size);
  p += dir * a * (.1 + .3 * aRnd.z) + vec3(0, .1 + .5 * aRnd.y, 0) * a * a * .5;
  p += vec3(sin(uTime * 1.1 + aRnd.w * 40.), cos(uTime * .9 + aRnd.z * 40.), sin(uTime + aRnd.y * 40.)) * .025 * a;
  p += (dir * vec3(1.3, .5, 1.) + vec3(0, 1.1, 0)) * fly * fly * (.3 + aRnd.w * .9);
  vec3 w = uRot * (p * uScale) + uAt;
  vN = uRot * (turn * aNor); vW = w; vL = aPos; vA = a; vR = aRnd.y;
  gl_Position = project(w, uShift);
  if (fly > .985) gl_Position = vec4(2, 2, 2, 1);
}`;
const LOGO_FS = `${COMMON}
in vec3 vN, vW, vL; in float vA, vR; out vec4 o;
uniform vec3 uBase, uWarm; uniform float uFade;
void main() {
  vec3 n = normalize(vN), v = normalize(vec3(0, 0, ${EYE.toFixed(1)}) - vW);
  bool inside = dot(n, v) < 0.;
  if (inside) n = -n;
  vec3 key = normalize(vec3(.75, .45, .6)), fill = normalize(vec3(-.6, .75, .5));
  float d = max(dot(n, key), 0.), f = max(dot(n, fill), 0.);
  float rim = pow(1. - max(dot(n, v), 0.), 2.6);
  float ribs = .84 + .16 * smoothstep(-.35, .35, sin(vL.y * 150.));
  float low = smoothstep(-1.1, .7, vL.y);
  vec3 c = uBase * (.1 + .85 * f * f + .16 * d) * ribs * mix(.5, 1.1, low);
  c += uWarm * d * d * .75 * ribs;
  c += pow(max(dot(n, normalize(key + v)), 0.), 38.) * .5 * uWarm;
  c += pow(max(dot(n, normalize(fill + v)), 0.), 60.) * .45;
  c += rim * mix(uBase, uWarm, d) * .55;
  if (inside) c *= .25;
  // Shards glow gold where the logo breaks and cool down to mint further in.
  vec3 hot = mix(GOLD * 2.1, vec3(1., .86, .5) * 2.5, vR * .6);
  hot = mix(hot, MINT * 1.15, smoothstep(.62, .95, vA + vR * .12));
  c = mix(c, hot * (.55 + .6 * abs(n.z)), smoothstep(.1, .42, vA));
  o = vec4(c * uFade, 1);
}`;

const STREAM_VS = `${COMMON}
layout(location=0) in vec3 aA; layout(location=1) in vec3 aB; layout(location=2) in vec4 aRnd;
uniform mat3 uRotA, uRotB; uniform vec3 uAtA, uAtB; uniform float uScale, uShift, uPower; out vec3 vC;
void main() {
  float t = fract(uTime * (.05 + .05 * aRnd.x) + aRnd.y), k = t * t * (3. - 2. * t), arc = sin(t * 3.14159);
  vec3 a = uRotA * (aA * uScale) + uAtA, b = uRotB * (aB * uScale) + uAtB;
  vec3 side = normalize(vec3(-(b - a).y, (b - a).x, 0) + 1e-4);
  vec3 p = mix(a, b, k) + side * arc * (.3 + .55 * aRnd.z) + (aRnd.wzx - .5) * arc * .45;
  float an = uTime * (1. + 2. * aRnd.w) + aRnd.x * 30.;
  float c = 2.094 * float(gl_VertexID);
  vec3 l = vec3(cos(c), sin(c) * (.5 + aRnd.z), 0) * mix(.013, .05, aRnd.w * aRnd.w * aRnd.w) * smoothstep(0., .12, arc) * uPower;
  vC = mix(mix(GOLD * 1.7, MINT * 1.2, smoothstep(.15, .5, t)), mix(GOLD, CORAL, .4) * 1.8, smoothstep(.55, .9, t));
  gl_Position = project(p + spin(aRnd.xyz - .5 + .001, an) * l, uShift);
}`;
const STREAM_FS = `${COMMON}
in vec3 vC; out vec4 o; void main() { o = vec4(vC, 1); }`;

const CLOUD_VS = `${COMMON}
layout(location=0) in vec3 aA; layout(location=1) in vec3 aB; layout(location=2) in vec3 aC; layout(location=3) in vec4 aRnd;
uniform mat3 uRot; uniform vec3 uAt, uPointer; uniform float uScale, uStep, uShow; out vec3 vC, vB; out float vHollow;
void main() {
  float wait = aRnd.x * .45;
  float k1 = smoothstep(0., 1., clamp((uStep - wait) / .55, 0., 1.)), k2 = smoothstep(0., 1., clamp((uStep - 1. - wait) / .55, 0., 1.));
  vec3 p = mix(mix(aA, aB, k1), aC, k2);
  float loose = max(sin(k1 * 3.14159), sin(k2 * 3.14159)) + (1. - uShow) * (1. + aRnd.y);
  vec3 dir = normalize(aRnd.yzw - .5 + .001);
  p = spin(vec3(.2, 1, .1), loose * (1.2 + aRnd.z)) * p + dir * loose * (.35 + aRnd.w * .9);
  p += dir * .012 * sin(uTime * 1.4 + aRnd.x * 50.);
  vec3 w = uRot * (p * uScale) + uAt;
  vec2 away = w.xy - uPointer.xy; float near = exp(-dot(away, away) * 9.) * uPointer.z;
  w += vec3(normalize(away + 1e-4) * .28, .5) * near;
  float c = 2.094 * float(gl_VertexID);
  float size = mix(.011, .021, aRnd.y) * (1. + min(loose, 1.) * .5 + near * 1.3) * (aRnd.w > .985 ? 3. : 1.);
  vec3 l = spin(dir, aRnd.z * 6.28 + uTime * (.2 + loose + near * 2.)) * vec3(cos(c), sin(c), 0) * size;
  gl_Position = project(w + l, 0.);
  vB = vec3(gl_VertexID == 0, gl_VertexID == 1, gl_VertexID == 2);
  vHollow = aRnd.z;
  vec3 gpt = mix(VIOLET * 1.35, vec3(.75, .7, 1.), aRnd.w * .8), file = mix(GOLD * 1.15, vec3(1., .9, .7), aRnd.w * .7), claude = mix(CORAL * 1.15, vec3(1., .72, .4), aRnd.w * .8);
  vC = mix(mix(gpt, file, k1), claude, k2);
  if (aRnd.y > .93) vC = MINT;
  vC = mix(vC, GOLD * 1.8, clamp(near + loose * .35, 0., 1.) * .8);
  vC *= (.45 + .75 * smoothstep(-1., 1., w.z - uAt.z)) * smoothstep(0., .6, uShow) / (1. + loose * 2.6);
}`;
const CLOUD_FS = `${COMMON}
in vec3 vC, vB; in float vHollow; out vec4 o;
void main() { if (vHollow > .5 && min(vB.x, min(vB.y, vB.z)) > .14) discard; o = vec4(vC, 1); }`;

const BLUR_FS = `${COMMON}
in vec2 vUv; out vec4 o; uniform sampler2D uTex; uniform vec2 uDir; uniform float uCut;
void main() {
  vec3 c = vec3(0); float s = 0.;
  for (int i = -6; i <= 6; i++) {
    float g = exp(-float(i * i) / 14.);
    vec3 t = min(texture(uTex, vUv + uDir * float(i)).rgb, vec3(4));
    c += max(t - uCut, 0.) * g; s += g;
  }
  o = vec4(c / s, 1);
}`;
const FINAL_FS = `${COMMON}
in vec2 vUv; out vec4 o; uniform sampler2D uTex, uNear, uFar; uniform float uDim;
void main() {
  vec3 c = texture(uTex, vUv).rgb + texture(uNear, vUv).rgb * .75 + texture(uFar, vUv).rgb * .95;
  c = 1. - exp(-c * 1.25);
  c = pow(c, vec3(.88)) * uDim;
  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233)) + uTime) * 43758.5453) - .5) * .018;
  o = vec4(c, 1);
}`;

/* ---------- Scene ---------- */

export function startScene(canvas, { hero, story, paths, still }) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const float = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
  gl.getExtension('OES_texture_float_linear');

  const program = (vs, fs) => {
    const p = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, source);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const { name } = gl.getActiveUniform(p, i);
      u[name] = gl.getUniformLocation(p, name);
    }
    return { p, u };
  };
  // Interleaved float attributes; sizes such as [3, 3, 4].
  const mesh = (data, sizes, instanced) => {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    const stride = sizes.reduce((a, b) => a + b, 0);
    let at = 0;
    sizes.forEach((size, i) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, size, gl.FLOAT, false, stride * 4, at * 4);
      if (instanced) gl.vertexAttribDivisor(i, 1);
      at += size;
    });
    return { vao, count: data.length / stride };
  };

  const back = program(SCREEN_VS, BACK_FS), fleck = program(FLECK_VS, FLECK_FS), logo = program(LOGO_VS, LOGO_FS);
  const stream = program(STREAM_VS, STREAM_FS), cloud = program(CLOUD_VS, CLOUD_FS);
  const blur = program(SCREEN_VS, BLUR_FS), final = program(SCREEN_VS, FINAL_FS);
  const empty = gl.createVertexArray();

  const small = innerWidth < 700;
  const shapes = paths.map((d) => buildLogo(d, small ? 104 : 140));
  const rnd = Math.random;

  const logos = shapes.map((shape, i) => {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.R8, DAMAGE, DAMAGE);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return {
      mesh: mesh(shape, [3, 3, 3, 4]), texture,
      damage: new Float32Array(DAMAGE * DAMAGE), bytes: new Uint8Array(DAMAGE * DAMAGE),
      base: i ? [1.25, .3, .13] : [.36, .17, 1.35], warm: i ? [1.25, .72, .5] : [1.2, .56, .56],
      at: [0, 0, 0], rot: null,
    };
  });

  const flecks = mesh(Float32Array.from({ length: (small ? 70 : 130) * 4 }, rnd), [4], true);
  const streamCount = small ? 150 : 420;
  const from = sampleSurface(shapes[0], streamCount), into = sampleSurface(shapes[1], streamCount);
  const streamMesh = mesh(interleave(streamCount, [from, 3], [into, 3], [null, 4]), [3, 3, 4], true);
  const cloudCount = small ? 7000 : 15000;
  const cloudMesh = mesh(interleave(cloudCount, [sampleSurface(shapes[0], cloudCount), 3], [sampleFile(cloudCount), 3], [sampleSurface(shapes[1], cloudCount), 3], [null, 4]), [3, 3, 3, 4], true);

  function interleave(count, ...parts) {
    const stride = parts.reduce((sum, [, size]) => sum + size, 0);
    const out = new Float32Array(count * stride);
    for (let i = 0; i < count; i++) {
      let at = i * stride;
      for (const [source, size] of parts) for (let k = 0; k < size; k++) out[at++] = source ? source[i * size + k] : rnd();
    }
    return out;
  }

  /* Render targets: a multisampled scene, its resolved copy, and two blurred sizes for the glow. */
  let W = 0, H = 0, quality = Math.min(devicePixelRatio || 1, small ? 1.5 : 1.6), targets = null;
  const internal = float ? gl.RGBA16F : gl.RGBA8;
  const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));

  function target(w, h) {
    const tex = gl.createTexture(), fbo = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texStorage2D(gl.TEXTURE_2D, 1, internal, w, h);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    return { tex, fbo, w, h };
  }
  function resize() {
    const w = Math.max(2, Math.round(canvas.clientWidth * quality)), h = Math.max(2, Math.round(canvas.clientHeight * quality));
    if (w === W && h === H) return;
    W = canvas.width = w; H = canvas.height = h;
    if (targets) {
      for (const t of targets.all) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fbo); }
      targets.buffers.forEach((b) => gl.deleteRenderbuffer(b));
      gl.deleteFramebuffer(targets.ms);
    }
    const ms = gl.createFramebuffer(), color = gl.createRenderbuffer(), depth = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, color);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, internal, W, H);
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.DEPTH_COMPONENT24, W, H);
    gl.bindFramebuffer(gl.FRAMEBUFFER, ms);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, color);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
    const q = (n) => target(Math.max(1, Math.ceil(W / n)), Math.max(1, Math.ceil(H / n)));
    const all = [target(W, H), q(4), q(4), q(12), q(12)];
    targets = { ms, buffers: [color, depth], all };
  }

  /* Pointer */
  const pointer = { x: 0, y: 0, seen: -1e9 };
  addEventListener('pointermove', (e) => {
    pointer.x = (e.clientX / innerWidth) * 2 - 1;
    pointer.y = 1 - (e.clientY / innerHeight) * 2;
    pointer.seen = performance.now();
  }, { passive: true });

  const eased = { x: 0, y: 0, tiltX: 0, tiltY: 0 };

  const rotation = (yaw, pitch) => {
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cx = Math.cos(pitch), sx = Math.sin(pitch);
    return [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy]; // column-major
  };

  // Where a screen point meets the plane of a logo, in the logo's own units.
  function onLogo(l, x, y, shift, aspect, scale) {
    const d = [(x * aspect) / FOCAL, (y - shift) / FOCAL, -1], r = l.rot;
    const n = [r[6], r[7], r[8]], o = [-l.at[0], -l.at[1], EYE - l.at[2]];
    const t = -(o[0] * n[0] + o[1] * n[1] + o[2] * n[2]) / (d[0] * n[0] + d[1] * n[1] + d[2] * n[2]);
    const p = o.map((v, i) => v + d[i] * t);
    return [(p[0] * r[0] + p[1] * r[1] + p[2] * r[2]) / scale, (p[0] * r[3] + p[1] * r[4] + p[2] * r[5]) / scale];
  }

  function hurt(l, hit, radius, dt) {
    const grow = 1 - Math.exp(-dt * 10), heal = Math.exp(-dt * 1.15);
    for (let j = 0, i = 0; j < DAMAGE; j++) {
      const y = ((j + .5) / DAMAGE - .5) * 2 * DAMAGE_RANGE;
      for (let k = 0; k < DAMAGE; k++, i++) {
        const x = ((k + .5) / DAMAGE - .5) * 2 * DAMAGE_RANGE;
        let v = l.damage[i];
        const goal = hit ? 1 - smooth(radius * .35, radius, Math.hypot(x - hit[0], y - hit[1])) : 0;
        v = goal > v ? v + (goal - v) * grow : Math.max(goal, v * heal - dt * .02);
        l.damage[i] = v;
        l.bytes[i] = v * 255;
      }
    }
    gl.bindTexture(gl.TEXTURE_2D, l.texture);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, DAMAGE, DAMAGE, gl.RED, gl.UNSIGNED_BYTE, l.bytes);
  }

  const use = ({ p, u }, time, aspect) => {
    gl.useProgram(p);
    if (u.uTime) gl.uniform1f(u.uTime, time);
    if (u.uAspect) gl.uniform1f(u.uAspect, aspect);
    return u;
  };
  const bind = (unit, tex, where) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(where, unit); };

  let time = 0, storyStep = 0;

  function draw(dt, now) {
    resize();
    time += dt;
    const aspect = W / H, vh = innerHeight, wide = aspect > 1.05;
    const page = scrollY / vh;
    const heroBox = hero.getBoundingClientRect(), storyBox = story.getBoundingClientRect();
    const heroOn = heroBox.bottom > -vh * .2, storyOn = storyBox.top < vh && storyBox.bottom > 0 && !still;
    const live = now - pointer.seen < 2600;

    gl.bindFramebuffer(gl.FRAMEBUFFER, targets.ms);
    gl.viewport(0, 0, W, H);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    let u = use(back, time, aspect);
    gl.uniform1f(u.uPage, page);
    gl.bindVertexArray(empty);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    u = use(fleck, time, aspect);
    gl.uniform1f(u.uPage, page);
    gl.bindVertexArray(flecks.vao);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, flecks.count);
    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST);

    const follow = 1 - Math.exp(-dt * 9);
    // With no pointer around, an invisible one wanders over the logos.
    const auto = { x: Math.sin(time * .42) * (wide ? .5 : .45), y: (wide ? .28 : .3) + Math.sin(time * .83 + .6) * .34 };
    const goal = live ? pointer : auto;
    eased.x += (goal.x - eased.x) * follow; eased.y += (goal.y - eased.y) * follow;
    eased.tiltX += ((live ? pointer.x : 0) - eased.tiltX) * follow * .3;
    eased.tiltY += ((live ? pointer.y : 0) - eased.tiltY) * follow * .3;

    if (heroOn) {
      const half = EYE / FOCAL; // half the visible height at the logos
      const across = half * aspect;
      const scale = wide ? Math.min(half * .56, across * .31) : Math.min(across * .5, half * .32);
      const gone = clamp(-heroBox.top / (vh * .85));
      const shift = (-heroBox.top / vh) * 1.1;
      const spots = wide
        ? [[-across * .37, half * .27, 0], [across * .37, half * .27, 0]]
        : [[-across * .4, half * .56, 0], [across * .38, half * .12, .2]];
      const build = still ? 1 : 1 - Math.pow(1 - clamp((time - .25) / 2.6), 2.2);
      logos.forEach((l, i) => {
        const side = i ? -1 : 1;
        l.at = [spots[i][0], spots[i][1] + Math.sin(time * .7 + i * 2) * .035, spots[i][2]];
        l.rot = rotation(side * .3 + Math.sin(time * .38 + i) * .16 + eased.tiltX * .3, -.08 + Math.sin(time * .5 + i * 1.7) * .06 - eased.tiltY * .16);
        const hit = still ? null : onLogo(l, eased.x, eased.y, shift, aspect, scale);
        hurt(l, hit, live ? .8 : .68, still ? 0 : dt);
      });
      u = use(logo, time, aspect);
      gl.uniform1f(u.uScale, scale); gl.uniform1f(u.uShift, shift);
      gl.uniform1f(u.uBuild, build); gl.uniform1f(u.uLeave, still ? 0 : gone); gl.uniform1f(u.uFade, 1);
      for (const l of logos) {
        gl.uniformMatrix3fv(u.uRot, false, l.rot); gl.uniform3fv(u.uAt, l.at);
        gl.uniform3fv(u.uBase, l.base); gl.uniform3fv(u.uWarm, l.warm);
        bind(0, l.texture, u.uDamage);
        gl.bindVertexArray(l.mesh.vao);
        gl.drawArrays(gl.TRIANGLES, 0, l.mesh.count);
      }
      u = use(stream, time, aspect);
      gl.uniformMatrix3fv(u.uRotA, false, logos[0].rot); gl.uniformMatrix3fv(u.uRotB, false, logos[1].rot);
      gl.uniform3fv(u.uAtA, logos[0].at); gl.uniform3fv(u.uAtB, logos[1].at);
      gl.uniform1f(u.uScale, scale); gl.uniform1f(u.uShift, shift);
      gl.uniform1f(u.uPower, still ? 1 : smooth(1.8, 3.2, time) * (1 - gone));
      gl.bindVertexArray(streamMesh.vao);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 3, streamMesh.count);
    }

    if (storyOn) {
      const run = clamp(-storyBox.top / Math.max(1, storyBox.height - vh));
      // Four texts, three shapes: logo, logo coming apart into a file, file, other logo.
      const wanted = smooth(.2, .5, run) + smooth(.68, .9, run);
      storyStep += (wanted - storyStep) * (1 - Math.exp(-dt * 6));
      const show = smooth(vh * .5, 0, storyBox.top) * smooth(0, vh * .55, storyBox.bottom - vh * .35);
      const half = EYE / FOCAL, across = half * aspect;
      const at = wide ? [across * .42, 0, 0] : [0, half * .42, 0];
      const rot = rotation(Math.sin(time * .35) * .35 + (run - .5) * -.7 + eased.tiltX * .3, Math.sin(time * .5) * .08 - eased.tiltY * .15);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.disable(gl.DEPTH_TEST);
      u = use(cloud, time, aspect);
      gl.uniformMatrix3fv(u.uRot, false, rot); gl.uniform3fv(u.uAt, at);
      gl.uniform1f(u.uScale, wide ? Math.min(half * .72, across * .48) : Math.min(across * .62, half * .4));
      gl.uniform1f(u.uStep, storyStep); gl.uniform1f(u.uShow, show);
      gl.uniform3f(u.uPointer, eased.x * across, eased.y * half, live ? 1 : 0);
      gl.bindVertexArray(cloudMesh.vao);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 3, cloudMesh.count);
      gl.disable(gl.BLEND);
    }

    /* Resolve, glow, output */
    const [scene, n1, n2, f1, f2] = targets.all;
    gl.disable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, targets.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, scene.fbo);
    gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.bindVertexArray(empty);
    u = use(blur, time, aspect);
    const pass = (src, dst, dx, dy, cut) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, dst.fbo); gl.viewport(0, 0, dst.w, dst.h);
      bind(0, src.tex, u.uTex); gl.uniform2f(u.uDir, dx / dst.w, dy / dst.h); gl.uniform1f(u.uCut, cut);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    pass(scene, n1, .8, 0, .55); pass(n1, n2, 0, .8, 0);
    pass(n2, f1, 1.1, 0, 0); pass(f1, f2, 0, 1.1, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H);
    u = use(final, time, aspect);
    bind(0, scene.tex, u.uTex); bind(1, n2.tex, u.uNear); bind(2, f2.tex, u.uFar);
    gl.uniform1f(u.uDim, heroOn || storyOn ? 1 : .8);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.activeTexture(gl.TEXTURE0);
    return heroOn || storyOn;
  }

  /* Loop: pauses in hidden tabs, halves its rate when only the background shows,
     and lowers the resolution on slow devices. */
  let last = 0, frame = 0, busy = true, slow = 0;
  function tick(now) {
    requestAnimationFrame(tick);
    frame++;
    if (document.hidden || (!busy && frame % 2)) return;
    const gap = now - last;
    last = now;
    if (busy && time > 4 && gap < 200) {
      slow = mix(slow, gap, .04);
      if (slow > 27 && quality > .8) { quality *= .8; slow = 16; }
    }
    busy = draw(Math.min(gap, 50) / 1000, now);
  }
  if (still) {
    time = 6;
    const once = () => draw(0, 0);
    once();
    addEventListener('resize', once);
    addEventListener('scroll', once, { passive: true });
  } else {
    requestAnimationFrame((now) => { last = now; tick(now); });
  }
  return { draw };
}
