import { sitePath } from "./site-path";
import * as THREE from "three";

/** Full-resolution (8192 px wide) bands of the Poly Haven equirects: latitude +70° down to just below the horizon. */
const PANO = {
  light: { src: sitePath("/media/sky/day-pano-8k.webp"), yaw: .31, exposure: 1.0, glow: [1, 1, 1], tint: [1, 1, 1] },
  dark: { src: sitePath("/media/sky/night-pano-8k.webp"), yaw: .2, exposure: 1, glow: [.55, .7, 1], tint: [.92, .96, 1.06] },
} as const;
type Theme = keyof typeof PANO;
const V_TOP = 455 / 4096, V_SPAN = 1945 / 4096;

const vertex = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }
`;

const fragment = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform float uHover;
uniform vec2 uLook;
uniform float uYaw;
uniform float uExposure;
uniform vec3 uGlow;
uniform vec3 uTint;
uniform vec3 uRipple;
uniform float uScroll;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p), u = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) { float v = 0., a = .5; for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= .5; } return v; }

void main() {
  float aspect = uRes.x / uRes.y;
  vec2 p = (vUv - .5) * vec2(aspect, 1.);
  vec2 m = (uMouse - .5) * vec2(aspect, 1.);

  // cursor pushes the clouds aside a little, and a click sends a ripple through them
  vec2 d = p - m;
  float infl = exp(-dot(d, d) * 9.) * uHover;
  vec2 rp = (uRipple.xy - .5) * vec2(aspect, 1.);
  float rt = uTime - uRipple.z;
  float rd = length(p - rp);
  float front = rd - rt * .5;
  float ring = (rt > 0. && rt < 2.6) ? sin(front * 34.) * exp(-front * front * 40.) * (1. - rt / 2.6) : 0.;
  p += normalize(d + 1e-5) * infl * .03 + normalize(p - rp + 1e-5) * ring * .01;

  // camera ray: look up at the sky, slow drift plus pointer parallax
  float fov = .86;
  vec3 dir = normalize(vec3(p * 2. * tan(fov * .5), -1.));
  float pitch = .26 + uLook.y * .06 + uScroll * .12;
  dir = vec3(dir.x, dir.y * cos(pitch) - dir.z * sin(pitch), dir.y * sin(pitch) + dir.z * cos(pitch));
  float yaw = uYaw + uTime * .0045 + uLook.x * .09;
  dir = vec3(dir.x * cos(yaw) - dir.z * sin(yaw), dir.y, dir.x * sin(yaw) + dir.z * cos(yaw));

  float u = atan(dir.x, -dir.z) / 6.2831853 + .5;
  float v = ((.5 - asin(clamp(dir.y, -1., 1.)) / 3.1415926) - ${V_TOP.toFixed(5)}) / ${V_SPAN.toFixed(5)};

  // clouds billow: a slow flow field, faster aloft than near the horizon
  float alt = clamp(1. - v, 0., 1.);
  vec2 q = vec2(u * 9., v * 3.5);
  vec2 w = vec2(fbm(q + uTime * .035), fbm(q + vec2(5.2, 1.3) - uTime * .03)) - .5;
  u += w.x * .003 * alt + uTime * .0012 * alt;
  v += w.y * .006 * alt;

  vec3 col = texture2D(uTex, vec2(u, 1. - clamp(v, 0., 1.))).rgb * uExposure * uTint;
  col += uGlow * infl * .18 + uGlow * abs(ring) * .08;
  // soft vignette towards the frame edges
  vec2 e = vUv - .5;
  col *= 1. - dot(e, e) * .35;
  gl_FragColor = vec4(col, 1.);
}
`;

