'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Pt, SiteLayout, Vehicle, VehicleKind } from '@/lib/layouts';

/* ==================================================================
   TRAFFIC - low-poly cars, bikes and autos driving the roads of the
   3D layout. Everyone keeps left, slows for the gate and inside the
   layout, and waits for whoever is in front of them.
   ================================================================== */

/** How far the public road is drawn past the site, each way (metres). */
export const FRONT_EXT = 100;

type Kind = VehicleKind;
/** A route point: plan x, plan y (metres) and the road-surface height. */
type P3 = [number, number, number];

type Spec = Vehicle;

const H_ROAD = 0.12; // public road surface
const H_CULVERT = 0.2;
const H_SITE = 0.38; // roads inside the layout

const SPEED: Record<Kind, { road: number; site: number }> = {
  car: { road: 8.5, site: 4.2 },
  auto: { road: 8.5, site: 4.2 },
  bike: { road: 9.5, site: 4.4 },
};
/** Vehicles are drawn a touch larger than life so they read at diorama scale. */
const SCALE = 1.22;
const WIDTH: Record<Kind, number> = { car: 1.8 * SCALE, auto: 1.3 * SCALE, bike: 0.7 * SCALE };
const LENGTH: Record<Kind, number> = { car: 4.3 * SCALE, auto: 2.65 * SCALE, bike: 1.9 * SCALE };

/* ------------------------------ routes ------------------------------ */

function routesFor(layout: SiteLayout): Record<string, { pts: P3[]; dwellAt?: Pt }> {
  // routes drawn for this layout
  if (layout.traffic) {
    const out: Record<string, { pts: P3[]; dwellAt?: Pt }> = {};
    Object.entries(layout.traffic.routes).forEach(([k, r]) => {
      out[k] = { pts: r.pts.map(([x, y, on]) => [x, y, on === 'site' ? H_SITE : H_ROAD]), dwellAt: r.dwellAt };
    });
    return out;
  }
  // otherwise: along the frontage road, in at the gate and out by the link road (Vasantham Nagar)
  if (!layout.frontRoad) return {};
  const [a, b] = layout.frontRoad.edge;
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const d: Pt = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  const n: Pt = [d[1], -d[0]]; // north, away from the site
  const at = (t: number, off: number): Pt => [a[0] + d[0] * t + n[0] * off, a[1] + d[1] * t + n[1] * off];
  const W = layout.frontRoad.widthM;
  const T0 = -FRONT_EXT;
  const T1 = len + FRONT_EXT;
  // keep left: eastbound uses the north half, westbound the south half
  const lane = { ebCar: 3.2 + 0.68 * W, ebBike: 3.2 + 0.88 * W, wbCar: 3.2 + 0.32 * W, wbBike: 3.2 + 0.12 * W };
  const hw = (t: number, off: number): P3 => [...at(t, off), H_ROAD];

  const routes: Record<string, { pts: P3[]; dwellAt?: Pt }> = {
    ebCar: { pts: [hw(T0, lane.ebCar), hw(T1, lane.ebCar)] },
    ebBike: { pts: [hw(T0, lane.ebBike), hw(T1, lane.ebBike)] },
    wbCar: { pts: [hw(T1, lane.wbCar), hw(T0, lane.wbCar)] },
    wbBike: { pts: [hw(T1, lane.wbBike), hw(T0, lane.wbBike)] },
  };

  const main = layout.roads.find((r) => r.key === 'main');
  const link = layout.roads.find((r) => r.key === 'link');
  if (!main || !link) return routes;

  const mxs = main.poly.map((p) => p[0]);
  const mid = (Math.min(...mxs) + Math.max(...mxs)) / 2;
  const half = (Math.max(...mxs) - Math.min(...mxs)) / 2;
  const lys = link.poly.map((p) => p[1]);
  const lc = (Math.min(...lys) + Math.max(...lys)) / 2;
  const lxEast = Math.min(...link.poly.filter((p) => p[0] > mid).map((p) => p[0])) - 0.6;
  const lxWest = Math.min(...link.poly.map((p) => p[0])) + 0.6;
  const mainTop = Math.min(...main.poly.map((p) => p[1]));

  // main road lanes (southbound keeps to the east half)
  const sbCar = mid + half * 0.38;
  const sbBike = mid + half * 0.74;
  const nbCar = mid - half * 0.38;
  const nbBike = mid - half * 0.74;
  // link road lanes (eastbound keeps to the north half)
  const ebLink = lc - 1.7;
  const wbLink = lc + 2.0;
  const tx = (x: number) => x / d[0]; // frontage distance for a plan x
  const culvert = (x: number): P3 => [...at(tx(x), 1.4), H_CULVERT];
  const yard = (x: number): P3 => [x, mainTop - 1.6, H_SITE]; // on the service road, in line with a lane

  // arrives from Thiruvarur, turns in at the gate, visits a plot, leaves by the link road
  routes.visitIn = {
    pts: [hw(T1, lane.wbCar), hw(tx(sbCar), lane.wbCar), culvert(sbCar), yard(sbCar), [sbCar, ebLink, H_SITE], [lxEast, ebLink, H_SITE]],
    dwellAt: [sbCar, mainTop + 0.55 * (lc - mainTop)],
  };
  // comes up from the link road and heads out towards Thiruvarur
  routes.visitOut = {
    pts: [[lxWest, ebLink, H_SITE], [nbCar, ebLink, H_SITE], yard(nbCar), culvert(nbCar), hw(tx(nbCar), lane.ebCar), hw(T1, lane.ebCar)],
  };
  // a bike from Mannargudi turns in and leaves west by the link road
  routes.bikeIn = {
    pts: [hw(T0, lane.ebBike), hw(tx(sbBike), lane.ebBike), culvert(sbBike), yard(sbBike), [sbBike, wbLink, H_SITE], [lxWest, wbLink, H_SITE]],
  };
  // a bike from the link road heads out towards Mannargudi
  routes.bikeOut = {
    pts: [[lxEast, wbLink, H_SITE], [nbBike, wbLink, H_SITE], yard(nbBike), culvert(nbBike), hw(tx(nbBike), lane.wbBike), hw(T0, lane.wbBike)],
  };
  return routes;
}

