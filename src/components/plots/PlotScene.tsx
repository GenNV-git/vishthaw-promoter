'use client';

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { plotLabel } from '@/lib/layouts/types';
import type { LayoutArea, LayoutPlot, NameOutline, PlotStatus, Pt, Road, RoadTag, SiteLayout } from '@/lib/layouts';
import { Traffic, FRONT_EXT } from './Traffic';

/* ==================================================================
   PLOT-SCENE - the 3D model of the layout (React Three Fiber).
   Plan metres map straight to scene units: x -> X (east), y -> Z (south).
   ================================================================== */

export type ViewMode = 'orbit' | 'top';

export interface PlotSceneProps {
  layout: SiteLayout;
  status: Record<number, PlotStatus>;
  selected: number[];
  onPick?: (no: number) => void;
  onHover?: (h: { no: number; x: number; y: number } | null) => void;
  view?: ViewMode;
  resetKey?: number;
  compassRef?: React.RefObject<HTMLDivElement | null>;
  compact: boolean;
  /** 'showcase' = a hands-off, slowly drifting camera for the homepage (no controls, no scroll trapping). */
  mode?: 'interactive' | 'showcase';
  /** Showcase: the plot the camera glides towards (null = whole layout). */
  focus?: number | null;
  /** Showcase: a plot to raise as if a finger were over it. */
  highlight?: number | null;
  /** Showcase: a DOM element moved every frame to sit over the focused plot. */
  trackRef?: React.RefObject<HTMLDivElement | null>;
  /** Showcase: share of the width to push the layout right (room for copy on the left). */
  viewShift?: number;
  /** Showcase: share of the height to lift the scene while a plot is in focus (room for a card below). */
  focusLift?: number;
  /** Stop rendering, e.g. while scrolled out of view. */
  paused?: boolean;
  /** false = reduced motion: traffic and camera hold still. */
  motion?: boolean;
  /** Lighter rendering (no shadows, lower pixel ratio). */
  lite?: boolean;
  /** Called once the first frames have drawn. */
  onReady?: () => void;
}

const COLORS = {
  slab: '#15253f',
  road: '#262f3f',
  kerb: '#b9a77a',
  centre: '#fde28f',
  available: '#e9f2fb',
  hover: '#fff6df',
  selected: '#d4ae57',
  reserved: '#5f6f86',
  sold: '#3a4559',
  canal: '#1c4a66',
  tree: '#24533f',
  trunk: '#4a3a2a',
  navy: '#0d2844',
  gold: '#f9c51f',
};

const HEIGHT: Record<PlotStatus | 'hover' | 'selected', number> = {
  available: 0.75,
  hover: 1.25,
  selected: 2.4,
  reserved: 0.45,
  sold: 0.22,
};

/* ------------------------------ helpers ------------------------------ */

type Mapper = { w: (p: Pt) => THREE.Vector2; cx: number; cy: number };

function makeMapper(boundary: Pt[]): Mapper {
  const xs = boundary.map((p) => p[0]);
  const ys = boundary.map((p) => p[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  // Shape space: (x, -z) so that after rotateX(-90deg) the shape lies on the ground.
  return { cx, cy, w: ([x, y]) => new THREE.Vector2(x - cx, -(y - cy)) };
}

/** Shrinks a convex polygon by d metres on every side (plot gaps). */
function inset(poly: Pt[], d: number): Pt[] {
  const n = poly.length;
  // signed area tells us the winding, so "inward" is the right side of each edge
  let a = 0;
  for (let i = 0; i < n; i++) a += poly[i][0] * poly[(i + 1) % n][1] - poly[(i + 1) % n][0] * poly[i][1];
  const s = a > 0 ? 1 : -1;
  const lines = poly.map((p, i) => {
    const q = poly[(i + 1) % n];
    const dx = q[0] - p[0];
    const dy = q[1] - p[1];
    const len = Math.hypot(dx, dy) || 1;
    const nx = (-dy / len) * s;
    const ny = (dx / len) * s;
    return { p: [p[0] + nx * d, p[1] + ny * d] as Pt, d: [dx, dy] as Pt };
  });
  return lines.map((l, i) => {
    const m = lines[(i + n - 1) % n];
    const den = m.d[0] * l.d[1] - m.d[1] * l.d[0];
    if (Math.abs(den) < 1e-9) return l.p;
    const t = ((l.p[0] - m.p[0]) * l.d[1] - (l.p[1] - m.p[1]) * l.d[0]) / den;
    return [m.p[0] + m.d[0] * t, m.p[1] + m.d[1] * t] as Pt;
  });
}

function extrude(poly: Pt[], map: Mapper, depth: number, bevel = 0) {
  const shape = new THREE.Shape(poly.map(map.w));
  const g = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
  });
  g.rotateX(-Math.PI / 2);
  return g;
}

function centroid(poly: Pt[]): Pt {
  const x = poly.reduce((s, p) => s + p[0], 0) / poly.length;
  const y = poly.reduce((s, p) => s + p[1], 0) / poly.length;
  return [x, y];
}

