"use client";
import { useEffect, useRef, useState } from "react";
import { isDark } from "@/lib/theme";

const VERTEX = "attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }";

/** Follows each ray through air, glass and water, bending it at every surface. */
const FRAGMENT = `
precision highp float;
uniform vec2 size, slosh, look;
uniform float time, level, ripple, dark;
uniform vec2 stream; // lowest and highest point of the falling water
// The colour of the card behind the glass, --color-water-card, so the edges of the canvas cannot be seen.
#define CARD mix(vec3(.902, .945, .961), vec3(.102, .169, .204), dark)
#define LAMP mix(1., .62, dark)

float cup(vec3 p, float inset, float low, float high, float round) {
  vec2 q = vec2(length(p.xz), p.y - (low + high) * .5);
  vec2 d = vec2(q.x - (.70 - inset + .09 * p.y), abs(q.y) - (high - low) * .5) + round;
  return min(max(d.x, d.y), 0.) + length(max(d, 0.)) - round;
}
float surface(vec2 q) {
  float r = length(q - vec2(.2, 0.));
  return level + dot(slosh, q) + ripple * (.6 * sin(r * 15. - time * 11.) / (1. + 2. * r) + .3 * sin(q.x * 6. + time * 5.))
    + .006 * (sin(q.x * 5. + time * 1.6) + sin(q.y * 6. - time * 1.3));
}
vec2 map(vec3 p) {
  float cavity = cup(p, .06, -.9, 1.6, .16);
  float glass = max(cup(p, 0., -1.1, 1.1, .05), -cavity);
  float water = max(cavity, (p.y - surface(p.xz)) * .8);
  if (stream.y > stream.x) {
    vec3 q = p - vec3(.2, clamp(p.y, stream.x, stream.y), 0.);
    water = min(water, max(length(q) - .05 - .008 * sin(p.y * 16. + time * 24.), -glass));
  }
  return vec2(glass, water);
}
float near(vec3 p) { vec2 d = abs(map(p)); return min(d.x, d.y); }
float bend(vec3 p) { vec2 d = map(p); return d.x < 0. ? 1.45 : d.y < 0. ? 1.33 : 1.; }
vec3 normal(vec3 p) {
  vec2 e = vec2(.0015, 0.);
  vec2 x = map(p + e.xyy) - map(p - e.xyy), y = map(p + e.yxy) - map(p - e.yxy), z = map(p + e.yyx) - map(p - e.yyx);
  vec2 d = abs(map(p));
  return normalize(d.x < d.y ? vec3(x.x, y.x, z.x) : vec3(x.y, y.y, z.y));
}
// A bright studio: white windows at both sides, darker far edges that draw the outline of the glass.
vec3 room(vec3 o, vec3 r) {
  vec3 c = CARD;
  c = mix(c, mix(vec3(.47, .66, .75), vec3(.36, .56, .66), dark), .75 * smoothstep(.45, .95, abs(r.x)));
  c = mix(c, vec3(1.), LAMP * (1. - smoothstep(.0, .10, abs(r.x + .52) - .10)) * smoothstep(-.3, .1, r.y) * .9);
  c = mix(c, vec3(1.), LAMP * (1. - smoothstep(.0, .06, abs(r.x - .66) - .04)) * .8);
  c = mix(c, vec3(1.), LAMP * smoothstep(.55, .95, r.y) * .8);
  if (r.y < -.02) {
    vec2 q = (o + r * ((-1.12 - o.y) / r.y)).xz - vec2(.12, .05);
    float d = length(q * vec2(1., .8));
    c = mix(c, mix(vec3(.45, .63, .72), vec3(.03, .06, .08), dark), .5 * exp(-d * d * 3.4));
    c += vec3(.05, .09, .10) * smoothstep(-1.1, .8, level) * exp(-dot(q - vec2(.25, .3), q - vec2(.25, .3)) * 7.);
  }
  return c;
}
vec3 trace(vec2 point) {
  vec2 uv = (2. * point - size) / min(size.y, size.x * 1.45); // the whole glass fits in a narrow space too
  float a = look.x * .35, h = 1.5 + look.y * .5;
  vec3 o = vec3(6. * sin(a), h, 6. * cos(a)), f = normalize(vec3(0., -.06, 0.) - o), s = normalize(cross(f, vec3(0., 1., 0.)));
  vec3 r = normalize(f * 4.4 + s * uv.x + cross(s, f) * uv.y), start = r, eye = o;
  vec3 light = vec3(1.), color = vec3(0.);
  float now = 1.;
  o += r * 4.6;
  for (int hit = 0; hit < 8; hit++) {
    float t = 0., d = 0.;
    bool found = false;
    for (int i = 0; i < 56; i++) {
      d = near(o + r * t);
      if (d < .0012) { found = true; break; }
      t += d * .92;
      if (t > 4.2) break;
    }
    // In the dark, water has to shine by itself or it would vanish.
    if (now > 1.3 && now < 1.4) color += dark * light * (1. - exp(-t * 1.1)) * vec3(.16, .46, .62);
    if (now > 1.3 && now < 1.4) light *= exp(-t * vec3(.66, .19, .10));
    if (now > 1.4) light *= exp(-t * vec3(.16, .05, .04));
    if (!found) break;
    vec3 p = o + r * t, n = normal(p);
    if (dot(n, r) > 0.) n = -n;
    float next = bend(p + r * .008);
    if (abs(next - now) < .01) { o = p + r * .012; continue; }
    float k = (now - next) / (now + next), shine = k * k + (1. - k * k) * pow(1. - max(0., dot(-r, n)), 5.);
    vec3 through = refract(r, n, now / next);
    if (dot(through, through) < .1) { r = reflect(r, n); o = p + n * .012; continue; }
    color += light * shine * (hit < 3 ? room(p, reflect(r, n)) * (now < 1.1 ? 1.2 : .9) : CARD * .9);
    light *= 1. - shine;
    r = through; o = p + r * .012; now = next;
  }
  // Light trapped between the walls would leave dark dots.
  color += light * (now > 1.1 ? CARD * .9 : room(o, r));
  // Air bubbles that rise after pouring.
  for (int i = 0; i < 9; i++) {
    float n = float(i), rise = fract(time * (.35 + .05 * n) + n * .37);
    vec3 b = vec3(.42 * sin(n * 2.4), mix(-.85, level - .12, rise), .35 * cos(n * 3.1));
    vec3 w = b - eye; float along = dot(w, start), away = length(w - start * along), size_ = .018 + .010 * fract(n * .7);
    color += vec3(.5) * (1. - smoothstep(size_ * .6, size_, away)) * (.35 + smoothstep(size_ * .4, size_ * .9, away)) * clamp(ripple * 28., 0., 1.) * step(-.8, level);
  }
  return color;
}
void main() {
  // Two rays for each point keep the outline of the glass smooth.
  vec3 color = .5 * (trace(gl_FragCoord.xy + vec2(.25, -.25)) + trace(gl_FragCoord.xy + vec2(-.25, .25)));
  // The card colour takes over at the edge of the canvas.
  vec2 edge = 1. - smoothstep(vec2(.84, .84), vec2(1.), abs(2. * gl_FragCoord.xy / size - 1.));
  // A trace of noise hides the steps in the soft shadow.
  float noise = fract(sin(dot(gl_FragCoord.xy, vec2(12.99, 78.23))) * 43758.5) - .5;
  gl_FragColor = vec4(mix(CARD, color + noise * .004, edge.x * edge.y), 1.);
}`;

