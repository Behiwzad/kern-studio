/**
 * Procedural particle shapes for the KERN core. Every shape returns exactly `n`
 * points as [x, y, z, w] in a roughly ±1.3 unit space. `w` is brightness (0–1);
 * adding 2 marks the point as an accent-coloured particle.
 */

export const SHAPES = ["kern", "corporate", "mobile", "agents", "automation", "systems", "gis", "spatial", "property", "identity"] as const;
export type ShapeId = (typeof SHAPES)[number];

type V = [number, number, number];

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

class Builder {
  data: Float32Array;
  i = 0;
  r: () => number;
  constructor(public n: number, seed: number) {
    this.data = new Float32Array(n * 4);
    this.r = rng(seed);
  }
  get left() { return this.n - this.i; }
  push(x: number, y: number, z: number, w: number, accent = false) {
    if (this.i >= this.n) return;
    const o = this.i++ * 4;
    this.data[o] = x; this.data[o + 1] = y; this.data[o + 2] = z;
    this.data[o + 3] = Math.min(1, Math.max(0, w)) + (accent ? 2 : 0);
  }
  /** count from a fraction of the total budget */
  c(fraction: number) { return Math.round(this.n * fraction); }
  jitter(s: number) { return (this.r() - .5) * s; }

  segment(a: V, b: V, count: number, w: number, accent = false, jit = .006) {
    for (let k = 0; k < count; k++) {
      const t = this.r();
      this.push(a[0] + (b[0] - a[0]) * t + this.jitter(jit), a[1] + (b[1] - a[1]) * t + this.jitter(jit), a[2] + (b[2] - a[2]) * t + this.jitter(jit), w, accent);
    }
  }
  /** distribute `count` points over a polyline proportional to length */
  polyline(points: V[], count: number, w: number, accent = false, jit = .006) {
    const lengths = points.slice(1).map((p, k) => Math.hypot(p[0] - points[k][0], p[1] - points[k][1], p[2] - points[k][2]));
    const total = lengths.reduce((a, b) => a + b, 0) || 1;
    lengths.forEach((len, k) => this.segment(points[k], points[k + 1], Math.round(count * len / total), w, accent, jit));
  }
  rect(cx: number, cy: number, z: number, w: number, h: number, count: number, bright: number, accent = false, radius = 0) {
    const pts: V[] = [];
    const r = Math.min(radius, w / 2, h / 2);
    const steps = 6;
    const corner = (x: number, y: number, a0: number) => {
      for (let s = 0; s <= steps; s++) {
        const a = a0 + (s / steps) * Math.PI / 2;
        pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r, z]);
      }
    };
    const l = cx - w / 2, rr = cx + w / 2, b = cy - h / 2, t = cy + h / 2;
    if (r > 0) {
      corner(rr - r, t - r, 0); corner(l + r, t - r, Math.PI / 2); corner(l + r, b + r, Math.PI); corner(rr - r, b + r, Math.PI * 1.5);
      pts.push(pts[0]);
    } else pts.push([l, b, z], [rr, b, z], [rr, t, z], [l, t, z], [l, b, z]);
    this.polyline(pts, count, bright, accent);
  }
  fillRect(cx: number, cy: number, z: number, w: number, h: number, count: number, bright: number, accent = false) {
    for (let k = 0; k < count; k++) this.push(cx + (this.r() - .5) * w, cy + (this.r() - .5) * h, z + this.jitter(.01), bright * (.6 + this.r() * .4), accent);
  }
  boxEdges(c: V, s: V, count: number, bright: number, accent = false) {
    const [x, y, z] = c, [w, h, d] = s.map(v => v / 2);
    const P = (a: number, b: number, e: number): V => [x + a * w, y + b * h, z + e * d];
    const edges: [V, V][] = [
      [P(-1, -1, -1), P(1, -1, -1)], [P(-1, 1, -1), P(1, 1, -1)], [P(-1, -1, 1), P(1, -1, 1)], [P(-1, 1, 1), P(1, 1, 1)],
      [P(-1, -1, -1), P(-1, 1, -1)], [P(1, -1, -1), P(1, 1, -1)], [P(-1, -1, 1), P(-1, 1, 1)], [P(1, -1, 1), P(1, 1, 1)],
      [P(-1, -1, -1), P(-1, -1, 1)], [P(1, -1, -1), P(1, -1, 1)], [P(-1, 1, -1), P(-1, 1, 1)], [P(1, 1, -1), P(1, 1, 1)],
    ];
    const total = edges.reduce((sum, [a, b]) => sum + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), 0);
    for (const [a, b] of edges) this.segment(a, b, Math.round(count * Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / total), bright, accent);
  }
  boxSurface(c: V, s: V, count: number, bright: number, accent = false) {
    for (let k = 0; k < count; k++) {
      const p: V = [(this.r() - .5) * s[0], (this.r() - .5) * s[1], (this.r() - .5) * s[2]];
      const axis = Math.floor(this.r() * 3);
      p[axis] = (this.r() < .5 ? -.5 : .5) * s[axis];
      this.push(c[0] + p[0], c[1] + p[1], c[2] + p[2], bright * (.55 + this.r() * .45), accent);
    }
  }
  sphere(c: V, radius: number, count: number, bright: number, accent = false, shell = 1) {
    for (let k = 0; k < count; k++) {
      const u = this.r() * 2 - 1, a = this.r() * Math.PI * 2, s = Math.sqrt(1 - u * u);
      const rad = radius * (shell === 1 ? 1 : Math.cbrt(shell + this.r() * (1 - shell)));
      this.push(c[0] + s * Math.cos(a) * rad, c[1] + u * rad, c[2] + s * Math.sin(a) * rad, bright * (.6 + this.r() * .4), accent);
    }
  }
  ring(c: V, radius: number, count: number, bright: number, tiltX = 0, tiltZ = 0, accent = false, jit = .01) {
    for (let k = 0; k < count; k++) {
      const a = this.r() * Math.PI * 2;
      let x = Math.cos(a) * radius, y = 0, z = Math.sin(a) * radius;
      [y, z] = [y * Math.cos(tiltX) - z * Math.sin(tiltX), y * Math.sin(tiltX) + z * Math.cos(tiltX)];
      [x, y] = [x * Math.cos(tiltZ) - y * Math.sin(tiltZ), x * Math.sin(tiltZ) + y * Math.cos(tiltZ)];
      this.push(c[0] + x + this.jitter(jit), c[1] + y + this.jitter(jit), c[2] + z + this.jitter(jit), bright, accent);
    }
  }
  /** soft atmosphere so every shape uses the full budget */
  halo(radius = 1.7, bright = .18) {
    while (this.left > 0) {
      const u = this.r() * 2 - 1, a = this.r() * Math.PI * 2, s = Math.sqrt(1 - u * u), rad = radius * Math.cbrt(.25 + this.r() * .75);
      this.push(s * Math.cos(a) * rad, u * rad * .75, s * Math.sin(a) * rad, bright * this.r(), this.r() < .2);
    }
    return this.data;
  }
}