/** Whether a point is inside a polygon, or within `pad` metres of its corners' box. */
function inside([x, y]: Pt, poly: Pt[], pad = 0): boolean {
  const xs = poly.map((p) => p[0]);
  const ys = poly.map((p) => p[1]);
  if (x < Math.min(...xs) - pad || x > Math.max(...xs) + pad || y < Math.min(...ys) - pad || y > Math.max(...ys) + pad) return false;
  if (pad > 0) return true;
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

/** A flat text label drawn into a canvas texture (no font downloads). */
function textTexture(text: string, opts: { color: string; weight?: number; size?: number; width?: number; height?: number; letter?: number }) {
  const W = opts.width ?? 256;
  const H = opts.height ?? 256;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;
  const family = getComputedStyle(document.body).fontFamily || 'system-ui, sans-serif';
  ctx.font = `${opts.weight ?? 700} ${opts.size ?? 140}px ${family}`;
  ctx.fillStyle = opts.color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (opts.letter) (ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = `${opts.letter}px`;
  ctx.fillText(text, W / 2, H / 2 + 4);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function lineObject(points: THREE.Vector3[], color: string, opts?: { dashed?: boolean; opacity?: number }) {
  const g = new THREE.BufferGeometry().setFromPoints(points);
  const m = opts?.dashed
    ? new THREE.LineDashedMaterial({ color, dashSize: 2.2, gapSize: 2, transparent: true, opacity: opts?.opacity ?? 1 })
    : new THREE.LineBasicMaterial({ color, transparent: true, opacity: opts?.opacity ?? 1 });
  const l = new THREE.Line(g, m);
  if (opts?.dashed) l.computeLineDistances();
  return l;
}

const toV3 = (map: Mapper, p: Pt, y: number) => new THREE.Vector3(p[0] - map.cx, y, p[1] - map.cy);

/* ------------------------------ plot mesh ------------------------------ */

function PlotMesh({
  plot,
  map,
  state,
  isSelected,
  isHovered,
  onPick,
  onHover,
}: {
  plot: LayoutPlot;
  map: Mapper;
  state: PlotStatus;
  isSelected: boolean;
  isHovered: boolean;
  onPick: (no: number) => void;
  onHover: NonNullable<PlotSceneProps['onHover']>;
}) {
  const group = useRef<THREE.Group>(null);
  const label = useRef<THREE.Mesh>(null);
  const body = useRef<THREE.Mesh>(null);
  const halo = useRef<THREE.Mesh>(null);

  const geom = useMemo(() => extrude(inset(plot.poly, 0.38), map, 1, 0.06), [plot, map]);
  const haloGeom = useMemo(() => extrude(inset(plot.poly, -0.25), map, 0.02), [plot, map]);
  useEffect(() => () => {
    geom.dispose();
    haloGeom.dispose();
  }, [geom, haloGeom]);
  const [cx, cy] = centroid(plot.poly);
  const xs = plot.poly.map((p) => p[0]);
  const ys = plot.poly.map((p) => p[1]);
  const labelSize = Math.min(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) * 0.72;

  const dark = state === 'sold' || state === 'reserved';
  const tex = useMemo(
    () => textTexture(plotLabel(plot), { color: dark ? 'rgba(233,242,251,0.85)' : '#0d2844', size: plotLabel(plot).length > 2 ? 112 : 132 }),
    [plot, dark]
  );
  useEffect(() => () => tex.dispose(), [tex]);

  const target = isSelected ? HEIGHT.selected : state === 'available' && isHovered ? HEIGHT.hover : HEIGHT[state];
  const color = isSelected ? COLORS.selected : state === 'available' ? (isHovered ? COLORS.hover : COLORS.available) : COLORS[state];

  useFrame((_, dt) => {
    if (!body.current || !label.current) return;
    const k = Math.min(1, dt * 9);
    const h = body.current.scale.y + (target - body.current.scale.y) * k;
    body.current.scale.y = h;
    // extrusion depth 1 + bevel 0.06, lifted 0.3 off the ground
    label.current.position.y = 0.3 + 1.06 * h + 0.06;
    if (halo.current) {
      const mat = halo.current.material as THREE.MeshBasicMaterial;
      mat.opacity += ((isSelected ? 0.55 : 0) - mat.opacity) * k;
    }
  });

  const handlers = {
    onPointerOver: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      onHover({ no: plot.no, x: e.nativeEvent.offsetX, y: e.nativeEvent.offsetY });
    },
    onPointerMove: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      onHover({ no: plot.no, x: e.nativeEvent.offsetX, y: e.nativeEvent.offsetY });
    },
    onPointerOut: () => onHover(null),
    onClick: (e: ThreeEvent<MouseEvent>) => {
      e.stopPropagation();
      if (e.delta > 6) return; // that was a drag, not a tap
      onPick(plot.no);
    },
  };

  return (
    <group ref={group}>
      {/* soft gold glow on the ground under a selected plot */}
      <mesh ref={halo} geometry={haloGeom} position={[0, 0.3, 0]} raycast={() => null}>
        <meshBasicMaterial color={COLORS.gold} transparent opacity={0} depthWrite={false} />
      </mesh>
      <mesh ref={body} geometry={geom} castShadow receiveShadow position={[0, 0.3, 0]} scale={[1, HEIGHT[state], 1]} {...handlers}>
        <meshStandardMaterial
          color={color}
          roughness={0.62}
          metalness={isSelected ? 0.35 : 0.05}
          emissive={isSelected ? '#7a5900' : isHovered && state === 'available' ? '#3a2e12' : '#000000'}
          emissiveIntensity={isSelected ? 0.55 : 0.4}
        />
      </mesh>
      <mesh ref={label} rotation={[-Math.PI / 2, 0, 0]} position={[cx - map.cx, 0.3 + 1.06 * HEIGHT[state] + 0.06, cy - map.cy]} raycast={() => null}>
        <planeGeometry args={[labelSize, labelSize]} />
        <meshBasicMaterial map={tex} transparent depthWrite={false} />
      </mesh>
    </group>
  );
}

/* ------------------------------ scenery ------------------------------ */

function Site({ layout, map }: { layout: SiteLayout; map: Mapper }) {
  const slab = useMemo(() => extrude(layout.boundary, map, 0.3), [layout, map]);
  const roads = useMemo(() => layout.roads.map((r) => ({ ...r, g: extrude(r.poly, map, 0.08) })), [layout, map]);
  const reserved = useMemo(
    () => layout.reserved.filter((r) => r.key !== 'park').map((r) => ({ ...r, g: extrude(inset(r.poly, 0.3), map, r.key === 'shop' ? 0.9 : 0.25) })),
    [layout, map]
  );
  const park = layout.reserved.find((r) => r.key === 'park');

  const decor = useMemo(() => {
    const group = new THREE.Group();
    // gold site boundary
    group.add(lineObject([...layout.boundary, layout.boundary[0]].map((p) => toV3(map, p, 0.34)), COLORS.gold, { opacity: 0.9 }));
    // kerbs
    layout.roads.forEach((r) => group.add(lineObject([...r.poly, r.poly[0]].map((p) => toV3(map, p, 0.4)), COLORS.kerb, { opacity: 0.45 })));
    // dashed centre line on the main road
    layout.roads.forEach((r) => {
      if (r.centreline) group.add(lineObject(r.centreline.map((p) => toV3(map, p, 0.42)), COLORS.centre, { dashed: true, opacity: 0.9 }));
    });
    return group;
  }, [layout, map]);

  // Road names laid on the asphalt
  const labels = useMemo(() => roadTags(layout.roads, map, 0.43, 'rgba(253,226,143,0.72)'), [layout, map]);
  useEffect(() => () => labels.forEach((l) => l.tex.dispose()), [labels]);

  return (
    <group>
      <mesh geometry={slab} receiveShadow position={[0, 0, 0]}>
        <meshStandardMaterial color={COLORS.slab} roughness={0.9} />
      </mesh>
      {roads.map((r) => (
        <mesh key={r.key} geometry={r.g} receiveShadow position={[0, 0.3, 0]}>
          <meshStandardMaterial color={COLORS.road} roughness={0.85} />
        </mesh>
      ))}
      {reserved.map((r) => (
        <mesh key={r.key} geometry={r.g} position={[0, 0.3, 0]} receiveShadow castShadow={r.key === 'shop'}>
          <meshStandardMaterial color={r.key === 'I' ? '#4f7a55' : r.key === 'shop' ? '#c98a5a' : '#5d4e6a'} roughness={0.7} />
        </mesh>
      ))}
      {park && <Park area={park} map={map} />}
      <AreaTags areas={layout.reserved} map={map} />
      <primitive object={decor} />
      <Tags labels={labels} />
    </group>
  );
}

type Tag = { tex: THREE.Texture; pos: THREE.Vector3; rotY: number; w: number; h: number };

/** Text painted flat on the ground, sized to the box given in the layout. */
function makeTag(text: string, tag: RoadTag, map: Mapper, y: number, color: string): Tag {
  const H = 128;
  const W = Math.round((H * tag.w) / tag.h / 8) * 8;
  return {
    tex: textTexture(text.toUpperCase(), { color, size: 64, width: W, height: H, weight: 600, letter: 6 }),
    pos: toV3(map, tag.at, y),
    rotY: tag.dir === 'ns' ? Math.PI / 2 : 0,
    w: tag.w,
    h: tag.h,
  };
}

function roadTags(roads: Road[], map: Mapper, y: number, color: string): Tag[] {
  return roads.filter((r) => r.tag).map((r) => makeTag(r.label, r.tag!, map, y, color));
}

function Tags({ labels }: { labels: Tag[] }) {
  useEffect(() => () => labels.forEach((l) => l.tex.dispose()), [labels]);
  return (
    <>
      {labels.map((l, i) => (
        <mesh key={i} position={l.pos} rotation={[-Math.PI / 2, 0, l.rotY]} raycast={() => null}>
          <planeGeometry args={[l.w, l.h]} />
          <meshBasicMaterial map={l.tex} transparent depthWrite={false} />
        </mesh>
      ))}
    </>
  );
}

/** Existing roads and neighbouring areas around the site . */
function Surroundings({ layout, map }: { layout: SiteLayout; map: Mapper }) {
  const sur = layout.surroundings;
  const parts = useMemo(() => {
    if (!sur) return null;
    const roads = sur.roads.map((r) => ({ key: r.key, g: extrude(r.poly, map, 0.12) }));
    const areas = sur.areas.map((a) => ({ key: a.key, g: extrude(a.poly, map, 0.05) }));
    const lines = new THREE.Group();
    sur.roads.forEach((r) => {
      lines.add(lineObject([...r.poly, r.poly[0]].map((p) => toV3(map, p, 0.16)), '#fde28f', { opacity: 0.35 }));
      if (r.centreline) lines.add(lineObject(r.centreline.map((p) => toV3(map, p, 0.15)), '#e9f2fb', { dashed: true, opacity: 0.32 }));
    });
    sur.areas.forEach((a) => lines.add(lineObject([...a.poly, a.poly[0]].map((p) => toV3(map, p, 0.08)), '#4f6b5a', { opacity: 0.5 })));
    const tags = [
      ...roadTags(sur.roads, map, 0.17, 'rgba(233,242,251,0.62)'),
      ...sur.areas.filter((a) => a.tag).map((a) => makeTag(a.label, a.tag!, map, 0.09, 'rgba(233,242,251,0.5)')),
    ];
    return { roads, areas, lines, tags };
  }, [sur, map]);
  useEffect(
    () => () => {
      parts?.roads.forEach((r) => r.g.dispose());
      parts?.areas.forEach((a) => a.g.dispose());
    },
    [parts]
  );
  if (!parts) return null;
  return (
    <group>
      {parts.roads.map((r) => (
        <mesh key={r.key} geometry={r.g} receiveShadow raycast={() => null}>
          <meshStandardMaterial color="#232a36" roughness={0.9} />
        </mesh>
      ))}
      {parts.areas.map((a) => (
        <mesh key={a.key} geometry={a.g} receiveShadow raycast={() => null}>
          <meshStandardMaterial color="#13261f" roughness={1} />
        </mesh>
      ))}
      <primitive object={parts.lines} />
      <Tags labels={parts.tags} />
    </group>
  );
}

/** The public road and canal along the frontage, with town names at each end. */
function FrontRoad({ layout, map }: { layout: SiteLayout; map: Mapper }) {
  return layout.frontRoad ? <FrontRoadBody front={layout.frontRoad} map={map} /> : null;
}

function FrontRoadBody({ front, map }: { front: NonNullable<SiteLayout['frontRoad']>; map: Mapper }) {
  const parts = useMemo(() => {
    const [a, b] = front.edge;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const d: Pt = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
    const n: Pt = [d[1], -d[0]]; // points north (away from the site)
    const at = (t: number, off: number): Pt => [a[0] + d[0] * t + n[0] * off, a[1] + d[1] * t + n[1] * off];
    const band = (t0: number, t1: number, o0: number, o1: number): Pt[] => [at(t0, o0), at(t1, o0), at(t1, o1), at(t0, o1)];
    const T0 = -FRONT_EXT;
    const T1 = len + FRONT_EXT;
    const W = front.widthM;
    const gateT = 20; // culvert roughly at the main road
    return {
      canal: extrude(band(T0, T1, 0.4, 3.2), map, 0.04),
      road: extrude(band(T0, T1, 3.2, 3.2 + W), map, 0.12),
      verge: extrude(band(T0, T1, 3.2 + W, 3.2 + W + 2.6), map, 0.05),
      culvert: extrude(band(gateT - 1, gateT + 9, 0, 3.2), map, 0.2),
      edgeA: [at(T0, 3.5), at(T1, 3.5)].map((p) => toV3(map, p, 0.16)),
      edgeB: [at(T0, 2.9 + W), at(T1, 2.9 + W)].map((p) => toV3(map, p, 0.16)),
      centre: [at(T0, 3.2 + W / 2), at(T1, 3.2 + W / 2)].map((p) => toV3(map, p, 0.15)),
      west: at(-33, 3.2 + W / 2),
      east: at(len + 33, 3.2 + W / 2),
      angle: Math.atan2(-(b[1] - a[1]), b[0] - a[0]),
    };
  }, [front, map]);

  const lines = useMemo(() => {
    const g = new THREE.Group();
    g.add(lineObject(parts.edgeA, '#fde28f', { opacity: 0.55 }));
    g.add(lineObject(parts.edgeB, '#fde28f', { opacity: 0.55 }));
    g.add(lineObject(parts.centre, '#e9f2fb', { dashed: true, opacity: 0.35 }));
    return g;
  }, [parts]);

  const names = useMemo(
    () => [
      { tex: textTexture(`← ${front.westTo.toUpperCase()}`, { color: 'rgba(233,242,251,0.8)', size: 60, width: 1024, height: 128, weight: 600, letter: 5 }), p: parts.west },
      { tex: textTexture(`${front.eastTo.toUpperCase()} →`, { color: 'rgba(233,242,251,0.8)', size: 60, width: 1024, height: 128, weight: 600, letter: 5 }), p: parts.east },
    ],
    [front, parts]
  );
  useEffect(() => () => names.forEach((n) => n.tex.dispose()), [names]);

  return (
    <group>
      <mesh geometry={parts.canal}>
        <meshStandardMaterial color={COLORS.canal} roughness={0.2} metalness={0.3} emissive="#0d2a3d" emissiveIntensity={0.6} />
      </mesh>
      <mesh geometry={parts.road} receiveShadow>
        <meshStandardMaterial color="#232a36" roughness={0.9} />
      </mesh>
      <mesh geometry={parts.verge}>
        <meshStandardMaterial color="#17301f" roughness={1} />
      </mesh>
      <mesh geometry={parts.culvert}>
        <meshStandardMaterial color="#6b7280" roughness={0.8} />
      </mesh>
      <primitive object={lines} />
      {names.map((n, i) => (
        <mesh key={i} position={toV3(map, n.p, 0.17)} rotation={[-Math.PI / 2, 0, parts.angle]} raycast={() => null}>
          <planeGeometry args={[24, 3]} />
          <meshBasicMaterial map={n.tex} transparent depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------ entrance ------------------------------ */

const ARCH_BLUE = '#223f8c'; // the arch panels at the site
const GATE_BLUE = '#1c2d66';

function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, srgb = true) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Grey split-stone cladding, like the pillar bases. */
function stoneTexture() {
  return canvasTex(256, 256, (g) => {
    g.fillStyle = '#5d6168';
    g.fillRect(0, 0, 256, 256);
    let seed = 7;
    const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    for (let y = 0; y < 256; y += 28) {
      let x = -rnd() * 60;
      while (x < 256) {
        const w = 38 + rnd() * 56;
        const shade = 120 + Math.floor(rnd() * 80);
        g.fillStyle = `rgb(${shade},${shade + 3},${shade + 8})`;
        g.fillRect(x + 2, y + 2, w - 3, 24);
        g.fillStyle = 'rgba(255,255,255,0.08)';
        g.fillRect(x + 2, y + 2, w - 3, 4);
        x += w;
      }
    }
  });
}

/**
 * Column panel. Green Paradise: blue sky fading into a green field, "WELCOME"
 * down the top and the phone strip, like the arch at the site. Otherwise the
 * blue panel with white stripes.
 */
function columnTextures(field = false) {
  const draw = (glow: boolean) => (g: CanvasRenderingContext2D) => {
    if (field) {
      if (glow) {
        g.fillStyle = '#000';
        g.fillRect(0, 0, 128, 512);
        g.fillStyle = '#9ab';
        g.fillRect(14, 330, 100, 34);
        return;
      }
      const sky = g.createLinearGradient(0, 0, 0, 512);
      sky.addColorStop(0, '#1f5fb0');
      sky.addColorStop(0.42, '#7fb2e3');
      sky.addColorStop(0.5, '#3f8f3a');
      sky.addColorStop(1, '#2f7d33');
      g.fillStyle = sky;
      g.fillRect(0, 0, 128, 512);
      // rows of crops
      g.strokeStyle = 'rgba(255,255,255,0.10)';
      g.lineWidth = 3;
      for (let y = 270; y < 512; y += 16) {
        g.beginPath();
        g.moveTo(0, y);
        g.lineTo(128, y + 6);
        g.stroke();
      }
      g.fillStyle = '#ffffff';
      g.font = '700 26px system-ui, sans-serif';
      g.textAlign = 'center';
      'WELCOME'.split('').forEach((ch, i) => g.fillText(ch, 64, 40 + i * 28));
      g.fillStyle = '#1a3f86';
      g.fillRect(14, 330, 100, 34);
      g.fillStyle = '#fff';
      g.font = '700 15px system-ui, sans-serif';
      g.fillText('93616 34916', 64, 352);
      g.fillStyle = '#f4f6fa';
      g.fillRect(0, 500, 128, 12);
      return;
    }
    g.fillStyle = glow ? '#000' : ARCH_BLUE;
    g.fillRect(0, 0, 128, 512);
    g.fillStyle = glow ? '#000' : '#f4f6fa';
    if (!glow) {
      g.fillRect(0, 0, 10, 512);
      g.fillRect(118, 0, 10, 512);
    }
    g.fillStyle = glow ? '#fff' : '#ffffff';
    [44, 62, 80].forEach((x, i) => g.fillRect(x, 70 + i * 30, 5, 300 - i * 30));
  };
  return { map: canvasTex(128, 512, draw(false)), glow: canvasTex(128, 512, draw(true), false) };
}

/** The sign board on the arch: "VISHTHAW" plaque and the Tamil name, both faces. */
function signTextures(width: number, height: number, name?: NameOutline, lines?: [string, string]) {
  const W = 2048;
  const H = Math.round((W * height) / width);
  const draw = (glow: boolean) => (g: CanvasRenderingContext2D) => {
    // the glow layer keeps a little blue so the board reads as backlit at night
    g.fillStyle = glow ? '#1e2f66' : ARCH_BLUE;
    g.fillRect(0, 0, W, H);
    const white = glow ? '#fff' : '#f7f8fb';
    if (!glow) {
      // white trims along the top and bottom edges
      g.fillStyle = '#e9ecf2';
      g.fillRect(0, 0, W, H * 0.06);
      g.fillRect(0, H * 0.94, W, H * 0.06);
    }
    // Vishthaw plaque
    const px = W * 0.07;
    const pw = W * 0.2;
    const py = H * 0.2;
    const ph = H * 0.6;
    g.strokeStyle = white;
    g.lineWidth = H * 0.04;
    g.strokeRect(px, py, pw, ph);
    // round emblem
    g.beginPath();
    g.arc(px - H * 0.02, H / 2, H * 0.17, 0, Math.PI * 2);
    g.fillStyle = glow ? '#888' : '#fde28f';
    g.fill();
    g.lineWidth = H * 0.025;
    g.strokeStyle = white;
    g.stroke();
    g.fillStyle = white;
    g.font = `800 ${Math.round(H * 0.42)}px system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('V', px + pw / 2 + H * 0.06, H / 2 + H * 0.02);
    if (!name) {
      // English sign: "WELCOME TO VISHTHAW GREEN PARADISE" over "SRI RAMAKRISHNA NAGAR"
      const [a, b] = lines ?? ['VISHTHAW', ''];
      g.fillStyle = white;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      const cx = W * 0.62;
      const maxW = W * 0.6;
      let fs = Math.round(H * 0.34);
      g.font = `800 ${fs}px system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`;
      while (g.measureText(a).width > maxW && fs > 10) {
        fs -= 2;
        g.font = `800 ${fs}px system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`;
      }
      g.fillText(a, cx, H * 0.4);
      g.font = `700 ${Math.round(fs * 0.62)}px system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`;
      g.fillStyle = glow ? '#fff' : '#fde28f';
      g.fillText(b, cx, H * 0.74);
      return;
    }
    // Tamil name, drawn from the pre-shaped outline
    const t = name;
    const boxW = W * 0.56;
    const boxH = H * 0.62;
    const k = Math.min(boxW / t.advance, boxH / (t.ascent + t.descent));
    g.save();
    g.translate(W * 0.33 + (boxW - t.advance * k) / 2, H / 2 + ((t.ascent - t.descent) / 2) * k);
    g.scale(k, k);
    g.fillStyle = white;
    g.fill(new Path2D(t.d));
    g.restore();
    // two round lamps at the far end
    [0.33, 0.67].forEach((fy) => {
      g.beginPath();
      g.arc(W * 0.955, H * fy, H * 0.1, 0, Math.PI * 2);
      g.fillStyle = glow ? '#fff' : '#fdf3d6';
      g.fill();
      if (!glow) {
        g.lineWidth = H * 0.025;
        g.strokeStyle = '#9aa3b5';
        g.stroke();
      }
    });
  };
  return { map: canvasTex(W, H, draw(false)), glow: canvasTex(W, H, draw(true), false) };
}

/** One leaf of the swing gate: blue bars with the white zig-zag band (see-through). */
function gateLeafTexture() {
  return canvasTex(1024, 448, (g) => {
    g.clearRect(0, 0, 1024, 448);
    g.fillStyle = GATE_BLUE;
    // frame
    g.fillRect(0, 0, 1024, 26);
    g.fillRect(0, 422, 1024, 26);
    g.fillRect(0, 0, 26, 448);
    g.fillRect(998, 0, 26, 448);
    g.fillRect(0, 210, 1024, 12);
    // vertical bars
    for (let x = 52; x < 1000; x += 34) g.fillRect(x, 0, 10, 448);
    // white zig-zag band, two parallel lines like the real gate
    g.strokeStyle = '#f5f7fb';
    g.lineCap = 'square';
    g.lineJoin = 'miter';
    const peaks = 3;
    const seg = 1024 / (peaks * 2);
    [0, 30].forEach((off) => {
      g.lineWidth = 12;
      g.beginPath();
      for (let i = 0; i <= peaks * 2; i++) {
        const x = i * seg;
        const y = (i % 2 === 0 ? 92 : 300) + off;
        if (i === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.stroke();
    });
    // short ribs between the two lines
    g.lineWidth = 6;
    for (let i = 0; i < peaks * 2; i++) {
      for (let f = 0.25; f < 1; f += 0.25) {
        const x = (i + f) * seg;
        const y0 = (i % 2 === 0 ? 92 + 208 * f : 300 - 208 * f);
        g.beginPath();
        g.moveTo(x, y0);
        g.lineTo(x, y0 + 30);
        g.stroke();
      }
    }
  });
}

/**
 * Where the entrance stands: the two kerb points pushed apart a little and
 * moved out of the site, the gap between them and the turn that faces it outwards.
 */
function gateFrame(layout: SiteLayout, map: Mapper, out: number) {
  const [a, b] = layout.gate;
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const d: Pt = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  const n: Pt = [d[1], -d[0]]; // outwards
  const pa = toV3(map, [a[0] - d[0] * 0.6 + n[0] * out, a[1] - d[1] * 0.6 + n[1] * out], 0);
  const pb = toV3(map, [b[0] + d[0] * 0.6 + n[0] * out, b[1] + d[1] * 0.6 + n[1] * out], 0);
  return {
    mid: pa.clone().add(pb).multiplyScalar(0.5),
    span: pa.distanceTo(pb),
    ang: Math.atan2(-(pb.z - pa.z), pb.x - pa.x),
  };
}

function Entrance({ layout, map, motion }: { layout: SiteLayout; map: Mapper; motion: boolean }) {
  return layout.entrance.kind === 'arch' ? <Gate layout={layout} map={map} motion={motion} /> : <PillarGate layout={layout} map={map} />;
}

/** Entrance arch over the main road, modelled on the real arch at the site. */
function Gate({ layout, map, motion }: { layout: SiteLayout; map: Mapper; motion: boolean }) {
  const { mid, span, ang } = useMemo(() => gateFrame(layout, map, 1.2), [layout, map]);

  const BASE_H = 2.5;
  const TOP = 8.4;
  const BEAM_H = 1.55;
  const COL = 1.1;
  const beamLen = span + COL;

  const parts = useMemo(() => {
    const stone = stoneTexture();
    stone.wrapS = stone.wrapT = THREE.RepeatWrapping;
    stone.repeat.set(1, 2);
    const col = columnTextures(!layout.entrance.tamil);
    const sign = signTextures(beamLen, BEAM_H, layout.entrance.tamil, layout.entrance.lines);
    const leaf = gateLeafTexture();
    const white = new THREE.MeshStandardMaterial({ color: '#eef1f6', roughness: 0.45 });
    const blue = new THREE.MeshStandardMaterial({ color: ARCH_BLUE, roughness: 0.4, metalness: 0.15 });
    const colFace = new THREE.MeshStandardMaterial({
      map: col.map,
      emissiveMap: col.glow,
      emissive: '#ffffff',
      emissiveIntensity: 0.55,
      roughness: 0.4,
    });
    const signFace = new THREE.MeshStandardMaterial({
      map: sign.map,
      emissiveMap: sign.glow,
      emissive: '#fff6df',
      emissiveIntensity: 0.65,
      roughness: 0.4,
    });
    // BoxGeometry faces: +x, -x, +y, -y, +z (inside), -z (road)
    const column = [colFace, colFace, white, white, white, white];
    const beam = [blue, blue, white, blue, signFace, signFace];
    const stoneMat = new THREE.MeshStandardMaterial({ map: stone, roughness: 0.95 });
    const leafMat = new THREE.MeshStandardMaterial({ map: leaf, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.5, metalness: 0.3 });
    return { stone, col, sign, leaf, white, blue, colFace, signFace, column, beam, stoneMat, leafMat };
  }, [beamLen, layout]);
  useEffect(
    () => () => {
      [parts.stone, parts.col.map, parts.col.glow, parts.sign.map, parts.sign.glow, parts.leaf].forEach((t) => t.dispose());
      [parts.white, parts.blue, parts.colFace, parts.signFace, parts.stoneMat, parts.leafMat].forEach((m) => m.dispose());
    },
    [parts]
  );

  const leafW = span / 2 - 0.75;
  const leafGeo = useMemo(() => {
    const g = new THREE.PlaneGeometry(leafW, 2.1);
    g.translate(leafW / 2, 1.05, 0);
    return g;
  }, [leafW]);
  useEffect(() => () => leafGeo.dispose(), [leafGeo]);
  const OPEN = THREE.MathUtils.degToRad(88);
  const root = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    // the arch never gets in the way of picking a plot
    root.current?.traverse((o) => {
      o.raycast = () => {};
    });
  });

  return (
    <group ref={root} position={[mid.x, 0.3, mid.z]} rotation={[0, ang, 0]}>
      {[-1, 1].map((side) => (
        <group key={side} position={[(side * span) / 2, 0, 0]}>
          {/* stone base */}
          <mesh position={[0, BASE_H / 2, 0]} material={parts.stoneMat} castShadow receiveShadow>
            <boxGeometry args={[1.5, BASE_H, 1.5]} />
          </mesh>
          <mesh position={[0, BASE_H + 0.06, 0]} material={parts.white}>
            <boxGeometry args={[1.6, 0.12, 1.6]} />
          </mesh>
          {/* blue-and-white column */}
          <mesh position={[0, (BASE_H + 0.12 + TOP) / 2, 0]} material={parts.column} castShadow>
            <boxGeometry args={[COL, TOP - BASE_H - 0.12, COL]} />
          </mesh>
          {/* small wall lights on the stone, as at the site */}
          {[-0.77, 0.77].map((z) => (
            <mesh key={z} position={[0, 1.7, z]}>
              <boxGeometry args={[0.18, 0.32, 0.04]} />
              <meshBasicMaterial color="#ffe2a8" toneMapped={false} />
            </mesh>
          ))}
        </group>
      ))}

      {/* sign beam */}
      <mesh position={[0, TOP - BEAM_H / 2, 0]} material={parts.beam} castShadow>
        <boxGeometry args={[beamLen, BEAM_H, COL]} />
      </mesh>
      {/* downlights under the beam */}
      {[-0.3, -0.1, 0.1, 0.3].map((f) => (
        <mesh key={f} position={[f * span, TOP - BEAM_H - 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.16, 16]} />
          <meshBasicMaterial color="#fff1cc" toneMapped={false} side={THREE.DoubleSide} />
        </mesh>
      ))}
      {[-0.2, 0.2].map((f) => (
        <pointLight key={f} position={[f * span, TOP - BEAM_H - 0.3, 0]} color="#ffd9a0" intensity={38} distance={13} decay={2} />
      ))}

      {/* swing gates, standing open against the inside of the pillars */}
      <mesh geometry={leafGeo} material={parts.leafMat} position={[-span / 2 + 0.75, 0, 0]} rotation={[0, -OPEN, 0]} />
      <mesh geometry={leafGeo} material={parts.leafMat} position={[span / 2 - 0.75, 0, 0]} rotation={[0, Math.PI + OPEN, 0]} />

      {/* CCTV on the arch: one watching the road, one watching the layout */}
      <CctvCamera position={[span / 2 - 0.05, TOP - BEAM_H - 0.15, -COL / 2 - 0.05]} yaw={Math.PI / 2 + 0.35} sweep={0.45} motion={motion} />
      <CctvCamera position={[-span / 2 + 0.05, TOP - BEAM_H - 0.15, COL / 2 + 0.05]} yaw={-Math.PI / 2 + 0.35} sweep={0.45} motion={motion} phase={1.7} />
    </group>
  );
}

/** Navy name board with a gold frame: Vishthaw emblem, the Tamil name and the English name under it. */
function boardTextures(width: number, height: number, name: NameOutline | undefined, english: string) {
  const W = 2048;
  const H = Math.round((W * height) / width);
  const draw = (glow: boolean) => (g: CanvasRenderingContext2D) => {
    g.fillStyle = glow ? '#141c2c' : '#0f2244';
    g.fillRect(0, 0, W, H);
    const gold = glow ? '#b89a5c' : '#f9c51f';
    g.strokeStyle = gold;
    g.lineWidth = H * 0.03;
    g.strokeRect(H * 0.07, H * 0.07, W - H * 0.14, H - H * 0.14);
    // emblem
    const ex = H * 0.68;
    g.beginPath();
    g.arc(ex, H / 2, H * 0.29, 0, Math.PI * 2);
    g.fillStyle = gold;
    g.fill();
    g.fillStyle = glow ? '#000' : '#0f2244';
    g.font = `800 ${Math.round(H * 0.2)}px system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('V', ex, H / 2 + H * 0.01);
    // Tamil name, drawn from the pre-shaped outline (or the English name in large type)
    const left = H * 1.18;
    const boxW = W - left - H * 0.35;
    const boxH = H * 0.44;
    if (name) {
      const k = Math.min(boxW / name.advance, boxH / (name.ascent + name.descent));
      g.save();
      g.translate(left + (boxW - name.advance * k) / 2, H * 0.14 + name.ascent * k + H * 0.04);
      g.scale(k, k);
      g.fillStyle = glow ? '#fff' : '#f7f3ea';
      g.fill(new Path2D(name.d));
      g.restore();
    } else {
      g.fillStyle = glow ? '#fff' : '#f7f3ea';
      g.font = `800 ${Math.round(boxH * 0.8)}px system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`;
      g.fillText(english.toUpperCase(), left + boxW / 2, H * 0.38);
    }
    // English name
    g.fillStyle = gold;
    g.font = `600 ${Math.round(H * 0.13)}px system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`;
    (g as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = `${Math.round(H * 0.05)}px`;
    g.fillText(`${english.toUpperCase()}  ·  VISHTHAW`, left + boxW / 2, H * 0.78);
  };
  return { map: canvasTex(W, H, draw(false)), glow: canvasTex(W, H, draw(true), false) };
}

/**
 * A simple entrance for a layout without an arch photo: two navy pillars with
 * gold caps and lamps, and a name board across the top. Drawn for illustration.
 */
function PillarGate({ layout, map }: { layout: SiteLayout; map: Mapper }) {
  const { mid, span, ang } = useMemo(() => gateFrame(layout, map, 0.7), [layout, map]);
  const PIL = 0.9;
  const BASE = 1.1;
  const TOP = 5.6;
  const BOARD_H = 1.35;
  const boardLen = span + PIL + 0.3;

  const parts = useMemo(() => {
    const stone = stoneTexture();
    stone.wrapS = stone.wrapT = THREE.RepeatWrapping;
    const board = boardTextures(boardLen, BOARD_H, layout.entrance.tamil, layout.entrance.english);
    const navy = new THREE.MeshStandardMaterial({ color: '#13284d', roughness: 0.45, metalness: 0.15 });
    const gold = new THREE.MeshStandardMaterial({ color: '#f9c51f', roughness: 0.3, metalness: 0.65 });
    const stoneMat = new THREE.MeshStandardMaterial({ map: stone, roughness: 0.95 });
    const face = new THREE.MeshStandardMaterial({
      map: board.map,
      emissiveMap: board.glow,
      emissive: '#fff3d6',
      emissiveIntensity: 0.6,
      roughness: 0.4,
    });
    // BoxGeometry faces: +x, -x, +y, -y, +z, -z
    const boardMats = [navy, navy, gold, navy, face, face];
    return { stone, board, navy, gold, stoneMat, face, boardMats };
  }, [boardLen, layout]);
  useEffect(
    () => () => {
      [parts.stone, parts.board.map, parts.board.glow].forEach((t) => t.dispose());
      [parts.navy, parts.gold, parts.stoneMat, parts.face].forEach((m) => m.dispose());
    },
    [parts]
  );
  const root = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    root.current?.traverse((o) => {
      o.raycast = () => {};
    });
  });

  return (
    <group ref={root} position={[mid.x, 0.3, mid.z]} rotation={[0, ang, 0]}>
      {[-1, 1].map((side) => (
        <group key={side} position={[(side * span) / 2, 0, 0]}>
          <mesh position={[0, BASE / 2, 0]} material={parts.stoneMat} castShadow receiveShadow>
            <boxGeometry args={[PIL + 0.3, BASE, PIL + 0.3]} />
          </mesh>
          <mesh position={[0, (BASE + TOP) / 2, 0]} material={parts.navy} castShadow>
            <boxGeometry args={[PIL, TOP - BASE, PIL]} />
          </mesh>
          {/* gold bands */}
          {[BASE + 0.5, TOP - BOARD_H - 0.35].map((y) => (
            <mesh key={y} position={[0, y, 0]} material={parts.gold}>
              <boxGeometry args={[PIL + 0.04, 0.09, PIL + 0.04]} />
            </mesh>
          ))}
          {/* cap and lamp */}
          <mesh position={[0, TOP + 0.09, 0]} material={parts.gold} castShadow>
            <boxGeometry args={[PIL + 0.22, 0.18, PIL + 0.22]} />
          </mesh>
          <mesh position={[0, TOP + 0.5, 0]}>
            <sphereGeometry args={[0.26, 16, 16]} />
            <meshStandardMaterial color="#fff2c8" emissive="#ffc86a" emissiveIntensity={2.6} />
          </mesh>
          <pointLight position={[0, TOP + 0.6, 0]} color="#ffd9a0" intensity={14} distance={9} decay={2} />
        </group>
      ))}
      {/* name board across the top */}
      <mesh position={[0, TOP - BOARD_H / 2 - 0.05, 0]} material={parts.boardMats} castShadow>
        <boxGeometry args={[boardLen, BOARD_H, 0.24]} />
      </mesh>
    </group>
  );
}

/* ------------------------------ CCTV ------------------------------ */

/**
 * A bullet CCTV camera on a short bracket: slowly panning, with a blinking
 * red light and a faint cone showing what it watches.
 * `yaw` is the direction it faces (0 = +x of its parent).
 */
function CctvCamera({
  position,
  yaw,
  sweep = 0.5,
  motion = true,
  phase = 0,
}: {
  position: [number, number, number];
  yaw: number;
  sweep?: number;
  motion?: boolean;
  phase?: number;
}) {
  const root = useRef<THREE.Group>(null);
  const pan = useRef<THREE.Group>(null);
  const led = useRef<THREE.Mesh>(null);
  const t = useRef(phase * 3);
  useLayoutEffect(() => {
    root.current?.traverse((o) => {
      o.raycast = () => {};
    });
  }, []);
  const cone = useMemo(() => {
    const g = new THREE.ConeGeometry(1.9, 6.5, 28, 1, true);
    g.rotateZ(Math.PI / 2);
    g.translate(3.25, 0, 0);
    return g;
  }, []);
  useEffect(() => () => cone.dispose(), [cone]);

  useFrame((_, dt) => {
    if (motion) t.current += Math.min(dt, 0.1);
    if (pan.current) pan.current.rotation.y = yaw + (motion ? sweep * Math.sin(t.current * 0.35 + phase) : 0);
    if (led.current) (led.current.material as THREE.MeshBasicMaterial).opacity = motion ? (Math.sin(t.current * 5) > 0.2 ? 1 : 0.15) : 1;
  });

  return (
    <group ref={root} position={position} scale={1.5}>
      {/* bracket */}
      <mesh position={[0, 0.12, 0]}>
        <boxGeometry args={[0.12, 0.3, 0.12]} />
        <meshStandardMaterial color="#d9dde4" roughness={0.5} />
      </mesh>
      <group ref={pan} rotation={[0, yaw, 0]}>
        <group rotation={[0, 0, -0.42]}>
          {/* housing, sun shield, lens */}
          <mesh position={[0.42, 0, 0]} castShadow>
            <boxGeometry args={[0.78, 0.3, 0.32]} />
            <meshStandardMaterial color="#f2f4f7" roughness={0.35} metalness={0.1} />
          </mesh>
          <mesh position={[0.46, 0.18, 0]}>
            <boxGeometry args={[0.9, 0.04, 0.4]} />
            <meshStandardMaterial color="#e6e9ee" roughness={0.4} />
          </mesh>
          <mesh position={[0.82, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.11, 0.11, 0.05, 16]} />
            <meshStandardMaterial color="#0b1220" roughness={0.1} metalness={0.8} />
          </mesh>
          <mesh ref={led} position={[0.84, -0.13, 0.1]}>
            <sphereGeometry args={[0.035, 8, 8]} />
            <meshBasicMaterial color="#ff2b2b" toneMapped={false} transparent />
          </mesh>
          {/* field of view */}
          <mesh geometry={cone} position={[0.84, 0, 0]} raycast={() => null}>
            <meshBasicMaterial color="#ffe3a3" transparent opacity={0.05} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

/** Street lights along the roads that have them on site, with a soft glow sprite. */
function StreetLights({ layout, map, motion }: { layout: SiteLayout; map: Mapper; motion: boolean }) {
  const glow = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d')!;
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255,214,140,0.95)');
    grad.addColorStop(0.35, 'rgba(255,190,90,0.35)');
    grad.addColorStop(1, 'rgba(255,190,90,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }, []);
  useEffect(() => () => glow.dispose(), [glow]);
  // poles alternate between the two kerbs, every 18 m; `rot` turns the arm across an east-west road
  const pts: { p: Pt; dir: 1 | -1; rot: number }[] = [];
  for (const key of layout.lights ?? []) {
    const road = layout.roads.find((r) => r.key === key);
    if (!road) continue;
    const xs = road.poly.map((p) => p[0]);
    const ys = road.poly.map((p) => p[1]);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    if (y1 - y0 >= x1 - x0) {
      for (let y = y0 + 12, i = 0; y < y1 - 4; y += 18, i++) pts.push({ p: [i % 2 ? x1 - 0.5 : x0 + 0.5, y], dir: i % 2 ? -1 : 1, rot: 0 });
    } else {
      for (let x = x0 + 12, i = 0; x < x1 - 4; x += 18, i++) pts.push({ p: [x, i % 2 ? y1 - 0.5 : y0 + 0.5], dir: i % 2 ? -1 : 1, rot: -Math.PI / 2 });
    }
  }
  if (!pts.length) return null;
  return (
    <group>
      {pts.map(({ p, dir, rot }, i) => {
        const v = toV3(map, p, 0.3);
        return (
          <group key={i} position={v} rotation={[0, rot, 0]}>
            <mesh position={[0, 3, 0]}>
              <cylinderGeometry args={[0.09, 0.13, 6, 6]} />
              <meshStandardMaterial color="#1b2638" metalness={0.5} roughness={0.4} />
            </mesh>
            <mesh position={[dir * 0.9, 6, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.06, 0.06, 1.8, 6]} />
              <meshStandardMaterial color="#1b2638" />
            </mesh>
            <mesh position={[dir * 1.7, 5.85, 0]}>
              <sphereGeometry args={[0.28, 12, 12]} />
              <meshStandardMaterial color="#fff2c8" emissive="#ffc86a" emissiveIntensity={3} />
            </mesh>
            <sprite position={[dir * 1.7, 5.8, 0]} scale={[4.2, 4.2, 1]} raycast={() => null}>
              <spriteMaterial map={glow} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
            </sprite>
            {/* CCTV on every other pole, watching along the road */}
            {i % 2 === 1 && (
              <CctvCamera
                position={[dir * 0.16, 4.5, 0]}
                yaw={i % 4 === 1 ? Math.PI / 2 - dir * 0.3 : -Math.PI / 2 + dir * 0.3}
                sweep={0.5}
                motion={motion}
                phase={i}
              />
            )}
          </group>
        );
      })}
    </group>
  );
}

/** A loose ring of trees around the site (one instanced mesh each for leaves and trunks). */
function Trees({ layout, map }: { layout: SiteLayout; map: Mapper }) {
  const leaves = useRef<THREE.InstancedMesh>(null);
  const trunks = useRef<THREE.InstancedMesh>(null);
  const spots = useMemo(() => {
    const b = layout.boundary;
    const n = b.length;
    // winding of the boundary tells which side of each edge is outside
    let area = 0;
    for (let i = 0; i < n; i++) area += b[i][0] * b[(i + 1) % n][1] - b[(i + 1) % n][0] * b[i][1];
    const out = area > 0 ? -1 : 1;
    // no trees on roads (inside or around the site) or on the frontage road and canal
    const blocked: Pt[][] = [...layout.roads.map((r) => r.poly), ...(layout.surroundings?.roads.map((r) => r.poly) ?? [])];
    if (layout.frontRoad) {
      const [a, c] = layout.frontRoad.edge;
      const len = Math.hypot(c[0] - a[0], c[1] - a[1]);
      const d: Pt = [(c[0] - a[0]) / len, (c[1] - a[1]) / len];
      const nn: Pt = [d[1], -d[0]];
      const at = (t: number, off: number): Pt => [a[0] + d[0] * t + nn[0] * off, a[1] + d[1] * t + nn[1] * off];
      const far = 3.2 + layout.frontRoad.widthM + 2.6;
      blocked.push([at(-FRONT_EXT, -1), at(len + FRONT_EXT, -1), at(len + FRONT_EXT, far), at(-FRONT_EXT, far)]);
    }
    // keep the entrance clear
    const [ga, gb] = layout.gate;
    const gx = (ga[0] + gb[0]) / 2;
    const gy = (ga[1] + gb[1]) / 2;
    blocked.push([[gx - 9, gy - 9], [gx + 9, gy - 9], [gx + 9, gy + 9], [gx - 9, gy + 9]]);
    const spotsOut: Pt[] = [];
    for (const i of layout.treeEdges ?? b.map((_, k) => k)) {
      const p = b[i];
      const q = b[(i + 1) % n];
      const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (len < 6) continue;
      // outward normal, 5.25 m off the boundary
      const off: Pt = [((q[1] - p[1]) / len) * out * -5.25, (-(q[0] - p[0]) / len) * out * -5.25];
      for (let t = 5.5; t < len; t += 11) {
        const f = t / len;
        const pt: Pt = [p[0] + (q[0] - p[0]) * f + off[0], p[1] + (q[1] - p[1]) * f + off[1]];
        if (!blocked.some((poly) => inside(pt, poly, 2.5))) spotsOut.push(pt);
      }
    }
    return spotsOut;
  }, [layout]);

  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    spots.forEach((p, i) => {
      const s = 0.8 + ((i * 37) % 10) / 22;
      const v = toV3(map, p, 0);
      m.compose(new THREE.Vector3(v.x, 3.2 * s, v.z), new THREE.Quaternion(), new THREE.Vector3(s, s * 1.15, s));
      leaves.current?.setMatrixAt(i, m);
      m.compose(new THREE.Vector3(v.x, 0.9 * s, v.z), new THREE.Quaternion(), new THREE.Vector3(s, s, s));
      trunks.current?.setMatrixAt(i, m);
    });
    if (leaves.current) leaves.current.instanceMatrix.needsUpdate = true;
    if (trunks.current) trunks.current.instanceMatrix.needsUpdate = true;
  }, [spots, map]);

  return (
    <group>
      <instancedMesh ref={leaves} args={[undefined, undefined, spots.length]} castShadow raycast={() => null}>
        <icosahedronGeometry args={[2.1, 0]} />
        <meshStandardMaterial color={COLORS.tree} roughness={0.9} flatShading />
      </instancedMesh>
      <instancedMesh ref={trunks} args={[undefined, undefined, spots.length]} raycast={() => null}>
        <cylinderGeometry args={[0.18, 0.26, 1.8, 5]} />
        <meshStandardMaterial color={COLORS.trunk} roughness={1} />
      </instancedMesh>
    </group>
  );
}

/* ------------------------------ park & area names ------------------------------ */

/** Seeded random numbers, so the park looks the same on every visit. */
function seeded(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/**
 * The park: a raised lawn, a cream walking path round it, an orange play
 * court with a white gazebo (as in the brochure's park), benches and two
 * kinds of trees (instanced, so they cost almost nothing to draw).
 */
function Park({ area, map }: { area: LayoutArea; map: Mapper }) {
  const lawn = useMemo(() => extrude(inset(area.poly, 0.35), map, 0.34), [area, map]);
  const path = useMemo(() => {
    const shape = new THREE.Shape(inset(area.poly, 2.4).map(map.w));
    shape.holes.push(new THREE.Path(inset(area.poly, 4.2).map(map.w)));
    const g = new THREE.ExtrudeGeometry(shape, { depth: 0.08, bevelEnabled: false });
    g.rotateX(-Math.PI / 2);
    return g;
  }, [area, map]);
  const [cx, cy] = centroid(area.poly);
  const court = toV3(map, [cx - 4, cy + 1], 0.66);
  const trees = useMemo(() => {
    const rnd = seeded(91);
    const ring = inset(area.poly, 1.2);
    const keepOut = inset(area.poly, 5.2);
    const out: { p: Pt; s: number; kind: 0 | 1 }[] = [];
    let guard = 0;
    while (out.length < 34 && guard++ < 2000) {
      const xs = area.poly.map((q) => q[0]);
      const ys = area.poly.map((q) => q[1]);
      const p: Pt = [Math.min(...xs) + rnd() * (Math.max(...xs) - Math.min(...xs)), Math.min(...ys) + rnd() * (Math.max(...ys) - Math.min(...ys))];
      if (!inside(p, ring)) continue;
      // trees in a belt round the edge and in clumps away from the court
      const nearEdge = !inside(p, keepOut);
      const nearCourt = Math.hypot(p[0] - (cx - 4), p[1] - (cy + 1)) < 9;
      if (nearCourt || (!nearEdge && rnd() > 0.35)) continue;
      if (out.some((o) => Math.hypot(o.p[0] - p[0], o.p[1] - p[1]) < 3.2)) continue;
      out.push({ p, s: 0.75 + rnd() * 0.55, kind: rnd() > 0.3 ? 0 : 1 });
    }
    return out;
  }, [area, cx, cy]);
  const round = useRef<THREE.InstancedMesh>(null);
  const cone = useRef<THREE.InstancedMesh>(null);
  const trunks = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    let r = 0;
    let c = 0;
    trees.forEach((t, i) => {
      const v = toV3(map, t.p, 0.64);
      const sc = t.s;
      if (t.kind === 0) {
        m.compose(new THREE.Vector3(v.x, v.y + 2.6 * sc, v.z), q, new THREE.Vector3(sc, sc * 0.9, sc));
        round.current?.setMatrixAt(r++, m);
      } else {
        m.compose(new THREE.Vector3(v.x, v.y + 2.9 * sc, v.z), q, new THREE.Vector3(sc, sc, sc));
        cone.current?.setMatrixAt(c++, m);
      }
      m.compose(new THREE.Vector3(v.x, v.y + 0.7 * sc, v.z), q, new THREE.Vector3(sc, sc, sc));
      trunks.current?.setMatrixAt(i, m);
    });
    if (round.current) {
      round.current.count = r;
      round.current.instanceMatrix.needsUpdate = true;
    }
    if (cone.current) {
      cone.current.count = c;
      cone.current.instanceMatrix.needsUpdate = true;
    }
    if (trunks.current) trunks.current.instanceMatrix.needsUpdate = true;
  }, [trees, map]);
  useEffect(() => () => {
    lawn.dispose();
    path.dispose();
  }, [lawn, path]);
  const benches = useMemo(() => inset(area.poly, 3.3).filter((_, i) => i % 2 === 0), [area]);

  return (
    <group raycast={() => null}>
      <mesh geometry={lawn} position={[0, 0.3, 0]} receiveShadow raycast={() => null}>
        <meshStandardMaterial color="#3f7d3a" roughness={0.95} />
      </mesh>
      <mesh geometry={path} position={[0, 0.65, 0]} receiveShadow raycast={() => null}>
        <meshStandardMaterial color="#e9dfc6" roughness={0.9} />
      </mesh>
      {/* play court and gazebo */}
      <mesh position={court} rotation={[-Math.PI / 2, 0, 0]} receiveShadow raycast={() => null}>
        <circleGeometry args={[6.2, 40]} />
        <meshStandardMaterial color="#e08a3c" roughness={0.85} />
      </mesh>
      <group position={[court.x + 1.5, court.y, court.z - 1]}>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = (i / 6) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 2.1, 1.3, Math.sin(a) * 2.1]} castShadow raycast={() => null}>
              <cylinderGeometry args={[0.12, 0.12, 2.6, 6]} />
              <meshStandardMaterial color="#f4f1ea" roughness={0.5} />
            </mesh>
          );
        })}
        <mesh position={[0, 3.15, 0]} castShadow raycast={() => null}>
          <coneGeometry args={[3.1, 1.5, 6]} />
          <meshStandardMaterial color="#9a3b2e" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.12, 0]} receiveShadow raycast={() => null}>
          <cylinderGeometry args={[2.6, 2.6, 0.24, 6]} />
          <meshStandardMaterial color="#d9d2c3" roughness={0.8} />
        </mesh>
      </group>
      {benches.map((b, i) => {
        const v = toV3(map, b, 0.95);
        return (
          <mesh key={i} position={v} castShadow raycast={() => null}>
            <boxGeometry args={[1.6, 0.45, 0.55]} />
            <meshStandardMaterial color="#6b4a2f" roughness={0.8} />
          </mesh>
        );
      })}
      <instancedMesh ref={round} args={[undefined, undefined, trees.length]} castShadow raycast={() => null}>
        <icosahedronGeometry args={[1.9, 1]} />
        <meshStandardMaterial color="#2f6b3a" roughness={0.9} flatShading />
      </instancedMesh>
      <instancedMesh ref={cone} args={[undefined, undefined, trees.length]} castShadow raycast={() => null}>
        <coneGeometry args={[1.5, 4.2, 7]} />
        <meshStandardMaterial color="#285a34" roughness={0.9} flatShading />
      </instancedMesh>
      <instancedMesh ref={trunks} args={[undefined, undefined, trees.length]} raycast={() => null}>
        <cylinderGeometry args={[0.16, 0.24, 1.4, 5]} />
        <meshStandardMaterial color={COLORS.trunk} roughness={1} />
      </instancedMesh>
    </group>
  );
}

