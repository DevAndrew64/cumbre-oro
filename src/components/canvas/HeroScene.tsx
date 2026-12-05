"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Float, Lightformer, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { createBeanGeometry } from "./beanGeometry";
import { Steam } from "./Steam";

interface SceneProps {
  reduceMotion: boolean;
  active: boolean;
  onReady?: () => void;
}

/** Progreso de scroll del hero (0 → 1) leído fuera de React para no re-renderizar. */
function useHeroScroll() {
  const progress = useRef(0);
  useEffect(() => {
    const onScroll = () => {
      progress.current = Math.min(1.4, window.scrollY / Math.max(1, window.innerHeight));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return progress;
}

function Bean({ reduceMotion }: { reduceMotion: boolean }) {
  const rig = useRef<THREE.Group>(null);
  const spinner = useRef<THREE.Group>(null);
  const halo = useRef<THREE.Mesh>(null);
  const scroll = useHeroScroll();
  const { viewport, size } = useThree();
  const geometry = useMemo(() => createBeanGeometry(), []);
  const small = useMemo(() => createBeanGeometry(64), []);

  useEffect(() => () => {
    geometry.dispose();
    small.dispose();
  }, [geometry, small]);

  // Móvil: arriba y centrado (el texto vive abajo). Tablet: esquina superior derecha. Escritorio: a la derecha del titular.
  const layout =
    size.width < 640
      ? { x: 0, y: viewport.height * 0.2, s: 0.62 }
      : size.width < 1100
        ? { x: viewport.width * 0.3, y: viewport.height * 0.2, s: 0.72 }
        : { x: viewport.width * 0.21, y: -0.05, s: 1.15 };
  const baseX = layout.x;
  const baseY = layout.y;
  const baseScale = layout.s;

  useFrame((state, delta) => {
    const g = rig.current;
    const s = spinner.current;
    if (!g || !s) return;
    const t = state.clock.elapsedTime;
    const p = scroll.current;
    const k = 1 - Math.exp(-delta * 3);

    // Seguir el cursor con inercia
    const targetRX = -state.pointer.y * 0.35 + p * 0.9;
    const targetRY = state.pointer.x * 0.55;
    g.rotation.x += (targetRX - g.rotation.x) * k;
    g.rotation.y += (targetRY - g.rotation.y) * k;
    g.rotation.z = THREE.MathUtils.lerp(g.rotation.z, -0.45 + p * 0.7, k);

    // Scroll: el grano asciende y se aleja
    g.position.x = THREE.MathUtils.lerp(g.position.x, baseX + state.pointer.x * 0.15, k);
    g.position.y = THREE.MathUtils.lerp(g.position.y, baseY + p * 1.6, k);
    const sc = baseScale * (1 - p * 0.25);
    g.scale.setScalar(THREE.MathUtils.lerp(g.scale.x, sc, k));

    if (!reduceMotion) s.rotation.y += delta * 0.22;
    if (halo.current) halo.current.rotation.z = t * (reduceMotion ? 0 : 0.08);
  });

  return (
    <group ref={rig} position={[baseX, baseY, 0]} scale={baseScale}>
      <Float speed={reduceMotion ? 0 : 1.4} rotationIntensity={0.25} floatIntensity={0.6}>
        <group ref={spinner}>
          <mesh geometry={geometry} castShadow>
            <meshPhysicalMaterial
              color="#e0b04a"
              metalness={0.92}
              roughness={0.2}
              clearcoat={1}
              clearcoatRoughness={0.06}
              iridescence={0.15}
              iridescenceIOR={1.4}
              envMapIntensity={2.2}
            />
          </mesh>
        </group>

        {/* Halo dorado */}
        <mesh ref={halo} rotation={[Math.PI / 2.35, 0.25, 0]}>
          <torusGeometry args={[1.75, 0.006, 16, 220]} />
          <meshBasicMaterial color="#d4af37" transparent opacity={0.55} toneMapped={false} />
        </mesh>
      </Float>

      {/* Satélites cerámicos tostados */}
      <Float speed={reduceMotion ? 0 : 2} floatIntensity={1.2} rotationIntensity={1.4}>
        <mesh geometry={small} position={[-1.85, 0.95, -0.6]} scale={0.26} rotation={[0.6, 0.8, 0.4]}>
          <meshPhysicalMaterial color="#3a2116" roughness={0.38} clearcoat={0.8} clearcoatRoughness={0.25} metalness={0.1} />
        </mesh>
      </Float>
      <Float speed={reduceMotion ? 0 : 1.6} floatIntensity={1} rotationIntensity={1.2}>
        <mesh geometry={small} position={[1.55, -1.25, 0.4]} scale={0.18} rotation={[-0.4, 0.3, 1.2]}>
          <meshPhysicalMaterial color="#c86d51" roughness={0.3} clearcoat={1} metalness={0.55} />
        </mesh>
      </Float>

      {!reduceMotion && <Steam position={[0, 1.15, 0]} />}
    </group>
  );
}

function Studio() {
  return (
    <Environment resolution={256} frames={1}>
      <group rotation={[-Math.PI / 3, 0, 1]}>
        <Lightformer form="circle" intensity={5} color="#f5e2a1" rotation-x={Math.PI / 2} position={[0, 5, -9]} scale={2.5} />
        <Lightformer form="ring" intensity={2.4} color="#c86d51" rotation-y={Math.PI / 2} position={[-5, 1, -1]} scale={4} />
        <Lightformer form="rect" intensity={3.2} color="#fff6e0" rotation-y={-Math.PI / 2} position={[10, 1, 0]} scale={[10, 2, 1]} />
        <Lightformer form="rect" intensity={1.6} color="#1d5a45" rotation-y={Math.PI / 2} position={[-10, -1, 0]} scale={[10, 10, 1]} />
        {/* Softbox frontal cálido: da el cuerpo dorado al grano */}
        <Lightformer form="rect" intensity={2.2} color="#ffd98a" position={[0, 0, 10]} scale={[14, 6, 1]} />
        <Lightformer form="circle" intensity={1.2} color="#f4efe6" position={[0, -6, 4]} scale={6} />
      </group>
    </Environment>
  );
}

export default function HeroScene({ reduceMotion, active, onReady }: SceneProps) {
  return (
    <Canvas
      camera={{ position: [0, 0, 6.2], fov: 35 }}
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      frameloop={active ? "always" : "never"}
      aria-hidden="true"
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        // Dos frames después del primer render, la escena ya está compilada y visible.
        requestAnimationFrame(() => requestAnimationFrame(() => onReady?.()));
      }}
    >
      <ambientLight intensity={0.15} />
      <directionalLight position={[4, 6, 5]} intensity={1.4} color="#fff2d6" />
      <pointLight position={[-4, -2, 3]} intensity={18} color="#c86d51" distance={12} />
      <Studio />
      <Bean reduceMotion={reduceMotion} />
      <Sparkles
        count={reduceMotion ? 60 : 160}
        scale={[11, 6.5, 5]}
        size={2.4}
        speed={reduceMotion ? 0 : 0.28}
        opacity={0.75}
        color="#d4af37"
        noise={0.6}
      />
    </Canvas>
  );
}