const FLEET: Spec[] = [
  { route: 'ebCar', kind: 'car', color: '#eef3f9', phase: 0.02, rest: 0 },
  { route: 'ebCar', kind: 'auto', color: '#e8b923', phase: 0.36, rest: 0 },
  { route: 'ebCar', kind: 'car', color: '#1a5a96', phase: 0.7, rest: 0 },
  { route: 'ebBike', kind: 'bike', color: '#9aa3b2', phase: 0.22, rest: 0, rider: '#c0392b' },
  { route: 'ebBike', kind: 'bike', color: '#1a1e26', phase: 0.64, rest: 0, rider: '#e9f2fb' },
  { route: 'wbCar', kind: 'car', color: '#b8c0cc', phase: 0.12, rest: 0 },
  { route: 'wbCar', kind: 'auto', color: '#e8b923', phase: 0.48, rest: 0 },
  { route: 'wbCar', kind: 'car', color: '#7d2b33', phase: 0.8, rest: 0 },
  { route: 'wbBike', kind: 'bike', color: '#f9c51f', phase: 0.4, rest: 0, rider: '#1a5a96' },
  { route: 'visitIn', kind: 'car', color: '#f9c51f', phase: 0.05, rest: 2 },
  { route: 'visitOut', kind: 'car', color: '#e9e4d6', phase: 0.55, rest: 3 },
  { route: 'bikeIn', kind: 'bike', color: '#7d2b33', phase: 0.3, rest: 2.5, rider: '#fde28f' },
  { route: 'bikeOut', kind: 'bike', color: '#1a5a96', phase: 0.72, rest: 2, rider: '#eef3f9' },
];

/* ------------------------------ paths ------------------------------ */

interface Path {
  x: Float32Array;
  y: Float32Array;
  z: Float32Array;
  s: Float32Array; // distance along the path at each point
  length: number;
}

const lerp3 = (p: P3, q: P3, t: number): P3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];