/** Names of the park, shop and reserved site, laid flat beside them. */
function AreaTags({ areas, map }: { areas: LayoutArea[]; map: Mapper }) {
  const labels = useMemo(
    () =>
      areas.map((a) => {
        const xs = a.poly.map((p) => p[0]);
        const ys = a.poly.map((p) => p[1]);
        const w = Math.max(...xs) - Math.min(...xs);
        const h = Math.max(...ys) - Math.min(...ys);
        const [cx, cy] = centroid(a.poly);
        const park = a.key === 'park';
        const tag: RoadTag = park
          ? { at: [cx + 7, cy - h * 0.28], dir: 'ew', w: Math.min(16, w * 0.4), h: 2.8 }
          : { at: [cx, cy], dir: h > w ? 'ns' : 'ew', w: Math.min(Math.max(w, h) * 0.8, 9), h: Math.min(Math.min(w, h) * 0.45, 2.4) };
        return makeTag(a.label.toUpperCase(), tag, map, park ? 0.75 : a.key === 'shop' ? 1.25 : 0.6, park ? 'rgba(255,255,255,0.92)' : 'rgba(255,246,223,0.95)');
      }),
    [areas, map]
  );
  return <Tags labels={labels} />;
}

/* ------------------------------ selection pins ------------------------------ */

