import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type { ServiceId } from "./service-gallery-content";

type Point = [number, number, number];
type Segment = [Point, Point];

function makeKit(tint: string) {
  const tintColor = new THREE.Color(tint);
  const glass = new THREE.MeshPhysicalMaterial({
    color: tintColor.clone().multiplyScalar(.32), transparent: true, opacity: .58,
    metalness: .39, roughness: .16, clearcoat: 1, clearcoatRoughness: .085,
    emissive: tintColor.clone().multiplyScalar(.045), envMapIntensity: .55, depthWrite: true,
  });
  glass.onBeforeCompile = shader => {
    shader.uniforms.studioRimTint = { value: tintColor.clone().lerp(new THREE.Color("#83ddff"), .27) };
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform vec3 studioRimTint;")
      .replace("#include <opaque_fragment>", `
        float glassRim = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 2.7);
        outgoingLight += studioRimTint * glassRim * 0.44;
        #include <opaque_fragment>
      `);
  };
  const alloy = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#142b46").lerp(tintColor, .13), metalness: .66, roughness: .25,
    clearcoat: .8, emissive: tintColor.clone().multiplyScalar(.024), envMapIntensity: .52,
  });
  const trim = new THREE.MeshBasicMaterial({ color: tintColor.clone().lerp(new THREE.Color("#defaff"), .3) });
  const edge = new THREE.LineBasicMaterial({ color: tintColor, transparent: true, opacity: .72 });
  const faint = new THREE.LineBasicMaterial({ color: tintColor, transparent: true, opacity: .25 });

  function piece(parent: THREE.Group, geometry: THREE.BufferGeometry, material: THREE.Material, point: Point = [0, 0, 0], outline = false) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...point);
    if (outline) mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geometry, 34), edge));
    parent.add(mesh);
    return mesh;
  }

  function block(parent: THREE.Group, size: Point, point: Point, material: THREE.Material = glass, radius = .055) {
    return piece(parent, new RoundedBoxGeometry(...size, 2, Math.min(radius, ...size.map(v => v / 3))), material, point, true);
  }

  function ball(parent: THREE.Group, radius: number, point: Point, material: THREE.Material = trim) {
    return piece(parent, new THREE.SphereGeometry(radius, 20, 12), material, point);
  }

  function path(parent: THREE.Group, points: Point[], material: THREE.LineBasicMaterial = edge) {
    parent.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points.map(point => new THREE.Vector3(...point))), material));
  }

  function etch(parent: THREE.Group, segments: Segment[], material: THREE.LineBasicMaterial = faint) {
    parent.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(
      segments.flatMap(segment => segment.map(point => new THREE.Vector3(...point))),
    ), material));
  }

  function frame(parent: THREE.Group, x: number, y: number, z: number, width: number, height: number) {
    const left = x - width / 2;
    const bottom = y - height / 2;
    path(parent, [[left, bottom, z], [left + width, bottom, z], [left + width, bottom + height, z], [left, bottom + height, z], [left, bottom, z]], faint);
  }

  function rod(parent: THREE.Group, from: Point, to: Point, radius = .026, material: THREE.Material = trim) {
    const start = new THREE.Vector3(...from);
    const direction = new THREE.Vector3(...to).sub(start);
    const mesh = piece(parent, new THREE.CylinderGeometry(radius, radius, direction.length(), 8), material);
    mesh.position.copy(start.addScaledVector(direction, .5));
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  }

  function ring(parent: THREE.Group, radius: number, radiusTube: number, rotation: Point = [0, 0, 0], material: THREE.Material = glass, point?: Point) {
    const result = piece(parent, new THREE.TorusGeometry(radius, radiusTube, 8, 68), material, point);
    result.rotation.set(...rotation);
    return result;
  }

  return { glass, alloy, trim, edge, faint, piece, block, ball, path, etch, frame, rod, ring };
}

type Kit = ReturnType<typeof makeKit>;

