"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Line, PointMaterial, Points } from "@react-three/drei";
import { useMemo, useRef, useState } from "react";
import * as THREE from "three";

// A running system drawn as a point cloud: each cluster is a service (client, API,
// database, cache, queue...), the orange hub is the API, and pulses are requests.
const COUNT = 3600;
const CLUSTERS = 7;

// Seeded random so the scene is the same on every load (and render stays pure).
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeGraph(ink: string, signal: string, seed = 7) {
  const rand = seeded(seed);
  const gauss = () => Math.sqrt(-2 * Math.log(rand() || 1e-9)) * Math.cos(2 * Math.PI * rand());
  const services = Array.from(
    { length: CLUSTERS },
    () => new THREE.Vector3((rand() - 0.5) * 5.2, (rand() - 0.5) * 3.4, (rand() - 0.5) * 3)
  );
  services[0].set(0.4, 0.2, 0.9); // the API hub sits in front, near the middle

  const positions = new Float32Array(COUNT * 3);
  const colors = new Float32Array(COUNT * 3);
  const base = new THREE.Color(ink);
  const hot = new THREE.Color(signal);

  for (let i = 0; i < COUNT; i++) {
    const c = i % CLUSTERS;
    const center = services[c];
    const spread = c === 0 ? 0.16 : 0.2 + (c % 3) * 0.12;
    positions.set(
      [center.x + gauss() * spread, center.y + gauss() * spread, center.z + gauss() * spread],
      i * 3
    );
    const tone = (c === 0 ? hot : base).clone().multiplyScalar(0.35 + rand() * 0.65);
    colors.set([tone.r, tone.g, tone.b], i * 3);
  }

  return { positions, colors, hub: services[0], services: services.slice(1) };
}

function Pulse({ from, to, offset, color }: { from: THREE.Vector3; to: THREE.Vector3; offset: number; color: string }) {
  const ref = useRef<THREE.Mesh>(null!);
  useFrame(({ clock }) => {
    // Out and back, like a request and its response.
    const t = (clock.elapsedTime * 0.35 + offset) % 2;
    ref.current.position.lerpVectors(from, to, t < 1 ? t : 2 - t);
  });
  return (
    <mesh ref={ref} position={from}>
      <sphereGeometry args={[0.04, 10, 10]} />
      <meshBasicMaterial color={color} />
    </mesh>
  );
}

// Build intro: the points fill a progress bar, then the bar bursts into the services.
const FILL = 0.9; // seconds for the bar to fill
const LAUNCH = 0.5; // the left end of the bar launches first, the right end this much later
const FLIGHT = 1; // seconds for one point to fly to its service
const BAR = 5.6; // bar length in scene units
const easeInOut = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);

function barStart() {
  const rand = seeded(11);
  const bar = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) bar.set([-BAR / 2, (rand() - 0.5) * 0.05, (rand() - 0.5) * 0.05], i * 3);
  return bar;
}

function Graph({ animate, ink, signal }: { animate: boolean; ink: string; signal: string }) {
  const tilt = useRef<THREE.Group>(null!);
  const spin = useRef<THREE.Group>(null!);
  const cloud = useRef<THREE.Points>(null!);
  const born = useRef<number | null>(null);
  const { positions, colors, hub, services } = useMemo(() => makeGraph(ink, signal), [ink, signal]);
  // Positions are the same in both themes, so the build survives a theme switch.
  const [bar] = useState(barStart);
  const [built, setBuilt] = useState(!animate);
  const [work] = useState(() => (built ? positions : bar).slice());
  // Portrait screens show less width, so shrink the system to keep it whole in frame.
  const aspect = useThree((s) => s.size.width / s.size.height);
  const fit = aspect < 1 ? Math.max(aspect, 0.45) / 0.62 : 1;

  useFrame((state, delta) => {
    if (!animate) return;
    if (!built) {
      born.current ??= state.clock.elapsedTime;
      const t = state.clock.elapsedTime - born.current;
      const fill = Math.min(t / FILL, 1);
      const attr = cloud.current.geometry.attributes.position as THREE.BufferAttribute;
      const a = attr.array as Float32Array;
      for (let i = 0; i < COUNT; i++) {
        const f = i / COUNT;
        // Points wait at the bar's head until the fill reaches their slot.
        const bx = -BAR / 2 + Math.min(f, fill) * BAR;
        const p = easeInOut((t - FILL - f * LAUNCH) / FLIGHT);
        const k = i * 3;
        a[k] = bx + (positions[k] - bx) * p;
        a[k + 1] = bar[k + 1] + (positions[k + 1] - bar[k + 1]) * p;
        a[k + 2] = bar[k + 2] + (positions[k + 2] - bar[k + 2]) * p;
      }
      attr.needsUpdate = true;
      if (t > FILL + LAUNCH + FLIGHT) setBuilt(true);
    }
    spin.current.rotation.y += delta * 0.05;
    // The whole system leans toward the cursor (or finger).
    tilt.current.rotation.x = THREE.MathUtils.damp(tilt.current.rotation.x, -state.pointer.y * 0.3, 2.5, delta);
    tilt.current.rotation.z = THREE.MathUtils.damp(tilt.current.rotation.z, -state.pointer.x * 0.15, 2.5, delta);
  });

  return (
    <group ref={tilt} scale={fit}>
      <group ref={spin}>
        {/* Bounds are taken from the starting bar, so culling would hide the cloud once it spreads. */}
        <Points ref={cloud} positions={work} colors={colors} stride={3} frustumCulled={false}>
          <PointMaterial vertexColors size={0.035} sizeAttenuation transparent depthWrite={false} />
        </Points>
        {built && services.map((s, i) => (
          <Line key={i} points={[hub, s]} color={signal} lineWidth={1} transparent opacity={0.3} />
        ))}
        {animate && built && services.map((s, i) => <Pulse key={i} from={hub} to={s} offset={i * 0.37} color={signal} />)}
      </group>
    </group>
  );
}

export default function SystemGraph({
  animate,
  dark,
  run = 0,
}: {
  animate: boolean;
  dark: boolean;
  /** Bump to replay the build intro. */
  run?: number;
}) {
  const ink = dark ? "#ece8df" : "#141412";
  const signal = dark ? "#ff5b1f" : "#ad3a0a";
  return (
    <Canvas
      camera={{ position: [0, 0, 6.5], fov: 45 }}
      flat // no tone mapping: colours match the CSS tokens exactly
      dpr={[1, 1.75]}
      frameloop={animate ? "always" : "demand"}
      fallback={<div className="h-full w-full bg-[radial-gradient(circle_at_60%_45%,color-mix(in_oklab,var(--signal)_18%,transparent),transparent_60%)]" />}
      aria-hidden
    >
      <Graph key={run} animate={animate} ink={ink} signal={signal} />
    </Canvas>
  );
}