/* ───────────── shapes ───────────── */

function kern(n: number) {
  const b = new Builder(n, 11);
  const map = (x: number, y: number): [number, number] => [(x - 100) / 82, -(y - 100) / 82];
  // tube strokes of the K (vertical stem + curved leg)
  const stem: V[] = [[56, 38, 0], [56, 162, 0]];
  const leg: V[] = [[56, 57.4, 0], [57.3, 67, 0], [61, 76.5, 0], [67.7, 85.7, 0], [144, 162, 0]];
  const tube = (path: V[], count: number) => {
    const pts = path.map(([x, y]) => map(x, y));
    const lengths = pts.slice(1).map((p, k) => Math.hypot(p[0] - pts[k][0], p[1] - pts[k][1]));
    const total = lengths.reduce((a, c) => a + c, 0);
    const R = 18 / 82;
    for (let k = 0; k < count; k++) {
      let t = b.r() * total, seg = 0;
      while (seg < lengths.length - 1 && t > lengths[seg]) { t -= lengths[seg]; seg++; }
      const f = t / lengths[seg];
      const [ax, ay] = pts[seg], [bx, by] = pts[seg + 1];
      const x = ax + (bx - ax) * f, y = ay + (by - ay) * f;
      const nx = -(by - ay) / lengths[seg], ny = (bx - ax) / lengths[seg];
      const ang = b.r() * Math.PI * 2;
      const surface = b.r() < .78;
      const rr = R * (surface ? 1 : Math.sqrt(b.r()) * .95);
      b.push(x + nx * Math.cos(ang) * rr, y + ny * Math.cos(ang) * rr, Math.sin(ang) * rr, surface ? .55 + .45 * Math.abs(Math.cos(ang)) : .35);
    }
    // rounded caps
    for (const [x, y] of [pts[0], pts.at(-1)!]) b.sphere([x, y, 0], R, Math.round(count * .06), .7);
  };
  tube(stem, b.c(.27));
  tube(leg, b.c(.33));
  const [dx, dy] = map(132, 50);
  b.sphere([dx, dy, 0], 30 / 82, b.c(.22), 1, true, .7);
  b.ring([dx, dy, 0], 44 / 82, b.c(.04), .5, 1.2, .3, true);
  return b.halo(1.9, .07);
}

