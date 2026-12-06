import { sitePath } from "./site-path";
import * as THREE from "three";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";

/** Poly Haven HDRIs (CC0): kloofendal_48d_partly_cloudy_puresky (day) and qwantani_moonrise_puresky (night). */
const HDRI = { light: sitePath("/hdri/day_1k.hdr"), dark: sitePath("/hdri/night_1k.hdr") } as const;
type Theme = keyof typeof HDRI;

const theme = (): Theme => document.documentElement.dataset.theme === "dark" ? "dark" : "light";

const hdrCache = new Map<Theme, Promise<THREE.DataTexture>>();
function loadHdr(which: Theme) {
  let promise = hdrCache.get(which);
  if (!promise) {
    promise = new HDRLoader().loadAsync(HDRI[which]).then(texture => {
      texture.mapping = THREE.EquirectangularReflectionMapping;
      return texture;
    });
    hdrCache.set(which, promise);
  }
  return promise;
}

type Stage = {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  onTheme: (which: Theme) => void;
  frame: (t: number, dt: number) => void;
};

/** Shared plumbing: sizing, theme-aware HDRI environment, visibility-paused render loop. */
function run(canvas: HTMLCanvasElement, build: (stage: Omit<Stage, "frame" | "onTheme">) => Pick<Stage, "frame" | "onTheme">) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, .1, 100);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const { frame, onTheme } = build({ renderer, scene, camera });

  let disposed = false;
  let envTarget: THREE.WebGLRenderTarget | undefined;
  async function applyTheme() {
    const which = theme();
    const hdr = await loadHdr(which);
    if (disposed || which !== theme()) return;
    envTarget?.dispose();
    envTarget = pmrem.fromEquirectangular(hdr);
    scene.environment = envTarget.texture;
    onTheme(which);
    renderer.render(scene, camera);
    canvas.classList.add("is-ready");
  }

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (envTarget) renderer.render(scene, camera);
  }

  let raf = 0, visible = false, last = performance.now(), t = 0;
  function tick(now: number) {
    if (!visible) { raf = 0; return; }
    raf = requestAnimationFrame(tick);
    const dt = Math.min(.05, (now - last) / 1000);
    last = now;
    if (!envTarget) return;
    if (!reduced.matches) t += dt;
    frame(t, dt);
    renderer.render(scene, camera);
  }

  const sizer = new ResizeObserver(resize);
  sizer.observe(canvas);
  const seen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  });
  seen.observe(canvas);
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
    envTarget?.dispose();
    pmrem.dispose();
    scene.traverse(object => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose();
        (Array.isArray(object.material) ? object.material : [object.material]).forEach(m => m.dispose());
      }
    });
    renderer.dispose();
  };
}