function workflow(object: THREE.Group, kit: Kit) {
  const nodes: Point[] = [[-.93, -.53, .08], [-.66, .55, .24], [.15, -.16, .46], [.98, .51, -.14], [1.06, -.66, -.27]];
  const links = [[0, 2], [1, 2], [2, 3], [2, 4]];
  for (const [from, to] of links) {
    const start = nodes[from];
    const end = nodes[to];
    kit.rod(object, start, end, .021);
    const midpoint = start.map((coord, dimension) => (coord + end[dimension]) / 2) as Point;
    kit.ball(object, .048, midpoint);
    kit.etch(object, [-.07, .07].map(offset => [
      [start[0], start[1] + offset, start[2] + .085],
      [end[0], end[1] + offset, end[2] + .085],
    ]), kit.edge);
  }
  nodes.forEach((node, index) => {
    const side = index === 2 ? .82 : .56;
    const [x, y, z] = node;
    kit.block(object, [side, side, side], node, index === 1 ? kit.alloy : kit.glass);
    const face = z + side / 2 + .019;
    kit.block(object, [side * .50, side * .50, .031], [x, y, face], kit.alloy);
    kit.block(object, [side * .20, side * .20, .017], [x, y, face + .02], kit.trim);
    kit.frame(object, x, y, face + .017, side * .69, side * .68);
    const pins: Segment[] = [];
    for (const lane of [-.16, -.07, .07, .16]) {
      pins.push([[x + lane, y - side * .3, face], [x + lane, y - side * .45, face]]);
      pins.push([[x + lane, y + side * .3, face], [x + lane, y + side * .45, face]]);
    }
    kit.etch(object, pins, kit.edge);
  });
}

function agents(object: THREE.Group, kit: Kit) {
  kit.piece(object, new THREE.IcosahedronGeometry(.64, 1), kit.glass, [0, 0, 0], true);
  kit.piece(object, new THREE.IcosahedronGeometry(.44, 0), kit.alloy, [0, 0, .04], true);
  kit.ball(object, .21, [0, 0, .21], kit.trim);
  kit.ring(object, .77, .008, [.12, .18, .58], kit.trim);
  const loopRotations: Point[] = [[.69, .08, -.36], [-.89, .51, .76], [.36, -.91, 1.47]];
  loopRotations.forEach((rotation, index) => {
    const loop = new THREE.Group();
    loop.rotation.set(...rotation);
    object.add(loop);
    kit.ring(loop, 1.23, .042);
    kit.ring(loop, 1.32, .013, [0, 0, 0], kit.trim);
    const ticks: Segment[] = [];
    for (let i = 0; i < 36; i++) {
      const angle = i * Math.PI / 18;
      ticks.push([
        [Math.cos(angle) * 1.23, Math.sin(angle) * 1.23, .025],
        [Math.cos(angle) * (i % 6 === 0 ? 1.335 : 1.285), Math.sin(angle) * (i % 6 === 0 ? 1.335 : 1.285), .025],
      ]);
    }
    kit.etch(loop, ticks, kit.edge);
    [-.47 + index * 1.8, 2.22 + index * 1.4].forEach((angle, node) => {
      const point: Point = [Math.cos(angle) * 1.23, Math.sin(angle) * 1.23, 0];
      kit.ball(loop, node ? .111 : .169, point, kit.glass);
      kit.ball(loop, .037, point, kit.trim);
    });
  });
}

function globe(object: THREE.Group, kit: Kit, map: THREE.Texture) {
  kit.ball(object, .87, [0, 0, 0], kit.alloy);
  const surface = new THREE.MeshBasicMaterial({
    map, transparent: true, opacity: .93, color: "#b8f4ff", depthWrite: false,
  });
  kit.piece(object, new THREE.SphereGeometry(.884, 56, 32), surface);
  for (let index = 0; index < 8; index++) kit.ring(object, .888, .0032, [0, index * Math.PI / 8, 0], kit.glass);
  for (const latitude of [-55, -32, 0, 32, 55]) {
    const radians = latitude * Math.PI / 180;
    kit.ring(object, .89 * Math.cos(radians), .0038, [Math.PI / 2, 0, 0], kit.glass, [0, .89 * Math.sin(radians), 0]);
  }
  kit.ring(object, 1.16, .012, [.93, -.18, -.36], kit.trim);
  kit.ring(object, 1.24, .01, [-.93, .21, .23], kit.glass);
  kit.ball(object, .057, [-1.13, -.3, .12]);
  const pins = [new THREE.Vector3(.46, .45, .66), new THREE.Vector3(-.31, .26, .81), new THREE.Vector3(.31, -.37, .77)]
    .map(point => point.setLength(.899));
  for (const pin of pins) {
    kit.ball(object, .024, pin.toArray(), kit.trim);
    kit.rod(object, pin.toArray(), pin.clone().multiplyScalar(1.10).toArray(), .008, kit.trim);
  }
  for (const [from, to] of [[pins[0], pins[1]], [pins[1], pins[2]]]) {
    const points = Array.from({ length: 19 }, (_, i) => {
      const fraction = i / 18;
      return from.clone().lerp(to, fraction).setLength(.905 + .14 * Math.sin(Math.PI * fraction)).toArray();
    });
    kit.path(object, points, kit.edge);
  }
}

