// @ts-nocheck
"use client";

import { useEffect, useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useTexture, Billboard } from "@react-three/drei";

export const MonadCore = () => {
  const diskRef = useRef<THREE.Mesh>(null);
  const monadTexture = useTexture("/images/monad-logo.png");

  useEffect(() => {
    if (!monadTexture) {
      return;
    }

    monadTexture.colorSpace = THREE.SRGBColorSpace;
    monadTexture.anisotropy = 16;
    monadTexture.needsUpdate = true;
  }, [monadTexture]);

  const vortexMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float time;
        varying vec2 vUv;
        
        void main() {
          vec2 uv = vUv - 0.5;
          float angle = atan(uv.y, uv.x);
          float dist = length(uv);
          
          uv += 0.015 * vec2(cos(time + angle), sin(time + angle));
          dist = length(uv);
          
          float alpha = smoothstep(0.5, 0.0, dist);
          vec3 innerColor = vec3(0.56, 0.42, 0.98);
          vec3 outerColor = vec3(0.29, 0.18, 0.58);
          vec3 color = mix(outerColor, innerColor, 1.0 - dist * 2.0);
          
          alpha *= smoothstep(0.5, 0.1, dist);
          
          gl_FragColor = vec4(color, alpha * 0.65);
        }
      `,
      transparent: true,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
  }, []);

  useFrame((state) => {
    if (diskRef.current) {
      diskRef.current.rotation.y += 0.012;
      if (vortexMaterial.uniforms) {
        vortexMaterial.uniforms.time.value = state.clock.elapsedTime;
      }
    }
  });

  const planetSize = 0.3;
  const coreSize = planetSize * 4;
  const logoSize = coreSize * 0.8;

  return (
    // @ts-expect-error - React Three Fiber types
    <group position={[0, 0, 0]}>
      {/* Void core (black hole center) */}
      {/* @ts-expect-error - React Three Fiber types */}
      <mesh>
        {/* @ts-expect-error - React Three Fiber types */}
        <sphereGeometry args={[coreSize, 128, 128]} />
        {/* @ts-expect-error - React Three Fiber types */}
        <meshStandardMaterial
          color="black"
          roughness={1}
          metalness={0}
          transparent
          opacity={0.92}
        />
      </mesh>

      {/* Monad logo billboard */}
      <Billboard follow={true} position={[0, 0, 0]}>
        {/* @ts-expect-error - React Three Fiber types */}
        <mesh>
          {/* @ts-expect-error - React Three Fiber types */}
          <planeGeometry args={[logoSize * 2, logoSize * 2]} />
          {/* @ts-expect-error - React Three Fiber types */}
          <meshBasicMaterial map={monadTexture} transparent />
        </mesh>
      </Billboard>

      {/* Accretion disk with vortex flow */}
      {/* @ts-expect-error - React Three Fiber types */}
      <mesh ref={diskRef} rotation={[Math.PI / 2, 0, 0]}>
        {/* @ts-expect-error - React Three Fiber types */}
        <planeGeometry args={[40, 40, 128, 128]} />
        <primitive object={vortexMaterial} attach="material" />
      </mesh>

      {/* Point light at center */}
      {/* @ts-expect-error - React Three Fiber types */}
      <pointLight color="#836EF9" intensity={3} distance={30} decay={2} />
    </group>
  );
};

