import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { SHAPES, buildShapes, type ShapeId } from "./core-shapes";

/** What the scroll journey asks the core to show on this frame. */
export type CoreFrame = {
  a: number; // shape index we come from
  b: number; // shape index we go to
  mix: number; // 0 → a, 1 → b
  x: number; y: number; // screen position of the cloud centre (px)
  unit: number; // pixels per shape unit
  travel: number; // overall scroll progress, drives the star field
  speed: number;
  pullX: number; pullY: number; // pointer parallax, -0.5..0.5
  mark: number; // 1 = particle mark fully formed, 0 = dissolved (service stops)
};

const look: Record<ShapeId, { base: string; accent: string; rx: number; ry: number; spin: number }> = {
  kern: { base: "#e6ecfb", accent: "#3f6dff", rx: 0, ry: 0, spin: 0 },
  corporate: { base: "#8fe3ff", accent: "#b5a4ff", rx: -.1, ry: -.4, spin: 0 },
  mobile: { base: "#cbc4ff", accent: "#48e3bd", rx: .05, ry: -.42, spin: 0 },
  agents: { base: "#a8b6ff", accent: "#c77dff", rx: .2, ry: 0, spin: .16 },
  automation: { base: "#8bddff", accent: "#ff9f5a", rx: -.32, ry: -.28, spin: 0 },
  systems: { base: "#83dcdf", accent: "#4fd1a5", rx: .42, ry: -.62, spin: 0 },
  gis: { base: "#75e5ea", accent: "#ffc46b", rx: .28, ry: 0, spin: .12 },
  spatial: { base: "#9bbdff", accent: "#ffd27a", rx: .5, ry: -.78, spin: 0 },
  property: { base: "#97ddfa", accent: "#3fa9ff", rx: .3, ry: -.62, spin: 0 },
  identity: { base: "#aab0ff", accent: "#3f6dff", rx: 0, ry: -.3, spin: 0 },
};

const coreVertex = /* glsl */ `
  uniform sampler2D uShapes;
  uniform float uA, uB, uMix, uTime, uRows, uPixel, uScatter, uMark;
  uniform vec3 uBaseA, uBaseB, uAccentA, uAccentB;
  attribute vec2 aRef;
  attribute vec4 aSeed;
  varying vec3 vColor;
  varying float vAlpha;

  vec4 shape(float s) { return texelFetch(uShapes, ivec2(int(aRef.x), int(aRef.y + s * uRows)), 0); }

  void main() {
    vec4 A = shape(uA);
    vec4 B = shape(uB);
    float delay = aSeed.x * .42;
    float m = smoothstep(delay, delay + .58, uMix);
    float burst = sin(3.14159 * m);
    vec3 p = mix(A.xyz, B.xyz, m);
    // swirl the cloud while it is between two shapes
    float ang = burst * 2.2 * (aSeed.z - .5);
    p.xz = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * p.xz;
    vec3 drift = vec3(sin(aSeed.y * 40. + uTime * .7), cos(aSeed.z * 40. + uTime * .6), sin(aSeed.w * 40. - uTime * .5));
    p += drift * (.012 + burst * uScatter * (.35 + aSeed.y));
    p *= 1. + burst * .18 * aSeed.w;
    // dissolve outwards when the mark leaves the stage
    float gone = 1. - uMark;
    p += normalize(p + drift * .3 + 1e-4) * gone * (1.2 + aSeed.y * 2.4) + drift * gone * .8;

    float accA = step(1.5, A.w), accB = step(1.5, B.w);
    float lit = mix(A.w - 2. * accA, B.w - 2. * accB, m);
    vColor = mix(mix(uBaseA, uAccentA, accA), mix(uBaseB, uAccentB, accB), m);
    vec4 mv = modelViewMatrix * vec4(p, 1.);
    gl_Position = projectionMatrix * mv;
    float twinkle = .78 + .22 * sin(uTime * (1. + aSeed.w * 2.) + aSeed.x * 30.);
    vAlpha = lit * twinkle * (1. + burst * .35) * smoothstep(0., 1., uMark - aSeed.x * .25 * (1. - uMark));
    gl_PointSize = uPixel * (.55 + aSeed.y * .9) * (.65 + lit * .55) / -mv.z;
  }
`;

const coreFragment = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - .5);
    float glow = smoothstep(.5, .0, d);
    glow = glow * glow * (1.6 - d);
    gl_FragColor = vec4(vColor * glow * vAlpha, 1.);
  }