function dashboard(object: THREE.Group, kit: Kit) {
  [-.31, .26, .84].forEach((y, level) => {
    kit.block(object, [2.28 - level * .12, .29, 1.33], [.04 * level, y - .39, 0], level === 0 ? kit.alloy : kit.glass);
    for (let index = 0; index < 3; index++) {
      kit.ball(object, .038, [-.83 + index * .18, y - .37, .66], kit.trim);
    }
    const vents: Segment[] = [];
    for (let index = 0; index < 8; index++) {
      const x = -.31 + index * .095;
      vents.push([[x, y - .45, .668], [x, y - .38, .668]]);
    }
    kit.etch(object, vents, kit.edge);
    kit.frame(object, .15, y - .392, .67, 1.05, .142);
    kit.block(object, [1.57, .034, .99], [.03, y - .245, -.06], kit.alloy);
  });
  const values = [.34, .56, .46, .82, 1.01];
  values.forEach((height, index) => {
    const x = -.77 + .39 * index;
    kit.block(object, [.20, height, .33], [x, .59 + height / 2, -.15], index % 2 ? kit.glass : kit.alloy);
    kit.block(object, [.19, .035, .32], [x, .62 + height, -.15], kit.trim);
    kit.ball(object, .033, [x, .74 + height, -.15], kit.trim);
    kit.etch(object, Array.from({ length: 3 }, (_, tick) => [
      [x - .075, .66 + tick * height / 3, .02],
      [x + .075, .66 + tick * height / 3, .02],
    ]));
  });
  kit.path(object, values.map((height, index) => [-.77 + .39 * index, .74 + height, -.15]));
}

function browserWindow(object: THREE.Group, kit: Kit) {
  for (const layer of [2, 1, 0]) {
    const pane = new THREE.Group();
    pane.position.set(layer * .22, layer * .17, -layer * .27);
    object.add(pane);
    kit.block(pane, [2.22, 1.42, .12], [0, 0, 0], layer === 0 ? kit.alloy : kit.glass);
    if (layer === 2) continue;
    kit.rod(pane, [-.92, .43, .072], [.9, .43, .072], .012);
    for (let j = 0; j < 3; j++) kit.ball(pane, .033, [-.87 + j * .13, .56, .077]);
    kit.block(pane, [.86, .46, .035], [-.43, .06, .078], kit.glass);
    kit.frame(pane, -.43, .06, .103, .86, .46);
    kit.etch(pane, [
      [[-.81, -.13, .108], [-.55, .12, .108]],
      [[-.55, .12, .108], [-.38, -.005, .108]],
      [[-.38, -.005, .108], [-.22, .12, .108]],
      [[-.22, .12, .108], [-.03, -.13, .108]],
      [[-.05, .565, .071], [.88, .565, .071]],
    ], kit.edge);
    for (let j = 0; j < 3; j++) {
      kit.block(pane, [.74 - j * .12, .039, .014], [.46 - j * .062, .22 - j * .134, .075], j ? kit.glass : kit.trim);
    }
    for (const x of [-.60, 0, .60]) {
      kit.block(pane, [.49, .12, .027], [x, -.423, .075], kit.glass);
      kit.etch(pane, [[[x - .19, -.415, .096], [x + .122, -.415, .096]]], kit.edge);
    }
  }
}