function corporate(n: number) {
  const b = new Builder(n, 21);
  const windows: V[] = [[-.32, .3, -.45], [0, 0, 0], [.32, -.3, .45]];
  windows.forEach(([x, y, z], k) => {
    const w = 1.55, h = 1.02, front = k === 2;
    b.rect(x, y, z, w, h, b.c(.075), front ? 1 : .7, false, .06);
    b.segment([x - w / 2, y + h / 2 - .14, z], [x + w / 2, y + h / 2 - .14, z], b.c(.012), .6);
    for (let d = 0; d < 3; d++) b.sphere([x - w / 2 + .1 + d * .08, y + h / 2 - .07, z], .022, b.c(.003), 1, d === 0);
    // content: hero block + text lines + cards
    b.fillRect(x - .28, y + .12, z, .8, .34, b.c(front ? .07 : .035), .5, front);
    for (let l = 0; l < 4; l++) b.segment([x - .68, y - .12 - l * .08, z], [x - .68 + .5 - (l % 2) * .18, y - .12 - l * .08, z], b.c(.007), .5);
    for (let cIdx = 0; cIdx < 3; cIdx++) b.rect(x + .2 + cIdx * .17, y - .22, z, .14, .22, b.c(.008), .55, cIdx === 1, .02);
  });
  return b.halo(1.9, .07);
}

function mobile(n: number) {
  const b = new Builder(n, 31);
  const W = .74, H = 1.5, D = .09;
  b.rect(0, 0, D, W, H, b.c(.12), 1, false, .12);
  b.rect(0, 0, -D, W, H, b.c(.06), .45, false, .12);
  for (const [x, y] of [[-W / 2, 0], [W / 2, 0]] as const) b.segment([x, y - H / 2 + .1, -D], [x, y + H / 2 - .1, D], b.c(.01), .4);
  b.rect(0, H / 2 - .07, D, .2, .045, b.c(.006), .8, false, .02);
  // UI: header, progress ring, task rows
  for (let l = 0; l < 2; l++) b.segment([-.26, .52 - l * .07, D], [.12 - l * .12, .52 - l * .07, D], b.c(.01), .7);
  b.ring([.18, .22, D], .14, b.c(.04), 1, Math.PI / 2, 0, true, .004);
  b.ring([.18, .22, D], .1, b.c(.015), .4, Math.PI / 2, 0, false, .004);
  for (let row = 0; row < 4; row++) {
    const y = -.06 - row * .17;
    b.rect(0, y, D, .6, .13, b.c(.018), .6, false, .03);
    b.sphere([-.23, y, D], .025, b.c(.004), 1, row < 2);
    b.segment([-.16, y, D], [.12, y, D], b.c(.006), .5);
  }
  b.fillRect(0, .22, D - .002, .62, .5, b.c(.05), .16);
  // floating widgets beside the phone
  b.rect(-.72, .35, .35, .42, .26, b.c(.03), .75, false, .05);
  b.fillRect(-.72, .35, .35, .34, .06, b.c(.012), .6, true);
  b.rect(.72, -.4, .3, .4, .4, b.c(.03), .75, false, .06);
  b.ring([.72, -.4, .3], .12, b.c(.02), .9, Math.PI / 2, 0, true, .004);
  return b.halo(1.9, .07);
}

