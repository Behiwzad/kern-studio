import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { tiles, type ServiceId } from "./service-gallery-content";
import { createServiceModel } from "./service-orbit-models";

export function mountServiceModel(canvas: HTMLCanvasElement, service: ServiceId) {
  const host = canvas.parentElement;
  const tile = tiles.find(item => item.id === service);
  if (!host || !tile) return;
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!context) return;

  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.28;

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 3000);
  camera.position.z = 950;
  const environment = new RoomEnvironment();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const reflection = pmrem.fromScene(environment, .14);
  scene.environment = reflection.texture;
  scene.environmentIntensity = .72;
  environment.dispose();
  pmrem.dispose();

  scene.add(new THREE.HemisphereLight("#9ebaff", "#1c2037", 1.19));
  const key = new THREE.DirectionalLight("#a5edf5", 1.9);
  key.position.set(-220, 260, 370);
  const rim = new THREE.DirectionalLight("#847dff", 1.65);
  rim.position.set(130, -40, -185);
  scene.add(key, rim);

  let disposed = false;
  let lost = false;
  let raf = 0;
  const land = service === "gis"
    ? new THREE.TextureLoader().load("/media/orbit-land.webp", requestDraw)
    : new THREE.Texture();
  land.colorSpace = THREE.SRGBColorSpace;
  land.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const model = createServiceModel(tile.id, tile.tint, land);
  model.rotation.set(service === "property" ? .44 : .17, service === "gis" ? -.77 : -.31, .022);
  scene.add(model);

  function requestDraw() {
    if (raf || disposed || lost || document.hidden) return;

    raf = requestAnimationFrame(() => {
      raf = 0;
      if (disposed || lost || document.hidden) return;
      const { width, height } = host!.getBoundingClientRect();
      if (!width || !height) return;

      const pixelBudget = Math.sqrt(2_500_000 / (width * height));
      renderer.setPixelRatio(Math.min(Math.max(window.devicePixelRatio, 1.35), 2.25, pixelBudget));
      renderer.setSize(width, height, false);
      camera.left = -width / 2;
      camera.right = width / 2;
      camera.top = height / 2;
      camera.bottom = -height / 2;
      camera.updateProjectionMatrix();
      model.scale.setScalar(Math.min(height * .85, width * .61));
      model.position.y = -height * .012;
      renderer.render(scene, camera);
      host!.dataset.rendered = "true";
    });
  }

  const sizeObserver = new ResizeObserver(requestDraw);
  sizeObserver.observe(host);
  const contextLost = (event: Event) => {
    event.preventDefault();
    lost = true;
    delete host.dataset.rendered;
  };
  const restored = () => {
    lost = false;
    requestDraw();
  };
  canvas.addEventListener("webglcontextlost", contextLost);
  canvas.addEventListener("webglcontextrestored", restored);
  document.addEventListener("visibilitychange", requestDraw);
  requestDraw();

  return () => {
    disposed = true;
    delete host.dataset.rendered;
    cancelAnimationFrame(raf);
    sizeObserver.disconnect();
    canvas.removeEventListener("webglcontextlost", contextLost);
    canvas.removeEventListener("webglcontextrestored", restored);
    document.removeEventListener("visibilitychange", requestDraw);

    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    model.traverse(object => {
      if (!(object instanceof THREE.Mesh || object instanceof THREE.Line)) return;

      geometries.add(object.geometry);
      for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
        materials.add(material);
      }
    });
    geometries.forEach(geometry => geometry.dispose());
    materials.forEach(material => material.dispose());
    reflection.dispose();
    land.dispose();
    renderer.dispose();
    queueMicrotask(() => {
      if (!canvas.isConnected) renderer.forceContextLoss();
    });
  };
}