`;

const dustVertex = /* glsl */ `
  uniform float uTravel, uTime, uPixel;
  uniform vec2 uShift;
  attribute vec3 aSeed;
  varying float vAlpha;
  varying vec3 vColor;
  void main() {
    vec3 p = position;
    float depth = 220.;
    p.z = mod(p.z + uTravel, depth) - depth + 4.;
    float near = smoothstep(-8., -36., p.z);
    float far = smoothstep(-depth + 4., -depth + 80., p.z);
    p.xy -= uShift * (1. + aSeed.y);
    p.x += sin(uTime * .17 + aSeed.x * 6.28) * 1.2;
    vec4 mv = modelViewMatrix * vec4(p, 1.);
    gl_Position = projectionMatrix * mv;
    vAlpha = near * far * (.25 + aSeed.z * .5) * (.65 + .35 * sin(uTime * (.6 + aSeed.z * 1.8) + aSeed.x * 40.));
    vColor = mix(vec3(.25, .72, 1.), vec3(.56, .49, 1.), aSeed.x);
    vColor = mix(vColor, vec3(1.), step(.86, aSeed.y) * .7);
    gl_PointSize = min(uPixel * 2.6, uPixel * (.6 + aSeed.z * 1.4) * (40. / -mv.z));
  }
`;

const dustFragment = /* glsl */ `
  varying float vAlpha;
  varying vec3 vColor;
  void main() {
    float glow = smoothstep(.5, 0., length(gl_PointCoord - .5));
    gl_FragColor = vec4(vColor * glow * glow * vAlpha, 1.);
  }