export function mountSky(canvas: HTMLCanvasElement, host: HTMLElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, depth: false, alpha: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const uniforms = {
    uTex: { value: null as THREE.Texture | null },
    uRes: { value: new THREE.Vector2(1, 1) },
    uTime: { value: 0 },
    uMouse: { value: new THREE.Vector2(.5, .5) },
    uHover: { value: 0 },
    uLook: { value: new THREE.Vector2() },
    uYaw: { value: PANO.light.yaw as number },
    uExposure: { value: 1 },
    uGlow: { value: new THREE.Vector3(1, 1, 1) },
    uTint: { value: new THREE.Vector3(1, 1, 1) },
    uRipple: { value: new THREE.Vector3(.5, .5, -10) },
    uScroll: { value: 0 },
  };
  const material = new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms, depthTest: false });
  const geometry = new THREE.PlaneGeometry(2, 2);
  scene.add(new THREE.Mesh(geometry, material));

  const textures = new Map<Theme, Promise<THREE.Texture>>();
  const load = (which: Theme) => {
    let promise = textures.get(which);
    if (!promise) {
      promise = new THREE.TextureLoader().loadAsync(PANO[which].src).then(texture => {
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.ClampToEdgeWrapping;
        texture.minFilter = THREE.LinearMipmapLinearFilter;
        texture.magFilter = THREE.LinearFilter;
        texture.generateMipmaps = true;
        texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
        return texture;
      });
      textures.set(which, promise);
    }
    return promise;
  };

  let disposed = false;
  async function applyTheme() {
    const which: Theme = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
    const texture = await load(which);
    if (disposed || which !== (document.documentElement.dataset.theme === "dark" ? "dark" : "light")) return;
    const pano = PANO[which];
    uniforms.uTex.value = texture;
    uniforms.uYaw.value = pano.yaw;
    uniforms.uExposure.value = pano.exposure;
    uniforms.uGlow.value.set(pano.glow[0], pano.glow[1], pano.glow[2]);
    uniforms.uTint.value.set(pano.tint[0], pano.tint[1], pano.tint[2]);
    canvas.classList.add("is-ready");
    renderer.render(scene, camera);
  }

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const target = { x: .5, y: .5, hover: 0 };
  const look = { x: 0, y: 0 };
  const onMove = (event: PointerEvent) => {
    const r = host.getBoundingClientRect();
    target.x = (event.clientX - r.left) / r.width;
    target.y = 1 - (event.clientY - r.top) / r.height;
    target.hover = event.pointerType === "mouse" ? 1 : 0;
    host.style.setProperty("--px", (target.x - .5).toFixed(3));
    host.style.setProperty("--py", (.5 - target.y).toFixed(3));
  };
  const onLeave = () => { target.hover = 0; };
  const onDown = (event: PointerEvent) => {
    if ((event.target as HTMLElement).closest("a, button, dialog")) return;
    const r = host.getBoundingClientRect();
    uniforms.uRipple.value.set((event.clientX - r.left) / r.width, 1 - (event.clientY - r.top) / r.height, uniforms.uTime.value);
  };
  host.addEventListener("pointermove", onMove);
  host.addEventListener("pointerleave", onLeave);
  host.addEventListener("pointerdown", onDown);

  function resize() {
    const w = host.clientWidth, h = host.clientHeight;
    renderer.setSize(w, h, false);
    uniforms.uRes.value.set(w, h);
    scrollDirty = true;
    if (uniforms.uTex.value) renderer.render(scene, camera);
  }

  let raf = 0, visible = false, last = performance.now(), scrollDirty = true;
  const onScroll = () => { scrollDirty = true; };
  function tick(now: number) {
    if (!visible) { raf = 0; return; }
    raf = requestAnimationFrame(tick);
    const dt = Math.min(.05, (now - last) / 1000);
    last = now;
    if (!reduced.matches) uniforms.uTime.value += dt;
    const k = 1 - Math.exp(-dt * 4);
    const mouse = uniforms.uMouse.value;
    mouse.x += (target.x - mouse.x) * k * 1.6;
    mouse.y += (target.y - mouse.y) * k * 1.6;
    uniforms.uHover.value += (target.hover - uniforms.uHover.value) * k;
    look.x += ((target.x - .5) - look.x) * k * .6;
    look.y += ((target.y - .5) - look.y) * k * .6;
    uniforms.uLook.value.set(look.x, look.y);
    if (scrollDirty) {
      const r = host.getBoundingClientRect();
      uniforms.uScroll.value = r.height ? Math.min(1, Math.max(0, -r.top / r.height)) : 0;
      scrollDirty = false;
    }
    if (uniforms.uTex.value) renderer.render(scene, camera);
  }

  const sizer = new ResizeObserver(resize);
  sizer.observe(host);
  const seen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  });
  seen.observe(host);
  window.addEventListener("scroll", onScroll, { passive: true });
  const themeWatch = new MutationObserver(() => void applyTheme());
  themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  resize();
  void applyTheme();

  return () => {
    disposed = true;
    cancelAnimationFrame(raf);
    sizer.disconnect();
    seen.disconnect();
    themeWatch.disconnect();
    window.removeEventListener("scroll", onScroll);
    host.removeEventListener("pointermove", onMove);
    host.removeEventListener("pointerleave", onLeave);
    host.removeEventListener("pointerdown", onDown);
    void Promise.all(textures.values()).then(list => list.forEach(t => t.dispose()));
    material.dispose();
    geometry.dispose();
    renderer.dispose();
  };
}