/** A gold map pin floating over each picked plot, with a ring pulsing on the ground. */
function PickPins({ layout, map, selected, motion }: { layout: SiteLayout; map: Mapper; selected: number[]; motion: boolean }) {
  return (
    <>
      {selected.map((no) => {
        const plot = layout.plots.find((p) => p.no === no);
        return plot ? <PickPin key={no} plot={plot} map={map} motion={motion} /> : null;
      })}
    </>
  );
}

function PickPin({ plot, map, motion }: { plot: LayoutPlot; map: Mapper; motion: boolean }) {
  const pin = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
  const [x, y] = centroid(plot.poly);
  const born = useRef(performance.now());
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const age = Math.min(1, (performance.now() - born.current) / 600);
    const pop = 1 - Math.pow(1 - age, 3);
    if (pin.current) {
      pin.current.position.y = 0.3 + 1.06 * HEIGHT.selected + 6.2 + (motion ? Math.sin(t * 2.2) * 0.45 : 0);
      pin.current.rotation.y = motion ? t * 1.2 : 0;
      pin.current.scale.setScalar(pop);
    }
    if (ring.current) {
      const k = motion ? (t * 0.8) % 1 : 0.5;
      ring.current.scale.setScalar(1 + k * 1.6);
      (ring.current.material as THREE.MeshBasicMaterial).opacity = 0.65 * (1 - k) * pop;
    }
  });
  return (
    <group position={[x - map.cx, 0, y - map.cy]}>
      <group ref={pin} scale={0}>
        <group scale={1.7}>
        <mesh castShadow raycast={() => null}>
          <sphereGeometry args={[1.05, 24, 16]} />
          <meshStandardMaterial color="#f9c51f" emissive="#b88400" emissiveIntensity={0.7} metalness={0.4} roughness={0.25} />
        </mesh>
        <mesh position={[0, -1.55, 0]} rotation={[Math.PI, 0, 0]} castShadow raycast={() => null}>
          <coneGeometry args={[0.72, 1.9, 24]} />
          <meshStandardMaterial color="#f9c51f" emissive="#b88400" emissiveIntensity={0.7} metalness={0.4} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0, 0]} raycast={() => null}>
          <sphereGeometry args={[0.42, 16, 12]} />
          <meshBasicMaterial color="#0d2844" />
        </mesh>
        </group>
      </group>
      <mesh ref={ring} position={[0, 0.3 + 1.06 * HEIGHT.selected + 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
        <ringGeometry args={[2.2, 2.7, 48]} />
        <meshBasicMaterial color="#fde28f" transparent opacity={0} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

/* ------------------------------ camera ------------------------------ */

type Goal = { radius: number; phi: number; theta: number; target: THREE.Vector3 };

type Cam = SiteLayout['camera'];

function presets(cam: Cam, view: ViewMode, compact: boolean): Goal {
  if (view === 'top') {
    // straight down, north at the top of the screen
    return { radius: compact ? cam.topCompact : cam.top, phi: 0.0001, theta: 0, target: new THREE.Vector3(0, 0, 0) };
  }
  const shot = compact ? cam.orbitCompact : cam.orbit;
  const target = new THREE.Vector3(...shot.target);
  const s = new THREE.Spherical().setFromVector3(new THREE.Vector3(...shot.pos).sub(target));
  return { radius: s.radius, phi: s.phi, theta: s.theta, target };
}

function Rig({ cam, view, resetKey, compact, compassRef }: { cam: Cam } & Pick<PlotSceneProps, 'view' | 'resetKey' | 'compact' | 'compassRef'>) {
  const { camera, gl } = useThree();
  const controls = useMemo(() => new OrbitControls(camera, gl.domElement), [camera, gl]);
  const goal = useRef<Goal | null>(null);
  const first = useRef(true);
  const sph = useMemo(() => new THREE.Spherical(), []);
  const off = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 30;
    controls.maxDistance = 360;
    controls.maxPolarAngle = Math.PI * 0.45;
    controls.screenSpacePanning = false;
    controls.zoomSpeed = 0.8;
    controls.rotateSpeed = 0.6;
    const stop = () => (goal.current = null);
    controls.addEventListener('start', stop);
    return () => {
      controls.removeEventListener('start', stop);
      controls.dispose();
    };
  }, [controls]);

  useEffect(() => {
    const g = presets(cam, view ?? 'orbit', compact);
    if (first.current) {
      // open slightly further out and higher, then glide in
      const start = new THREE.Spherical(g.radius * 1.45, Math.max(0.2, g.phi * 0.7), g.theta + 0.5);
      camera.position.setFromSpherical(start).add(g.target);
      controls.target.copy(g.target);
      first.current = false;
    }
    goal.current = g;
  }, [cam, view, resetKey, compact, camera, controls]);

  useFrame((_, dt) => {
    const g = goal.current;
    if (g) {
      // ease in spherical coordinates so turns follow an arc, not a straight line
      const k = 1 - Math.pow(0.03, Math.min(dt, 0.1));
      off.copy(camera.position).sub(controls.target);
      sph.setFromVector3(off);
      let dTheta = g.theta - sph.theta;
      dTheta = Math.atan2(Math.sin(dTheta), Math.cos(dTheta));
      sph.theta += dTheta * k;
      sph.phi += (g.phi - sph.phi) * k;
      sph.radius += (g.radius - sph.radius) * k;
      controls.target.lerp(g.target, k);
      off.setFromSpherical(sph);
      camera.position.copy(controls.target).add(off);
      if (Math.abs(dTheta) < 0.002 && Math.abs(g.phi - sph.phi) < 0.002 && Math.abs(g.radius - sph.radius) < 0.2) goal.current = null;
    }
    // keep the view over the site
    controls.target.x = THREE.MathUtils.clamp(controls.target.x, -60, 60);
    controls.target.z = THREE.MathUtils.clamp(controls.target.z, -100, 100);
    controls.target.y = 0;
    controls.update();
    if (compassRef?.current) compassRef.current.style.transform = `rotate(${controls.getAzimuthalAngle()}rad)`;
  });
  return null;
}