`;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function mountCore(canvas: HTMLCanvasElement, read: () => CoreFrame) {
  const context = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
  if (!context) return () => {};

  const small = window.innerWidth < 900;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new THREE.WebGLRenderer({ canvas, context });
  renderer.setClearColor(0x000000, 1); // the composer re-encodes the clear colour, so keep it pure black
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, .1, 400);
  camera.position.set(0, 0, 9);

  /* ── morphing core ── */
  const COLS = 128;
  const rows = small ? 84 : 200;
  const count = COLS * rows;
  const packed = buildShapes(count);
  const texture = new THREE.DataTexture(packed, COLS, rows * SHAPES.length, THREE.RGBAFormat, THREE.FloatType);
  texture.minFilter = texture.magFilter = THREE.NearestFilter;
  texture.needsUpdate = true;

  const refs = new Float32Array(count * 2);
  const seeds = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    refs[i * 2] = i % COLS;
    refs[i * 2 + 1] = Math.floor(i / COLS);
    for (let c = 0; c < 4; c++) seeds[i * 4 + c] = Math.random();
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  geometry.setAttribute("aRef", new THREE.BufferAttribute(refs, 2));
  geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 4));
  const uniforms = {
    uShapes: { value: texture },
    uA: { value: 0 }, uB: { value: 0 }, uMix: { value: 0 },
    uTime: { value: 0 }, uRows: { value: rows }, uPixel: { value: 1 }, uScatter: { value: .5 }, uMark: { value: 1 },
    uBaseA: { value: new THREE.Color() }, uBaseB: { value: new THREE.Color() },
    uAccentA: { value: new THREE.Color() }, uAccentB: { value: new THREE.Color() },
  };
  const material = new THREE.ShaderMaterial({
    uniforms, vertexShader: coreVertex, fragmentShader: coreFragment,
    transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
  });
  const core = new THREE.Points(geometry, material);
  core.frustumCulled = false;
  const pivot = new THREE.Group();
  pivot.add(core);
  scene.add(pivot);

  /* ── star field ── */
  const dustCount = small ? 1200 : 2800;
  const dustPositions = new Float32Array(dustCount * 3);
  const dustSeeds = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    const along = (Math.random() - .5) * 150;
    const river = Math.random() < .55;
    dustPositions[i * 3] = along + (Math.random() - .5) * (river ? 30 : 160);
    dustPositions[i * 3 + 1] = (river ? along * .42 : 0) + (Math.random() - .5) * (river ? 18 : 110);
    dustPositions[i * 3 + 2] = -Math.random() * 220;
    for (let c = 0; c < 3; c++) dustSeeds[i * 3 + c] = Math.random();
  }
  const dustGeometry = new THREE.BufferGeometry();
  dustGeometry.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));
  dustGeometry.setAttribute("aSeed", new THREE.BufferAttribute(dustSeeds, 3));
  const dustUniforms = { uTravel: { value: 0 }, uTime: { value: 0 }, uPixel: { value: 1 }, uShift: { value: new THREE.Vector2() } };
  const dustMaterial = new THREE.ShaderMaterial({
    uniforms: dustUniforms, vertexShader: dustVertex, fragmentShader: dustFragment,
    transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
  });
  const dust = new THREE.Points(dustGeometry, dustMaterial);
  dust.frustumCulled = false;
  dust.renderOrder = -1;
  scene.add(dust);

  /* ── post ── */
  let composer: EffectComposer | undefined;
  let bloom: UnrealBloomPass | undefined;
  if (!small) {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .7, .35, .32);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
  }

  let width = 0, height = 0, raf = 0, running = false;
  let last = performance.now(), time = 0, spin = 0, travel = 0;
  const colors = SHAPES.map(id => ({ base: new THREE.Color(look[id].base), accent: new THREE.Color(look[id].accent) }));

  function resize() {
    const rect = canvas.getBoundingClientRect();
    if (rect.width === width && rect.height === height) return;
    width = rect.width;
    height = rect.height;
    const ratio = Math.min(window.devicePixelRatio, small ? 2 : 1.6);
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    composer?.setPixelRatio(ratio);
    composer?.setSize(width, height);
    bloom?.resolution.set(width / 2, height / 2);
    camera.aspect = width / Math.max(1, height);
    camera.updateProjectionMatrix();
    uniforms.uPixel.value = ratio * Math.max(.8, height / 900) * (small ? 20 : 17);
    dustUniforms.uPixel.value = ratio * Math.max(1, height / 900) * 2.2;
  }

  function frame(now: number) {
    raf = running ? requestAnimationFrame(frame) : 0;
    const dt = Math.min(.05, (now - last) / 1000);
    last = now;
    resize();
    const f = read();
    if (!reduced) time += dt;

    const A = SHAPES[f.a], B = SHAPES[f.b];
    const m = f.mix;
    uniforms.uA.value = f.a;
    uniforms.uB.value = f.b;
    uniforms.uMix.value = m;
    uniforms.uMark.value = f.mark;
    uniforms.uTime.value = time;
    uniforms.uScatter.value = reduced ? 0 : .55;
    uniforms.uBaseA.value.copy(colors[f.a].base);
    uniforms.uBaseB.value.copy(colors[f.b].base);
    uniforms.uAccentA.value.copy(colors[f.a].accent);
    uniforms.uAccentB.value.copy(colors[f.b].accent);

    // screen px → world units at the pivot depth
    const worldPerPx = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z / Math.max(1, height);
    pivot.position.set((f.x - width / 2) * worldPerPx, -(f.y - height / 2) * worldPerPx, 0);
    pivot.scale.setScalar(f.unit * worldPerPx);
    if (!reduced) spin += dt * lerp(look[A].spin, look[B].spin, m);
    const sway = reduced ? 0 : Math.sin(time * .35) * .12;
    pivot.rotation.set(
      lerp(look[A].rx, look[B].rx, m) + f.pullY * .25 + Math.sin(time * .27) * .04,
      lerp(look[A].ry, look[B].ry, m) + spin + sway + f.pullX * .45,
      0,
    );

    if (!reduced) travel += dt * 1.4;
    dustUniforms.uTime.value = time;
    dustUniforms.uTravel.value = travel + f.travel * 26;
    dustUniforms.uShift.value.set(f.pullX * 4, -f.pullY * 3);

    if (composer) {
      bloom!.strength = .62 + Math.sin(Math.PI * m) * .45;
      composer.render();
    } else renderer.render(scene, camera);
  }

  function start() {
    if (raf) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
  const visibility = new IntersectionObserver(([entry]) => {
    running = entry.isIntersecting && !document.hidden;
    if (running) start();
  });
  visibility.observe(canvas);
  const onVisibility = () => {
    running = !document.hidden && canvas.getBoundingClientRect().bottom > 0;
    if (running) start();
  };
  document.addEventListener("visibilitychange", onVisibility);
  canvas.dataset.ready = "true";

  return () => {
    running = false;
    cancelAnimationFrame(raf);
    visibility.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
    geometry.dispose(); material.dispose(); texture.dispose();
    dustGeometry.dispose(); dustMaterial.dispose();
    composer?.dispose();
    renderer.dispose();
  };
}