/** Rounds each corner with a short curve, then turns plan points into scene points. */
function buildPath(pts: P3[], cx: number, cy: number, radius = 3.4): Path {
  const out: P3[] = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i - 1];
    const c = pts[i];
    const q = pts[i + 1];
    const l1 = Math.hypot(c[0] - p[0], c[1] - p[1]);
    const l2 = Math.hypot(q[0] - c[0], q[1] - c[1]);
    const r = Math.min(radius, l1 / 2, l2 / 2);
    const s0 = lerp3(c, p, r / l1);
    const s1 = lerp3(c, q, r / l2);
    for (let k = 0; k <= 10; k++) {
      const t = k / 10;
      out.push(lerp3(lerp3(s0, c, t), lerp3(c, s1, t), t));
    }
  }
  out.push(pts[pts.length - 1]);

  const n = out.length;
  const path: Path = { x: new Float32Array(n), y: new Float32Array(n), z: new Float32Array(n), s: new Float32Array(n), length: 0 };
  let acc = 0;
  out.forEach((p, i) => {
    if (i > 0) acc += Math.hypot(p[0] - out[i - 1][0], p[1] - out[i - 1][1]);
    path.x[i] = p[0] - cx;
    path.y[i] = p[2];
    path.z[i] = p[1] - cy;
    path.s[i] = acc;
  });
  path.length = acc;
  return path;
}

function sample(path: Path, s: number, out: THREE.Vector3) {
  const { x, y, z } = path;
  const S = path.s;
  if (s <= 0) return out.set(x[0], y[0], z[0]);
  const last = S.length - 1;
  if (s >= S[last]) return out.set(x[last], y[last], z[last]);
  let lo = 0;
  let hi = last;
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1;
    if (S[m] <= s) lo = m;
    else hi = m;
  }
  const t = (s - S[lo]) / (S[hi] - S[lo] || 1);
  return out.set(x[lo] + (x[hi] - x[lo]) * t, y[lo] + (y[hi] - y[lo]) * t, z[lo] + (z[hi] - z[lo]) * t);
}

/** Distance along the path closest to a plan point. */
function nearestS(path: Path, p: Pt, cx: number, cy: number) {
  let best = 0;
  let bd = Infinity;
  for (let i = 0; i < path.s.length; i++) {
    const dd = Math.hypot(path.x[i] - (p[0] - cx), path.z[i] - (p[1] - cy));
    if (dd < bd) {
      bd = dd;
      best = path.s[i];
    }
  }
  return best;
}

/* ------------------------------ models ------------------------------ */

function glowTexture(kind: 'beam' | 'dot') {
  const c = document.createElement('canvas');
  c.width = kind === 'beam' ? 256 : 64;
  c.height = kind === 'beam' ? 128 : 64;
  const g = c.getContext('2d')!;
  if (kind === 'beam') {
    g.translate(0, 64);
    g.scale(1, 0.42);
    const grad = g.createRadialGradient(14, 0, 2, 14, 0, 240);
    grad.addColorStop(0, 'rgba(255,240,205,0.95)');
    grad.addColorStop(0.35, 'rgba(255,226,170,0.35)');
    grad.addColorStop(1, 'rgba(255,226,170,0)');
    g.fillStyle = grad;
    g.fillRect(0, -160, 256, 320);
  } else {
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.3, 'rgba(255,255,255,0.45)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Side profile (x along the length, y up) pushed out sideways into a solid. */
function profile(points: [number, number][], width: number, bevel = 0.04) {
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y))), {
    depth: width - bevel * 2,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 1,
  });
  g.translate(0, 0, -(width - bevel * 2) / 2);
  return g;
}