function agents(n: number) {
  const b = new Builder(n, 41);
  const nodes: V[] = [];
  const count = 54;
  for (let k = 0; k < count; k++) {
    const y = 1 - (k / (count - 1)) * 2, rad = Math.sqrt(1 - y * y), a = k * 2.39996;
    const R = .92 + (k % 3) * .08;
    nodes.push([Math.cos(a) * rad * R, y * R, Math.sin(a) * rad * R]);
  }
  for (const node of nodes) b.sphere(node, .028, b.c(.0035), 1, b.r() < .3);
  for (let k = 0; k < count; k++) {
    const near = nodes.map((p, j) => [j, Math.hypot(p[0] - nodes[k][0], p[1] - nodes[k][1], p[2] - nodes[k][2])] as const)
      .filter(([j]) => j !== k).sort((x, y) => x[1] - y[1]).slice(0, 3);
    for (const [j] of near) if (j > k) b.segment(nodes[k], nodes[j], b.c(.0022), .45);
    if (k % 3 === 0) b.segment(nodes[k], [0, 0, 0], b.c(.0016), .3, true);
  }
  b.sphere([0, 0, 0], .24, b.c(.12), 1, true, .2);
  b.sphere([0, 0, 0], .36, b.c(.04), .35, false, .95);
  b.ring([0, 0, 0], 1.25, b.c(.05), .55, 1.1, .4);
  b.ring([0, 0, 0], 1.18, b.c(.04), .45, -.9, -.5, true);
  return b.halo(1.9, .07);
}

function automation(n: number) {
  const b = new Builder(n, 51);
  const nodes: V[] = [[-1.15, .05, -.2], [-.45, .55, .1], [-.45, -.45, -.1], [.3, .1, .25], [1.0, .6, 0], [1.0, -.4, -.25]];
  const links = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5]];
  const bez = (a: V, d: V, steps = 24): V[] => {
    const c1: V = [a[0] + .35, a[1], a[2]], c2: V = [d[0] - .35, d[1], d[2]];
    return Array.from({ length: steps + 1 }, (_, s) => {
      const t = s / steps, u = 1 - t;
      return [0, 1, 2].map(i => u * u * u * a[i] + 3 * u * u * t * c1[i] + 3 * u * t * t * c2[i] + t * t * t * d[i]) as V;
    });
  };
  for (const [i, j] of links) {
    const a: V = [nodes[i][0] + .17, nodes[i][1], nodes[i][2]], d: V = [nodes[j][0] - .17, nodes[j][1], nodes[j][2]];
    b.polyline(bez(a, d), b.c(.04), .5);
    // data packets travelling along the link
    const path = bez(a, d, 6);
    for (let p = 1; p < 6; p += 2) b.sphere(path[p], .022, b.c(.004), 1, true);
  }
  nodes.forEach((node, k) => {
    b.rect(node[0], node[1], node[2], .34, .34, b.c(.045), 1, k === 3, .07);
    b.boxSurface(node, [.3, .3, .1], b.c(.02), .25);
    b.sphere(node, .05, b.c(.006), 1, k === 3 || k === 0);
  });
  return b.halo(2, .07);
}

function systems(n: number) {
  const b = new Builder(n, 61);
  // floor grid
  for (let g = -4; g <= 4; g++) {
    b.segment([g * .25, -.7, -.7], [g * .25, -.7, .7], b.c(.004), .25);
    if (Math.abs(g) <= 3) b.segment([-1, -.7, g * .233], [1, -.7, g * .233], b.c(.004), .25);
  }
  const heights = [.5, .85, .62, 1.15, .9, 1.35, .7, 1.05, .45, .8, 1.2, .95];
  heights.forEach((h, k) => {
    const x = -.75 + (k % 6) * .3, z = k < 6 ? -.25 : .25;
    const hot = k === 5 || k === 10;
    b.boxEdges([x, -.7 + h / 2, z], [.16, h, .16], b.c(.022), hot ? 1 : .75, hot);
    b.fillRect(x, -.7 + h, z, .16, .002, b.c(.004), 1, hot);
    b.boxSurface([x, -.7 + h / 2, z], [.16, h, .16], b.c(.012), .25, hot);
  });
  // trend line floating above
  const line: V[] = Array.from({ length: 12 }, (_, k) => [-.95 + k * .17, .75 + Math.sin(k * .9) * .12 + k * .03, -.5]);
  b.polyline(line, b.c(.06), 1, true, .004);
  for (const p of line) b.sphere(p, .02, b.c(.002), 1, true);
  b.rect(0, .82, -.52, 2.1, .62, b.c(.04), .4, false, .06);
  return b.halo(2, .07);
}