/**
 * The homepage camera: no controls at all (so the page scrolls freely on
 * phones), a slow drone-like sweep, and a glide towards the focused plot.
 * It also pins a DOM tag over that plot every frame.
 */
function ShowcaseRig({
  cam,
  compact,
  focusAt,
  motion,
  viewShift,
  focusLift,
  trackRef,
  compassRef,
}: {
  cam: Cam;
  compact: boolean;
  focusAt: THREE.Vector3 | null;
  motion: boolean;
  viewShift: number;
  focusLift: number;
  trackRef?: PlotSceneProps['trackRef'];
  compassRef?: PlotSceneProps['compassRef'];
}) {
  const { camera, size } = useThree();
  // a little further out than the picker, so the whole layout and its roads read at a glance
  const base = useMemo(() => {
    const g = presets(cam, 'orbit', compact);
    return compact ? { ...g, radius: g.radius * 1.04 } : { ...g, radius: cam.showcase.radius, phi: cam.showcase.phi };
  }, [cam, compact]);
  const cur = useRef<{ sph: THREE.Spherical; target: THREE.Vector3 } | null>(null);
  const clock = useRef(0);
  const shiftKey = useRef('');
  const lift = useRef(0);
  const v = useMemo(() => new THREE.Vector3(), []);
  const off = useMemo(() => new THREE.Vector3(), []);
  const focusTarget = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.1);
    if (motion) clock.current += dt;

    // push the projection centre right on wide screens (room for copy), and up
    // on phones while a plot is in focus (room for the card under it)
    const liftGoal = focusAt ? focusLift : 0;
    lift.current += (liftGoal - lift.current) * (motion ? 1 - Math.pow(0.18, dt) : 1);
    const key = `${size.width}x${size.height}x${viewShift}x${lift.current.toFixed(3)}`;
    if (shiftKey.current !== key) {
      const cam = camera as THREE.PerspectiveCamera;
      if (viewShift || lift.current > 0.0005)
        cam.setViewOffset(size.width, size.height, -size.width * viewShift, size.height * lift.current, size.width, size.height);
      else cam.clearViewOffset();
      shiftKey.current = key;
    }

    const t = clock.current;
    const goalTheta = base.theta + (motion ? 0.36 * Math.sin(t * 0.11) : 0);
    const goalPhi = focusAt ? base.phi - 0.12 : base.phi + (motion ? 0.04 * Math.sin(t * 0.07) : 0);
    const goalRadius = focusAt ? base.radius * (compact ? 0.74 : 0.7) : base.radius;
    // lean towards the plot but keep the layout around it in frame
    const goalTarget = focusAt ? focusTarget.copy(base.target).lerp(focusAt, 0.85) : base.target;

    if (!cur.current) {
      cur.current = { sph: new THREE.Spherical(goalRadius, goalPhi, goalTheta), target: goalTarget.clone() };
    }
    const c = cur.current;
    const k = motion ? 1 - Math.pow(0.18, dt) : 1;
    c.sph.radius += (goalRadius - c.sph.radius) * k;
    c.sph.phi += (goalPhi - c.sph.phi) * k;
    let dTheta = goalTheta - c.sph.theta;
    dTheta = Math.atan2(Math.sin(dTheta), Math.cos(dTheta));
    c.sph.theta += dTheta * k;
    c.target.lerp(goalTarget, k);
    off.setFromSpherical(c.sph);
    camera.position.copy(c.target).add(off);
    camera.lookAt(c.target);
    camera.updateMatrixWorld();

    if (compassRef?.current) compassRef.current.style.transform = `rotate(${c.sph.theta}rad)`;

    const el = trackRef?.current;
    if (el && focusAt) {
      v.set(focusAt.x, 0.3 + 1.06 * HEIGHT.selected + 0.1, focusAt.z).project(camera);
      const x = ((v.x + 1) / 2) * size.width;
      const y = ((1 - v.y) / 2) * size.height;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      el.style.visibility = v.z < 1 ? 'visible' : 'hidden';
    }
  });
  return null;
}