function makeKit() {
  const beamTex = glowTexture('beam');
  const dotTex = glowTexture('dot');
  const geo = {
    carBody: profile([[-2.15, 0.3], [2.15, 0.3], [2.17, 0.62], [1.95, 0.84], [-1.95, 0.9], [-2.15, 0.78]], 1.8),
    carCabin: profile([[1.05, 0.84], [0.32, 1.34], [-1.12, 1.37], [-1.78, 0.9]], 1.58, 0.03),
    carRoof: new THREE.BoxGeometry(1.32, 0.06, 1.46),
    autoBody: profile([[-1.3, 0.24], [1.32, 0.24], [1.32, 0.72], [1.12, 0.98], [-1.3, 0.98]], 1.3),
    autoTop: profile([[0.98, 0.98], [0.72, 1.86], [-1.36, 1.9], [-1.36, 0.98]], 1.36, 0.03),
    wheel: new THREE.CylinderGeometry(0.34, 0.34, 0.24, 14).rotateX(Math.PI / 2),
    smallWheel: new THREE.CylinderGeometry(0.25, 0.25, 0.18, 12).rotateX(Math.PI / 2),
    bikeWheel: new THREE.CylinderGeometry(0.31, 0.31, 0.1, 12).rotateX(Math.PI / 2),
    bikeFrame: new THREE.BoxGeometry(1.25, 0.3, 0.26),
    bikeSeat: new THREE.BoxGeometry(0.72, 0.14, 0.3),
    bar: new THREE.BoxGeometry(0.06, 0.06, 0.64),
    torso: new THREE.BoxGeometry(0.4, 0.66, 0.42),
    helmet: new THREE.SphereGeometry(0.17, 12, 10),
    lamp: new THREE.BoxGeometry(0.06, 0.13, 0.34),
    beam: new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
  };
  const paint = new Map<string, THREE.MeshStandardMaterial>();
  const mat = {
    paint: (c: string) => {
      if (!paint.has(c)) paint.set(c, new THREE.MeshStandardMaterial({ color: c, metalness: 0.45, roughness: 0.38 }));
      return paint.get(c)!;
    },
    glass: new THREE.MeshStandardMaterial({ color: '#0d1626', metalness: 0.7, roughness: 0.14, emissive: '#1a2c48', emissiveIntensity: 0.5 }),
    tyre: new THREE.MeshStandardMaterial({ color: '#0b0d11', roughness: 0.9 }),
    dark: new THREE.MeshStandardMaterial({ color: '#16191f', roughness: 0.55, metalness: 0.2 }),
    head: new THREE.MeshBasicMaterial({ color: '#fff3d2', toneMapped: false }),
    tail: new THREE.MeshBasicMaterial({ color: '#ff2a3c', toneMapped: false }),
    beam: new THREE.MeshBasicMaterial({
      map: beamTex,
      color: '#ffe6b5',
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    }),
    tailGlow: new THREE.MeshBasicMaterial({
      map: dotTex,
      color: '#ff2a3c',
      transparent: true,
      opacity: 0.4,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    }),
    flare: new THREE.SpriteMaterial({ map: dotTex, color: '#fff0c8', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }),
  };

  const mesh = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z = 0, shadow = false) => {
    const o = new THREE.Mesh(g, m);
    o.position.set(x, y, z);
    o.castShadow = shadow;
    return o;
  };
  const glowPool = (parent: THREE.Group, front: number, w: number, l: number, back: number) => {
    const pool = mesh(geo.beam, mat.beam, front + l / 2 - 0.4, 0.05);
    pool.scale.set(l, 1, w);
    parent.add(pool);
    const tail = mesh(geo.beam, mat.tailGlow, -back - 0.6, 0.05);
    tail.scale.set(2.2, 1, 2.2);
    parent.add(tail);
  };
  const flare = (parent: THREE.Group, x: number, y: number, z: number, s: number) => {
    const f = new THREE.Sprite(mat.flare);
    f.position.set(x, y, z);
    f.scale.set(s, s, 1);
    parent.add(f);
  };

  const build = (spec: Spec) => {
    const g = new THREE.Group();
    g.rotation.order = 'YXZ';
    const body = mat.paint(spec.color);
    if (spec.kind === 'car') {
      g.add(mesh(geo.carBody, body, 0, 0, 0, true));
      g.add(mesh(geo.carCabin, mat.glass, 0, 0, 0, true));
      g.add(mesh(geo.carRoof, body, -0.42, 1.38));
      for (const [x, z] of [[1.35, 0.84], [1.35, -0.84], [-1.35, 0.84], [-1.35, -0.84]]) g.add(mesh(geo.wheel, mat.tyre, x, 0.34, z));
      for (const z of [0.56, -0.56]) {
        g.add(mesh(geo.lamp, mat.head, 2.17, 0.6, z));
        g.add(mesh(geo.lamp, mat.tail, -2.17, 0.7, z));
        flare(g, 2.3, 0.6, z, 0.9);
      }
      glowPool(g, 2.2, 3.6, 7.5, 2.15);
    } else if (spec.kind === 'auto') {
      g.add(mesh(geo.autoBody, body, 0, 0, 0, true));
      g.add(mesh(geo.autoTop, mat.dark, 0, 0, 0, true));
      g.add(mesh(geo.smallWheel, mat.tyre, 1.0, 0.25, 0));
      for (const z of [0.58, -0.58]) {
        g.add(mesh(geo.smallWheel, mat.tyre, -0.85, 0.25, z));
        g.add(mesh(geo.lamp, mat.tail, -1.32, 0.6, z * 0.85));
      }
      g.add(mesh(geo.lamp, mat.head, 1.33, 0.62, 0));
      flare(g, 1.45, 0.62, 0, 0.9);
      glowPool(g, 1.35, 2.8, 5.5, 1.3);
    } else {
      g.add(mesh(geo.bikeFrame, body, 0.05, 0.62, 0, true));
      g.add(mesh(geo.bikeSeat, mat.dark, -0.25, 0.84));
      g.add(mesh(geo.bar, mat.dark, 0.52, 1.02));
      for (const x of [0.68, -0.68]) g.add(mesh(geo.bikeWheel, mat.tyre, x, 0.31, 0));
      const torso = mesh(geo.torso, mat.paint(spec.rider ?? '#e9f2fb'), -0.12, 1.24, 0, true);
      torso.rotation.z = -0.28;
      g.add(torso);
      g.add(mesh(geo.helmet, mat.paint(spec.color), 0.06, 1.68));
      const lamp = mesh(geo.lamp, mat.head, 0.74, 0.92);
      lamp.scale.set(1, 0.8, 0.4);
      g.add(lamp);
      const tl = mesh(geo.lamp, mat.tail, -0.68, 0.78);
      tl.scale.set(1, 0.5, 0.3);
      g.add(tl);
      flare(g, 0.84, 0.92, 0, 0.75);
      glowPool(g, 0.8, 2.2, 4.6, 0.75);
    }
    // traffic never gets in the way of picking a plot
    g.traverse((o) => {
      o.raycast = () => {};
    });
    return g;
  };

  const dispose = () => {
    Object.values(geo).forEach((g) => g.dispose());
    paint.forEach((m) => m.dispose());
    [mat.glass, mat.tyre, mat.dark, mat.head, mat.tail, mat.beam, mat.tailGlow, mat.flare].forEach((m) => m.dispose());
    beamTex.dispose();
    dotTex.dispose();
  };
  return { build, dispose };
}