/** The KERN mark (public/kern-mark.svg) rebuilt as polished tubes lit by the sky HDRI. */
export function mountHeroMark(canvas: HTMLCanvasElement, pointer: { x: number; y: number }) {
  return run(canvas, ({ renderer, scene, camera }) => {
    camera.position.set(0, 0, 6.4);
    const P = (x: number, y: number, z = 0) => new THREE.Vector3((x - 100) / 100, -(y - 100) / 100, z);
    const R = .18;

    const chrome = new THREE.MeshPhysicalMaterial({ color: 0xf4f7ff, metalness: 1, roughness: .12, clearcoat: 1, clearcoatRoughness: .05 });
    const blue = new THREE.MeshPhysicalMaterial({ color: 0x2f5bff, metalness: .05, roughness: .1, clearcoat: 1, clearcoatRoughness: .03, emissive: 0x2f5bff, emissiveIntensity: 0 });

    const stem = new THREE.LineCurve3(P(56, 38), P(56, 162));
    const diagonal = new THREE.CurvePath<THREE.Vector3>();
    let previous = P(56, 57.44);
    for (let i = 1; i <= 14; i++) {
      const a = Math.PI - (Math.PI / 4) * (i / 14);
      const next = P(96 + 40 * Math.cos(a), 57.44 + 40 * Math.sin(a));
      diagonal.add(new THREE.LineCurve3(previous, next));
      previous = next;
    }
    diagonal.add(new THREE.LineCurve3(previous, P(144, 162)));

    const mark = new THREE.Group();
    mark.add(new THREE.Mesh(new THREE.TubeGeometry(stem, 1, R, 48), chrome));
    mark.add(new THREE.Mesh(new THREE.TubeGeometry(diagonal, 160, R, 48), chrome));
    const cap = new THREE.SphereGeometry(R, 48, 32);
    for (const [x, y] of [[56, 38], [56, 162], [144, 162]]) {
      const end = new THREE.Mesh(cap, chrome);
      end.position.copy(P(x, y));
      mark.add(end);
    }
    const dot = new THREE.Mesh(new THREE.SphereGeometry(.3, 64, 48), blue);
    dot.position.copy(P(132, 50, .16));
    mark.add(dot);

    const box = new THREE.Box3().setFromObject(mark);
    mark.position.sub(box.getCenter(new THREE.Vector3()));
    const pivot = new THREE.Group();
    pivot.add(mark);
    scene.add(pivot);

    let px = 0, py = 0;
    return {
      onTheme(which) {
        renderer.toneMappingExposure = which === "dark" ? 1.35 : 1.2;
        blue.emissiveIntensity = which === "dark" ? .35 : 0;
        chrome.color.set(which === "dark" ? 0xdfe6ff : 0xf4f7ff);
        scene.environmentRotation.set(0, which === "dark" ? 2.6 : 2.2, 0);
      },
      frame(t) {
        px += (pointer.x - px) * .06;
        py += (pointer.y - py) * .06;
        pivot.rotation.y = Math.sin(t * .45) * .38 + px * .6;
        pivot.rotation.x = Math.sin(t * .32) * .08 + py * .35;
        pivot.position.y = Math.sin(t * .9) * .05;
        dot.position.z = .16 + Math.sin(t * 1.3) * .05;
      },
    };
  });
}

/** A Poly Haven model (Camera 01, CC0) on a slow turntable that can be dragged. */
export function mountModel(canvas: HTMLCanvasElement, url: string) {
  return run(canvas, ({ renderer, scene, camera }) => {
    camera.position.set(0, .25, 4);
    camera.lookAt(0, 0, 0);
    const turntable = new THREE.Group();
    scene.add(turntable);

    void import("three/addons/loaders/GLTFLoader.js").then(({ GLTFLoader }) => new GLTFLoader().loadAsync(url)).then(gltf => {
      const model = gltf.scene;
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      model.scale.setScalar(1.9 / Math.max(size.x, size.y, size.z));
      box.setFromObject(model);
      model.position.sub(box.getCenter(new THREE.Vector3()));
      turntable.add(model);
      canvas.classList.add("has-model");
    }).catch(() => {});

    let drag = false, lastX = 0, spin = 0, velocity = 0;
    canvas.addEventListener("pointerdown", event => { drag = true; lastX = event.clientX; canvas.setPointerCapture(event.pointerId); });
    canvas.addEventListener("pointermove", event => {
      if (!drag) return;
      velocity = (event.clientX - lastX) * .01;
      spin += velocity;
      lastX = event.clientX;
    });
    const release = () => { drag = false; };
    canvas.addEventListener("pointerup", release);
    canvas.addEventListener("pointercancel", release);

    return {
      onTheme(which) {
        renderer.toneMappingExposure = which === "dark" ? 1.25 : 1;
        scene.environmentRotation.set(0, 1.4, 0);
      },
      frame(t, dt) {
        if (!drag) {
          velocity *= .94;
          spin += velocity + dt * .35;
        }
        turntable.rotation.y = spin - .6;
        turntable.rotation.x = .12 + Math.sin(t * .6) * .03;
      },
    };
  });
}
