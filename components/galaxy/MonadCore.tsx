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

  const diskShaderMaterial = useMemo(() => {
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
          float radius = length(uv);
          float angle = atan(uv.y, uv.x);
          
          angle += time * 0.12;
          vec2 rotatedUV = vec2(cos(angle), sin(angle)) * radius;
          
          float dist = length(rotatedUV);
          float alpha = smoothstep(0.5, 0.0, dist);
          
          vec3 purpleCore = vec3(0.56, 0.42, 0.98);
          vec3 purpleEdge = vec3(0.29, 0.18, 0.58);
          vec3 color = mix(purpleEdge, purpleCore, 1.0 - dist * 2.0);
          
          alpha *= smoothstep(0.5, 0.0, dist);
          alpha *= 0.45;
          
          gl_FragColor = vec4(color, alpha);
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
      diskRef.current.rotation.y += 0.004;
      if (diskShaderMaterial.uniforms) {
        diskShaderMaterial.uniforms.time.value = state.clock.elapsedTime;
      }
    }
  });

  const planetRadius = 0.3;
  const coreRadius = planetRadius * 4;
  const logoSize = coreRadius * 0.75;
  const outerOrbitRadius = 18.5;
  const diskSize = outerOrbitRadius * 1.6;

  return (
    // @ts-expect-error - React Three Fiber types
    <group position={[0, 0, 0]}>
      {/* Black hole core */}
      {/* @ts-expect-error - React Three Fiber types */}
      <mesh>
        {/* @ts-expect-error - React Three Fiber types */}
        <sphereGeometry args={[coreRadius, 128, 128]} />
        {/* @ts-expect-error - React Three Fiber types */}
        <meshStandardMaterial
          color="black"
          roughness={1}
          metalness={0}
          transparent
          opacity={0.95}
        />
      </mesh>

      {/* Monad logo billboard (white) */}
      <Billboard follow={true} position={[0, 0, 0]}>
        {/* @ts-expect-error - React Three Fiber types */}
        <mesh>
          {/* @ts-expect-error - React Three Fiber types */}
          <planeGeometry args={[logoSize * 2, logoSize * 2]} />
          {/* @ts-expect-error - React Three Fiber types */}
          <meshBasicMaterial map={monadTexture} color="white" transparent />
        </mesh>
      </Billboard>

      {/* Volumetric accretion disk nebula */}
      {/* @ts-expect-error - React Three Fiber types */}
      <mesh ref={diskRef} rotation={[Math.PI / 2, 0, 0]}>
        {/* @ts-expect-error - React Three Fiber types */}
        <planeGeometry args={[diskSize, diskSize, 128, 128]} />
        <primitive object={diskShaderMaterial} attach="material" />
      </mesh>

      {/* Point light at center */}
      {/* @ts-expect-error - React Three Fiber types */}
      <pointLight color="#836EF9" intensity={3} distance={30} decay={2} />
    </group>
  );
};

