"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uSpeed;
  attribute float aSeed;
  varying float vAlpha;

  void main() {
    vec3 p = position;
    float life = fract(uTime * uSpeed + aSeed);
    p.y += life * 2.4;
    p.x += sin(uTime * 0.6 + aSeed * 12.0) * 0.28 * life;
    p.z += cos(uTime * 0.45 + aSeed * 7.0) * 0.16 * life;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = (60.0 + 220.0 * life) * uPixelRatio / -mv.z;
    vAlpha = smoothstep(0.0, 0.25, life) * (1.0 - smoothstep(0.5, 1.0, life));
  }
`;

const fragmentShader = /* glsl */ `
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(0.96, 0.93, 0.88, a * a * vAlpha * 0.075);
  }
`;

/** Vapor sutil calculado íntegramente en GPU. */
export function Steam({ count = 70, speed = 0.07, position = [0, 1.05, 0] as [number, number, number] }) {
  const material = useRef<THREE.ShaderMaterial>(null);
  const dpr = useThree((s) => s.viewport.dpr);

  const { positions, seeds } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 0.7;
      positions[i * 3 + 1] = Math.random() * 0.2;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 0.5;
      seeds[i] = Math.random();
    }
    return { positions, seeds };
  }, [count]);

  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uPixelRatio: { value: 1 }, uSpeed: { value: speed } }),
    [speed],
  );

  useFrame((state) => {
    if (!material.current) return;
    const u = material.current.uniforms;
    if (u.uTime) u.uTime.value = state.clock.elapsedTime;
    if (u.uPixelRatio) u.uPixelRatio.value = dpr;
  });

  return (
    <points position={position}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aSeed" args={[seeds, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={material}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