function identity(object: THREE.Group, kit: Kit) {
  const book = new THREE.Group();
  book.rotation.set(0, -.19, -.18);
  book.position.set(-.48, .09, .15);
  object.add(book);
  kit.block(book, [1.2, 1.62, .24], [0, 0, 0], kit.alloy);
  kit.block(book, [1.11, 1.53, .069], [.012, .012, .153], kit.glass);
  kit.frame(book, 0, 0, .195, .95, 1.35);
  for (const z of [-.08, -.035, .015, .061]) {
    kit.path(book, [[-.57, -.765, z], [.58, -.765, z], [.58, .747, z]], kit.edge);
  }
  kit.rod(book, [-.24, -.33, .24], [-.24, .37, .24], .061);
  kit.rod(book, [-.23, .06, .24], [.23, -.37, .24], .061);
  kit.ball(book, .12, [.16, .29, .25], kit.trim);
  kit.etch(book, [
    [[-.32, -.53, .199], [.35, -.53, .199]],
    [[-.32, -.60, .199], [.16, -.60, .199]],
    [[-.32, .57, .199], [.19, .57, .199]],
  ], kit.faint);
  const fan = new THREE.Group();
  fan.position.set(.69, -.34, -.04);
  fan.rotation.z = .2;
  object.add(fan);
  [.2, -.18, -.55].forEach((angle, index) => {
    const card = new THREE.Group();
    card.rotation.z = angle;
    card.position.z = index * .1;
    fan.add(card);
    kit.block(card, [.49, 1.19, .081], [0, .26, 0], index % 2 ? kit.alloy : kit.glass);
    kit.block(card, [.35, .25, .021], [0, .61, .06], index % 2 ? kit.glass : kit.trim);
    kit.ball(card, .051, [0, -.23, .066], kit.trim);
    kit.frame(card, 0, .26, .05, .37, .99);
    kit.etch(card, [-.01, .10, .22].map(y => [[-.13, y, .057], [.12, y, .057]]), kit.edge);
  });
}

function phones(object: THREE.Group, kit: Kit) {
  [.62, -.53].forEach((x, index) => {
    const phone = new THREE.Group();
    phone.position.set(x, index ? -.11 : .12, index ? .29 : -.15);
    phone.rotation.set(.04, index ? -.14 : .21, index ? .13 : -.16);
    object.add(phone);
    kit.block(phone, [.89, 1.76, .15], [0, 0, 0], kit.alloy, .14);
    kit.block(phone, [.74, 1.55, .027], [0, 0, .087], kit.glass, .11);
    kit.frame(phone, 0, -.015, .111, .67, 1.41);
    kit.block(phone, [.28, .082, .04], [0, .634, .12], kit.alloy, .037);
    kit.ball(phone, .022, [.09, .637, .147], kit.trim);
    kit.block(phone, [.034, .25, .055], [-.454, .285, 0], kit.trim, .01);
    kit.block(phone, [.034, .17, .055], [.452, .18, 0], kit.alloy, .01);
    kit.block(phone, [.52, .32, .021], [0, .27, .121], kit.glass, .04);
    kit.ring(phone, .092, .012, [0, 0, 0], kit.trim, [.14, .27, .145]);
    kit.etch(phone, [
      [[-.24, .35, .146], [-.13, .35, .146]],
      [[-.24, .29, .146], [-.10, .29, .146]],
      [[-.24, .22, .146], [-.16, .22, .146]],
    ], kit.edge);
    for (let row = 0; row < 3; row++) {
      kit.block(phone, [.47 - row * .047, .055, .026], [0, -.055 - row * .168, .128], row ? kit.glass : kit.trim);
    }
    kit.block(phone, [.22, .018, .02], [0, -.656, .128], kit.trim);
    for (const button of [-.23, 0, .23]) {
      kit.ball(phone, .026, [button, -.54, .127], kit.glass);
    }
  });
}

function spatial(object: THREE.Group, kit: Kit) {
  kit.piece(object, new THREE.IcosahedronGeometry(.77, 0), kit.alloy, [0, 0, 0], true);
  const lens = new THREE.Group();
  lens.position.z = .58;
  object.add(lens);
  kit.ring(lens, .34, .095);
  kit.ring(lens, .381, .017, [0, 0, 0], kit.trim, [0, 0, .061]);
  kit.ring(lens, .21, .033, [0, 0, 0], kit.trim, [0, 0, .116]);
  kit.ball(lens, .162, [0, 0, .049], kit.glass);
  kit.ring(lens, .133, .013, [0, 0, 0], kit.trim, [0, 0, .142]);
  const reticle: Segment[] = [];
  for (let i = 0; i < 16; i++) {
    const angle = i * Math.PI / 8;
    reticle.push([[Math.cos(angle) * .27, Math.sin(angle) * .27, .099],
      [Math.cos(angle) * .326, Math.sin(angle) * .326, .099]]);
  }
  kit.etch(lens, reticle, kit.edge);
  kit.ring(object, 1.0, .009, [.26, -.91, -.44], kit.glass);
  const cage = new THREE.IcosahedronGeometry(1.13, 0);
  object.add(new THREE.LineSegments(new THREE.EdgesGeometry(cage), kit.faint));
  const positions = cage.attributes.position;
  const used = new Set<string>();
  for (let index = 0; index < positions.count; index++) {
    const point: Point = [positions.getX(index), positions.getY(index), positions.getZ(index)];
    const key = point.map(v => v.toFixed(2)).join(",");
    if (used.has(key)) continue;
    used.add(key);
    kit.ball(object, .043, point, kit.trim);
  }
  cage.dispose();
}