const EMPTY = -1.05, FULL = 0.78;
const heightOf = (fill: number) => (fill <= 0 ? EMPTY : -0.86 + Math.min(1, fill) * (FULL + 0.86));

function setUp(gl: WebGLRenderingContext) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(program)); return null; }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  return (name: string) => gl.getUniformLocation(program, name);
}

/** A 3D glass. `fill` runs from 0 to 1. Added water pours in, and moving a finger or the mouse over the glass makes it slosh. */
export function WaterGlass({ fill, className = "" }: { fill: number; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const change = useRef<(fill: number) => void>(null);
  const first = useRef(fill);
  const [flat, setFlat] = useState(false);

  useEffect(() => {
    const el = canvas.current, gl = el?.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    const at = gl && setUp(gl);
    // No 3D on this device: the simple glass below takes over.
    if (!el || !gl || !at) { const id = setTimeout(() => setFlat(true)); return () => clearTimeout(id); }
    const u = Object.fromEntries(["size", "slosh", "look", "time", "level", "ripple", "stream", "dark"].map((n) => [n, at(n)]));
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let level = heightOf(first.current), target = level, speed = 0, ripple = 0, pour = 9, time = 0, last = 0, frame = 0, seen = false, slow = 0, quality = 2;
    const tilt = [0, 0], tiltSpeed = [0, 0], look = [0, 0], aim = [0, 0];

    const draw = () => {
      const scale = Math.min(quality, Math.max(1.5, devicePixelRatio)), w = Math.round(el.clientWidth * scale), h = Math.round(el.clientHeight * scale);
      if (!w || !h) return;
      if (el.width !== w || el.height !== h) { el.width = w; el.height = h; gl.viewport(0, 0, w, h); }
      // The stream falls for a quarter of a second, runs, then its end falls too.
      const bottom = Math.max(level - 0.05, 3 - pour * 16), top = pour < 0.75 ? 3 : 3 - (pour - 0.75) * 16;
      gl.uniform2f(u.size, w, h); gl.uniform2f(u.slosh, tilt[0], tilt[1]); gl.uniform2f(u.look, look[0], look[1]);
      gl.uniform1f(u.time, time); gl.uniform1f(u.level, level); gl.uniform1f(u.ripple, ripple); gl.uniform1f(u.dark, isDark() ? 1 : 0); gl.uniform2f(u.stream, bottom, top);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const step = (now: number) => {
      frame = requestAnimationFrame(step);
      const gap = now - last;
      if (gap < 15) return;
      last = now;
      // A phone that cannot keep up gets a coarser picture instead of a slow one.
      if (gap < 200 && quality > 1) { slow = gap > 30 ? slow + 1 : Math.max(0, slow - 1); if (slow > 20) { quality -= 0.5; slow = 0; } }
      const dt = Math.min(gap, 40) / 1000;
      time += dt; pour += dt;
      if (pour > 0.2) { speed += ((target - level) * 14 - speed * 6.5) * dt; level += speed * dt; }
      ripple *= Math.exp(-dt * 1.1);
      for (const i of [0, 1]) {
        tiltSpeed[i] += (-tilt[i] * 60 - tiltSpeed[i] * 1.7) * dt;
        tilt[i] = Math.max(-0.28, Math.min(0.28, tilt[i] + tiltSpeed[i] * dt));
        look[i] += (aim[i] - look[i]) * Math.min(1, dt * 5);
      }
      draw();
    };
    const play = () => { cancelAnimationFrame(frame); if (still.matches) { level = target; draw(); } else if (seen && !document.hidden) { last = performance.now(); frame = requestAnimationFrame(step); } };
    change.current = (next) => {
      const to = heightOf(next);
      if (to === target) return;
      if (to > target && !still.matches) { pour = 0; ripple = 0.05; tiltSpeed[0] += 0.9; tiltSpeed[1] -= 0.5; }
      else tiltSpeed[0] -= 0.7;
      target = to;
      if (still.matches) play();
    };
    const move = (e: PointerEvent) => {
      const box = el.getBoundingClientRect();
      aim[0] = ((e.clientX - box.left) / box.width) * 2 - 1; aim[1] = ((e.clientY - box.top) / box.height) * 2 - 1;
      tiltSpeed[0] += Math.max(-1, Math.min(1, e.movementX * 0.03)); tiltSpeed[1] += Math.max(-1, Math.min(1, e.movementY * 0.02));
    };
    const leave = () => { aim[0] = 0; aim[1] = 0; };
    const lost = () => setFlat(true);
    const watch = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; play(); });
    const resize = new ResizeObserver(draw);
    watch.observe(el); resize.observe(el);
    el.addEventListener("pointermove", move); el.addEventListener("pointerleave", leave); el.addEventListener("webglcontextlost", lost);
    document.addEventListener("visibilitychange", play); window.addEventListener("themechange", play); still.addEventListener("change", play);
    return () => {
      cancelAnimationFrame(frame); watch.disconnect(); resize.disconnect(); change.current = null;
      el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); el.removeEventListener("webglcontextlost", lost);
      document.removeEventListener("visibilitychange", play); window.removeEventListener("themechange", play); still.removeEventListener("change", play);
    };
  }, []);
  useEffect(() => { first.current = fill; change.current?.(fill); }, [fill]);

  return (
    <div aria-hidden="true" className={`grid place-items-center ${className}`}>
      {flat ? <span className="flex h-4/5 w-3/5 items-end overflow-hidden rounded-t-lg rounded-b-3xl border-4 border-card bg-card/40"><span className="w-full bg-water transition-[height] duration-700" style={{ height: `${Math.min(1, fill) * 90}%` }} /></span>
        : <canvas ref={canvas} className="size-full touch-pan-y" />}
    </div>
  );
}