/* ------------------------------ simulation ------------------------------ */

interface Car {
  spec: Spec;
  path: Path;
  obj: THREE.Group;
  s: number;
  v: number;
  yaw: number;
  roll: number;
  rest: number;
  dwellS: number;
  dwellLeft: number; // seconds of waiting left at the dwell point; -1 = already done this lap
  pos: THREE.Vector3;
  fx: number;
  fz: number;
  shown: boolean;
}

const smooth = (t: number) => {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
};

export function Traffic({
  layout,
  origin,
  motion = true,
}: {
  layout: SiteLayout;
  origin: { cx: number; cy: number };
  /** false holds every vehicle still (reduced motion) */
  motion?: boolean;
}) {
  const root = useMemo(() => new THREE.Group(), []);
  const kit = useMemo(() => makeKit(), []);
  useEffect(() => () => kit.dispose(), [kit]);

  const cars = useMemo(() => {
    const routes = routesFor(layout);
    const paths = new Map<string, Path>();
    const list: Car[] = [];
    for (const spec of layout.traffic?.fleet ?? FLEET) {
      const r = routes[spec.route];
      if (!r) continue;
      if (!paths.has(spec.route)) paths.set(spec.route, buildPath(r.pts, origin.cx, origin.cy));
      const path = paths.get(spec.route)!;
      list.push({
        spec,
        path,
        obj: kit.build(spec),
        s: spec.phase * path.length,
        v: SPEED[spec.kind].road * 0.8,
        yaw: 0,
        roll: 0,
        rest: 0,
        dwellS: r.dwellAt ? nearestS(path, r.dwellAt, origin.cx, origin.cy) : -1,
        dwellLeft: 0,
        pos: new THREE.Vector3(),
        fx: 1,
        fz: 0,
        shown: true,
      });
    }
    return list;
  }, [layout, origin, kit]);

  useEffect(() => {
    cars.forEach((c) => root.add(c.obj));
    return () => {
      cars.forEach((c) => root.remove(c.obj));
    };
  }, [cars, root]);

  const tmpA = useMemo(() => new THREE.Vector3(), []);
  const tmpB = useMemo(() => new THREE.Vector3(), []);
  const placed = useRef(false);

  const place = (c: Car, dt: number) => {
    const { path } = c;
    sample(path, c.s, c.pos);
    sample(path, c.s - 1.2, tmpA);
    sample(path, c.s + 1.6, tmpB);
    const dx = tmpB.x - tmpA.x;
    const dz = tmpB.z - tmpA.z;
    const want = Math.atan2(-dz, dx);
    let dYaw = want - c.yaw;
    dYaw = Math.atan2(Math.sin(dYaw), Math.cos(dYaw));
    const first = dt === 0;
    const step = first ? dYaw : dYaw * Math.min(1, dt * 10);
    c.yaw += step;
    // bikes lean into turns
    const rate = first || dt === 0 ? 0 : step / dt;
    const lean = THREE.MathUtils.clamp(-rate * (c.spec.kind === 'bike' ? 0.16 : 0.025), -0.4, 0.4);
    c.roll += (lean - c.roll) * Math.min(1, first ? 1 : dt * 6);
    c.fx = Math.cos(c.yaw);
    c.fz = -Math.sin(c.yaw);

    const fade = c.rest > 0 ? 0 : smooth(c.s / 5) * smooth((path.length - c.s) / 5);
    c.shown = fade > 0.35;
    c.obj.visible = fade > 0.01;
    c.obj.position.copy(c.pos);
    c.obj.rotation.set(c.roll, c.yaw, 0);
    c.obj.scale.setScalar(Math.max(0.001, fade) * SCALE);
  };

  useFrame((_, rawDt) => {
    if (!motion) {
      if (!placed.current) {
        cars.forEach((c) => place(c, 0));
        placed.current = true;
      }
      return;
    }
    const dt = Math.min(rawDt, 0.05);
    if (!placed.current) {
      cars.forEach((c) => place(c, 0));
      placed.current = true;
    }

    // who is right in front of whom
    const blocker: number[] = cars.map(() => -1);
    const gapTo: number[] = cars.map(() => Infinity);
    cars.forEach((c, i) => {
      if (c.rest > 0) return;
      cars.forEach((o, j) => {
        if (i === j || o.rest > 0 || !o.shown) return;
        const rx = o.pos.x - c.pos.x;
        const rz = o.pos.z - c.pos.z;
        const along = rx * c.fx + rz * c.fz;
        if (along <= 0.3 || along > 16) return;
        const side = Math.abs(rx * c.fz - rz * c.fx);
        if (side > (WIDTH[c.spec.kind] + WIDTH[o.spec.kind]) / 2 + 0.35) return;
        const gap = along - (LENGTH[c.spec.kind] + LENGTH[o.spec.kind]) / 2;
        if (gap < gapTo[i]) {
          gapTo[i] = gap;
          blocker[i] = j;
        }
      });
    });
    // two vehicles nose to nose: the earlier one in the list goes first
    blocker.forEach((j, i) => {
      if (j >= 0 && blocker[j] === i && i < j) {
        blocker[i] = -1;
        gapTo[i] = Infinity;
      }
    });

    cars.forEach((c, i) => {
      if (c.rest > 0) {
        c.rest -= dt;
        if (c.rest <= 0) {
          c.rest = 0;
          c.s = 0;
          c.v = SPEED[c.spec.kind].road * 0.8;
          c.dwellLeft = 0;
          place(c, 0);
        }
        return;
      }
      const sp = SPEED[c.spec.kind];
      const limitAt = (s: number) => (sample(c.path, s, tmpA).y > 0.14 ? sp.site : sp.road);
      let target = Math.min(limitAt(c.s), limitAt(c.s + 7), limitAt(c.s + 15));

      // keep a safe gap
      if (gapTo[i] < Infinity) {
        const free = gapTo[i] - 1.6;
        target = Math.min(target, free <= 0 ? 0 : Math.sqrt(2 * 4 * free));
      }

      // a short stop beside the plots, like a family on a site visit
      if (c.dwellS > 0 && c.dwellLeft >= 0) {
        const toStop = c.dwellS - c.s;
        if (toStop > 0.05) target = Math.min(target, Math.sqrt(2 * 2.6 * toStop));
        else {
          target = 0;
          if (c.v < 0.05) {
            if (c.dwellLeft === 0) c.dwellLeft = 2.6;
            c.dwellLeft -= dt;
            if (c.dwellLeft <= 0) c.dwellLeft = -1;
          }
        }
      }

      const dv = THREE.MathUtils.clamp(target - c.v, -9 * dt, 3.2 * dt);
      c.v = Math.max(0, c.v + dv);
      c.s += c.v * dt;
      if (c.s >= c.path.length) {
        c.s = c.path.length;
        c.rest = c.spec.rest + 0.001;
      }
      place(c, dt);
    });
  });

  return <primitive object={root} />;
}