function property(object: THREE.Group, kit: Kit) {
  const plan = new THREE.Group();
  plan.rotation.x = .04;
  object.add(plan);
  kit.block(plan, [2.26, .18, 1.71], [0, -.52, 0], kit.alloy);
  kit.block(plan, [2.1, .11, 1.5], [0, -.36, 0], kit.glass);
  kit.block(plan, [2.10, .22, .067], [0, -.194, -.74], kit.glass);
  kit.block(plan, [2.10, .078, .067], [0, .49, -.74], kit.alloy);
  for (const x of [-1.02, -.52, -.02, .48, 1.02]) {
    kit.block(plan, [.055, .69, .067], [x, .155, -.74], kit.alloy);
  }
  kit.block(plan, [2.04, .045, .06], [0, .16, -.74], kit.trim);
  kit.block(plan, [.068, .91, 1.48], [-1.04, .07, .01], kit.glass);
  kit.block(plan, [.07, .79, .64], [.27, .04, -.46], kit.glass);
  kit.block(plan, [.78, .24, .31], [-.53, -.17, -.49], kit.alloy);
  kit.block(plan, [.69, .29, .085], [-.53, -.025, -.59], kit.glass);
  kit.block(plan, [.37, .18, .32], [-.46, -.21, .08], kit.glass);
  kit.block(plan, [.56, .22, .64], [.66, -.201, -.35], kit.alloy);
  kit.block(plan, [.48, .074, .18], [.66, -.06, -.54], kit.glass);
  kit.block(plan, [.54, .035, .41], [-.57, -.281, .24], kit.alloy);
  kit.block(plan, [.40, .043, .29], [-.56, -.207, .11], kit.glass);
  kit.block(plan, [.11, .4, .11], [-.86, -.075, .41], kit.alloy);
  kit.piece(plan, new THREE.ConeGeometry(.15, .116, 16), kit.glass, [-.86, .14, .41], true);
  kit.etch(plan, Array.from({ length: 13 }, (_, i) => {
    const x = -.97 + i * .16;
    return [[x, -.295, -.67], [x, -.295, .67]];
  }), kit.faint);
  kit.frame(plan, -.46, .18, -.069, .20, .26);
  kit.ring(object, 1.38, .015, [Math.PI / 2, 0, 0], kit.trim, [0, -.38, 0]);
  kit.ring(object, 1.30, .007, [Math.PI / 2, 0, 0], kit.glass, [0, -.377, 0]);
  kit.etch(object, Array.from({ length: 28 }, (_, index) => {
    const angle = index * Math.PI / 14;
    return [[Math.cos(angle) * 1.31, -.376, Math.sin(angle) * 1.31], [Math.cos(angle) * 1.38, -.376, Math.sin(angle) * 1.38]];
  }), kit.edge);
  kit.ball(object, .051, [1.25, -.38, .54], kit.trim);
  kit.ball(object, .052, [-.93, -.38, -.95], kit.trim);
  kit.rod(object, [.67, -.18, .29], [.67, .63, .29], .013);
  kit.ring(object, .092, .016, [0, 0, 0], kit.trim, [.67, .68, .29]);
}

export function createServiceModel(id: ServiceId, tint: string, map: THREE.Texture) {
  const object = new THREE.Group();
  const kit = makeKit(tint);
  const builders = { automation: workflow, agents, systems: dashboard, gis: globe, corporate: browserWindow, identity, mobile: phones, spatial, property };
  builders[id](object, kit, map);
  const box = new THREE.Box3().setFromObject(object);
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  object.position.sub(center);
  const model = new THREE.Group();
  model.add(object);
  model.scale.setScalar(1 / Math.max(size.x, size.y, size.z));
  const pivot = new THREE.Group();
  pivot.add(model);
  const usedMaterials = new Set<THREE.Material>();
  object.traverse((child) => {
    if (child instanceof THREE.Mesh || child instanceof THREE.Line) usedMaterials.add(child.material);
  });
  for (const material of Object.values(kit)) {
    if (material instanceof THREE.Material && !usedMaterials.has(material)) material.dispose();
  }
  return pivot;
}