function noise3(x: number, y: number, z: number) {
  return Math.sin(x * 3.1 + Math.sin(y * 2.3)) * Math.cos(y * 2.7 + Math.sin(z * 3.3)) + Math.sin(z * 2.9 + x * 1.7) * .6;
}

function gis(n: number) {
  const b = new Builder(n, 71);
  const R = .95;
  const land = b.c(.42);
  let placed = 0, guard = 0;
  while (placed < land && guard++ < land * 30) {
    const u = b.r() * 2 - 1, a = b.r() * Math.PI * 2, s = Math.sqrt(1 - u * u);
    const x = s * Math.cos(a), y = u, z = s * Math.sin(a);
    const v = noise3(x * 1.4, y * 1.4, z * 1.4);
    if (v > .25) { b.push(x * R, y * R, z * R, .5 + Math.min(.5, (v - .25) * .9)); placed++; }
  }
  // graticule
  for (let lat = -60; lat <= 60; lat += 30) b.ring([0, Math.sin(lat * Math.PI / 180) * R, 0], Math.cos(lat * Math.PI / 180) * R, b.c(.018), .28, 0, 0, false, .002);
  for (let lon = 0; lon < 180; lon += 30) {
    const t = lon * Math.PI / 180;
    for (let k = 0; k < b.c(.012); k++) {
      const a = b.r() * Math.PI * 2;
      b.push(Math.cos(a) * R * Math.cos(t), Math.sin(a) * R, Math.cos(a) * R * Math.sin(t), .28);
    }
  }
  b.ring([0, 0, 0], 1.32, b.c(.05), .7, 1.25, .35, true);
  b.ring([0, 0, 0], 1.22, b.c(.025), .35, 1.25, .35);
  // location pins
  for (let k = 0; k < 7; k++) {
    const u = b.r() * 1.4 - .7, a = b.r() * Math.PI * 2, s = Math.sqrt(1 - u * u);
    const p: V = [s * Math.cos(a) * R, u * R, s * Math.sin(a) * R];
    b.segment(p, [p[0] * 1.18, p[1] * 1.18, p[2] * 1.18], b.c(.003), 1, true);
    b.sphere([p[0] * 1.2, p[1] * 1.2, p[2] * 1.2], .03, b.c(.003), 1, true);
  }
  return b.halo(1.9, .07);
}

function spatial(n: number) {
  const b = new Builder(n, 81);
  const Y = -.55, W = 1.8, D = 1.4, H = 1.1;
  for (let g = 0; g <= 6; g++) {
    b.segment([-W / 2 + g * W / 6, Y, -D / 2], [-W / 2 + g * W / 6, Y, D / 2], b.c(.005), .3);
    b.segment([-W / 2, Y, -D / 2 + g * D / 6], [W / 2, Y, -D / 2 + g * D / 6], b.c(.005), .3);
  }
  // back + side wall with acoustic slats
  b.rect(0, Y + H / 2, -D / 2, W, H, b.c(.03), .8);
  for (let s = 0; s < 14; s++) b.segment([-W / 2 + .1 + s * .07, Y + .1, -D / 2 + .01], [-W / 2 + .1 + s * .07, Y + H - .1, -D / 2 + .01], b.c(.004), .5, s % 4 === 0);
  b.polyline([[-W / 2, Y, -D / 2], [-W / 2, Y + H, -D / 2], [-W / 2, Y + H, D / 2], [-W / 2, Y, D / 2]], b.c(.025), .7);
  // furniture
  b.boxEdges([-.45, Y + .15, -.3], [.75, .3, .32], b.c(.035), .9);
  b.boxSurface([-.45, Y + .15, -.3], [.75, .3, .32], b.c(.03), .35);
  b.boxEdges([.45, Y + .38, -.42], [.7, .06, .32], b.c(.025), .9);
  for (const x of [.15, .75]) b.segment([x, Y, -.42], [x, Y + .35, -.42], b.c(.003), .6);
  b.rect(.45, Y + .62, -.5, .32, .2, b.c(.012), 1, true, .02);
  b.boxEdges([.2, Y + .32, .35], [.62, .07, .2], b.c(.02), .85);
  for (let k = 0; k < 16; k++) b.segment([-.08 + k * .036, Y + .36, .27], [-.08 + k * .036, Y + .36, .4], b.c(.0015), 1, k % 3 === 1);
  b.boxEdges([-.2, Y + .12, .22], [.38, .22, .3], b.c(.015), .6);
  // light cone from the lamp
  b.segment([.85, Y + H - .05, .3], [.85, Y + .05, .3], b.c(.006), .4, true);
  b.sphere([.85, Y + H - .05, .3], .06, b.c(.01), 1, true);
  return b.halo(2, .07);
}