/** Tells the page the scene has drawn, so a placeholder can fade out. */
function ReadySignal({ onReady }: { onReady?: () => void }) {
  const frames = useRef(0);
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    frames.current += 1;
    if (frames.current > 2) {
      done.current = true;
      onReady?.();
    }
  });
  return null;
}

/* ------------------------------ scene ------------------------------ */

export default function PlotScene(props: PlotSceneProps) {
  const { layout, status, selected, onPick, onHover } = props;
  const showcase = props.mode === 'showcase';
  const motion = props.motion ?? true;
  const map = useMemo(() => makeMapper(layout.boundary), [layout]);
  const origin = useMemo(() => ({ cx: map.cx, cy: map.cy }), [map]);
  // half the site's longest side: scales shadows and fog for small and large layouts
  const R = useMemo(() => {
    const xs = layout.boundary.map((p) => p[0]);
    const ys = layout.boundary.map((p) => p[1]);
    return Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) / 2;
  }, [layout]);
  const shadowR = Math.max(120, R + 30);
  const [hovered, setHovered] = useState<number | null>(null);

  const focusAt = useMemo(() => {
    const plot = props.focus != null ? layout.plots.find((p) => p.no === props.focus) : null;
    if (!plot) return null;
    const [x, y] = centroid(plot.poly);
    return new THREE.Vector3(x - map.cx, 0, y - map.cy);
  }, [props.focus, layout, map]);

  const handleHover: NonNullable<PlotSceneProps['onHover']> = (h) => {
    if (showcase) return;
    const next = h?.no ?? null;
    setHovered(next);
    document.body.style.cursor = next ? 'pointer' : '';
    onHover?.(h);
  };
  const handlePick = (no: number) => onPick?.(no);
  useEffect(() => () => void (document.body.style.cursor = ''), []);

  return (
    <Canvas
      shadows={!props.lite}
      dpr={props.lite ? [1, 1.5] : [1, 2]}
      frameloop={props.paused ? 'never' : 'always'}
      camera={{ fov: 38, near: 1, far: 1500, position: [160, 110, 150] }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      onPointerMissed={() => handleHover(null)}
      style={showcase ? { pointerEvents: 'none', touchAction: 'auto' } : { touchAction: 'none' }}
    >
      <fog attach="fog" args={['#081629', Math.max(260, R * 3.2), Math.max(620, R * 7)]} />
      <hemisphereLight args={['#9fb4dc', '#0b1220', 0.75]} />
      <ambientLight intensity={0.25} />
      <directionalLight
        position={[-90 * (shadowR / 120), 120 * (shadowR / 120), 70 * (shadowR / 120)]}
        intensity={1.7}
        color="#ffe2b8"
        castShadow={!props.lite}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-shadowR}
        shadow-camera-right={shadowR}
        shadow-camera-top={shadowR}
        shadow-camera-bottom={-shadowR}
        shadow-camera-far={600}
        shadow-bias={-0.0004}
      />
      <directionalLight position={[80, 40, -60]} intensity={0.35} color="#7f9ad0" />

      {/* ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow raycast={() => null}>
        <planeGeometry args={[1400, 1400]} />
        <meshStandardMaterial color="#0c1a2f" roughness={1} />
      </mesh>
      <gridHelper args={[700, 70, '#1c3154', '#132542']} position={[0, 0, 0]} />

      <FrontRoad layout={layout} map={map} />
      <Site layout={layout} map={map} />
      <Surroundings layout={layout} map={map} />
      <Entrance layout={layout} map={map} motion={motion} />
      <StreetLights layout={layout} map={map} motion={motion} />
      <Trees layout={layout} map={map} />
      <Traffic layout={layout} origin={origin} motion={motion} />

      {layout.plots.map((p) => (
        <PlotMesh
          key={p.no}
          plot={p}
          map={map}
          state={status[p.no] ?? 'available'}
          isSelected={selected.includes(p.no)}
          isHovered={hovered === p.no || props.highlight === p.no}
          onPick={handlePick}
          onHover={handleHover}
        />
      ))}

      {!showcase && <PickPins layout={layout} map={map} selected={selected} motion={motion} />}

      {showcase ? (
        <ShowcaseRig
          cam={layout.camera}
          compact={props.compact}
          focusAt={focusAt}
          motion={motion}
          viewShift={props.viewShift ?? 0}
          focusLift={props.focusLift ?? 0}
          trackRef={props.trackRef}
          compassRef={props.compassRef}
        />
      ) : (
        <Rig cam={layout.camera} view={props.view} resetKey={props.resetKey} compact={props.compact} compassRef={props.compassRef} />
      )}
      <ReadySignal onReady={props.onReady} />
    </Canvas>
  );
}
