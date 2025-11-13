// @ts-nocheck
"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const PARTICLE_COUNT = 230500;
const BRANCHES = 4;
const RADIUS = 3;
const RANDOMNESS = 0.65;
const RANDOMNESS_POWER = 3.2;
const INNER_COLOR = "#836EF9";
const OUTER_COLOR = "#836EF9";
const ROTATION_SPEED = 0.4;

const vertexShader = `
  uniform float uTime;
  uniform float uRotationSpeed;
  attribute float aDistanceToCenter;
  varying vec3 vColor;

  void main() {
    vec4 modelPosition = modelMatrix * vec4(position, 1.0);
    
    float distanceToCenter = length(modelPosition.xz);
    float angle = atan(modelPosition.z, modelPosition.x);
    angle += uTime * uRotationSpeed * (1.0 - distanceToCenter * 0.05);
    
    modelPosition.x = cos(angle) * distanceToCenter;
    modelPosition.z = sin(angle) * distanceToCenter;
    
    vec4 viewPosition = viewMatrix * modelPosition;
    vec4 projectedPosition = projectionMatrix * viewPosition;
    
    gl_Position = projectedPosition;
    gl_PointSize = 2.5 * (1.0 / -viewPosition.z);
    
    vColor = color;
  }
`;

const fragmentShader = `
  varying vec3 vColor;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float distanceToCenter = length(uv);
    
    float alpha = 1.0 - smoothstep(0.0, 0.5, distanceToCenter);
    alpha = pow(alpha, 3.0);
    
    gl_FragColor = vec4(vColor, alpha);
  }
`;

export const SpiralGalaxy = () => {
  const pointsRef = useRef<THREE.Points>(null);

  const { geometry, material } = useMemo(() => {
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const colors = new Float32Array(PARTICLE_COUNT * 3);
    const distances = new Float32Array(PARTICLE_COUNT);

    const innerColor = new THREE.Color(INNER_COLOR);
    const outerColor = new THREE.Color(OUTER_COLOR);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const radius = Math.random() * RADIUS;
      const branchAngle = ((i % BRANCHES) / BRANCHES) * Math.PI * 2;
      const spinAngle = radius * 1.2;

      const randomX =
        Math.pow(Math.random(), RANDOMNESS_POWER) *
        (Math.random() > 0.5 ? 1 : -1) *
        RANDOMNESS *
        radius;
      const randomY =
        Math.pow(Math.random(), RANDOMNESS_POWER) *
        (Math.random() > 0.5 ? 1 : -1) *
        RANDOMNESS *
        radius;
      const randomZ =
        Math.pow(Math.random(), RANDOMNESS_POWER) *
        (Math.random() > 0.5 ? 1 : -1) *
        RANDOMNESS *
        radius;

      const i3 = i * 3;
      positions[i3] = Math.cos(branchAngle + spinAngle) * radius + randomX;
      positions[i3 + 1] = randomY * 0.3;
      positions[i3 + 2] = Math.sin(branchAngle + spinAngle) * radius + randomZ;

      distances[i] = radius;

      const mixedColor = innerColor.clone();
      mixedColor.lerp(outerColor, radius / RADIUS);
      colors[i3] = mixedColor.r;
      colors[i3 + 1] = mixedColor.g;
      colors[i3 + 2] = mixedColor.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    geo.setAttribute("aDistanceToCenter", new THREE.BufferAttribute(distances, 1));

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uRotationSpeed: { value: ROTATION_SPEED },
      },
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
    });

    return { geometry: geo, material: mat };
  }, []);

  useFrame((state) => {
    if (pointsRef.current) {
      material.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    // @ts-expect-error - React Three Fiber types
    <points ref={pointsRef} geometry={geometry} material={material} scale={6} />
  );
};