function property(n: number) {
  const b = new Builder(n, 91);
  const W = .78, D = .56, floors = 9, fh = .17, base = -.85;
  for (let f = 0; f <= floors; f++) {
    const y = base + f * fh;
    b.polyline([[-W / 2, y, -D / 2], [W / 2, y, -D / 2], [W / 2, y, D / 2], [-W / 2, y, D / 2], [-W / 2, y, -D / 2]], b.c(.02), f === floors ? 1 : .75);
    if (f < floors && f % 2 === 0) b.boxEdges([0, y + .015, D / 2 + .06], [W * .9, .02, .12], b.c(.008), .6);
    if (f < floors) {
      for (let wdx = 0; wdx < 5; wdx++) {
        const lit = b.r() < .35;
        b.fillRect(-W / 2 + .1 + wdx * .145, y + fh / 2, D / 2 + .002, .08, .09, b.c(.0035), lit ? .9 : .25, lit);
        b.fillRect(W / 2 + .002, y + fh / 2, -D / 2 + .1 + wdx * .09, .002, .09, b.c(.002), .25);
      }
    }
  }
  for (const [x, z] of [[-W / 2, -D / 2], [W / 2, -D / 2], [W / 2, D / 2], [-W / 2, D / 2]]) b.segment([x, base, z], [x, base + floors * fh, z], b.c(.012), .9);
  b.ring([0, base, 0], 1.0, b.c(.07), .9, 0, 0, true, .006);
  b.ring([0, base, 0], .86, b.c(.03), .4, 0, 0, false, .004);
  for (let k = 0; k < b.c(.06); k++) {
    const a = b.r() * Math.PI * 2, r = .5 + b.r() * .5;
    b.push(Math.cos(a) * r, base - .005, Math.sin(a) * r, .2);
  }
  return b.halo(1.9, .07);
}

function identity(n: number) {
  const b = new Builder(n, 101);
  const pivot: V = [-.1, -.85, 0];
  const cards = 6;
  for (let k = 0; k < cards; k++) {
    const ang = -.75 + k * .3;
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const z = -.15 + k * .06;
    const place = (lx: number, ly: number): V => [pivot[0] + lx * cos - ly * sin, pivot[1] + lx * sin + ly * cos, z];
    const accent = k % 2 === 1;
    // outline
    const outline: V[] = [place(-.17, 0), place(.17, 0), place(.17, 1.45), place(-.17, 1.45), place(-.17, 0)];
    b.polyline(outline, b.c(.045), 1, accent);
    // colour chips on the card
    for (let s = 0; s < 4; s++) {
      for (let q = 0; q < b.c(.008); q++) {
        const p = place((b.r() - .5) * .3, 1.05 - s * .25 + (b.r() - .5) * .18);
        b.push(p[0], p[1], p[2], .35 + s * .12, accent);
      }
    }
    b.sphere(place(0, 0.08), .02, b.c(.002), 1, true);
  }
  // brand dot + orbit
  b.sphere([.78, .62, .1], .2, b.c(.1), 1, true, .6);
  b.ring([.78, .62, .1], .3, b.c(.03), .5, 1.2, .3, true);
  return b.halo(1.9, .07);
}

const makers: Record<ShapeId, (n: number) => Float32Array> = { kern, corporate, mobile, agents, automation, systems, gis, spatial, property, identity };

/** All shapes packed one after another: Float32Array(shapes × n × 4) */
export function buildShapes(n: number) {
  const out = new Float32Array(SHAPES.length * n * 4);
  SHAPES.forEach((id, k) => {
    const data = makers[id](n);
    // shuffle so that morphs between shapes scatter instead of sliding in blocks
    const r = rng(k * 977 + 5);
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      for (let c = 0; c < 4; c++) [data[i * 4 + c], data[j * 4 + c]] = [data[j * 4 + c], data[i * 4 + c]];
    }
    out.set(data, k * n * 4);
  });
  return out;
}
