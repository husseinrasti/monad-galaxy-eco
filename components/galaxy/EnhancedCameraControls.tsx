// @ts-nocheck
"use client";

import { useRef, useEffect, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";

interface EnhancedCameraControlsProps {
  maxRadius: number;
}

export const EnhancedCameraControls = ({ maxRadius }: EnhancedCameraControlsProps) => {
  const controlsRef = useRef();
  const { camera, gl } = useThree();
  const lastInteractionTime = useRef(Date.now());
  const isAutoReturning = useRef(false);
  const mousePosition = useRef({ x: 0, y: 0 });
  const parallaxOffset = useRef(new THREE.Vector3(0, 0, 0));
  const [isMobile, setIsMobile] = useState(false);

  // Detect mobile devices
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Calculate dynamic camera positions based on maxRadius
  // Example: camera.position.z = maxRadius * 1.8
  const desktopZ = Math.max(15, maxRadius * 1.5); // Ensure minimum distance
  const mobileZ = Math.max(22, maxRadius * 2.0); // Further back for mobile

  const targetPosition = useRef(new THREE.Vector3(0, 5, desktopZ));
  const targetTarget = useRef(new THREE.Vector3(0, 0, 0));

  useEffect(() => {
    if (isMobile) {
      targetPosition.current.set(0, desktopZ * 0.6, mobileZ);
    } else {
      targetPosition.current.set(0, desktopZ * 0.4, desktopZ);
    }
    
    // Update current camera position if it's the initial load or auto-returning
    // Note: We don't forcibly reset camera on prop change to avoid jarring jumps during use,
    // but the auto-return logic will pick it up.
  }, [isMobile, desktopZ, mobileZ]);

  // Track mouse position for parallax (only on desktop)
  useEffect(() => {
    if (isMobile) return;

    const handleMouseMove = (event: MouseEvent) => {
      // Normalize mouse position to -1 to 1 range
      mousePosition.current = {
        x: (event.clientX / window.innerWidth) * 2 - 1,
        y: -(event.clientY / window.innerHeight) * 2 + 1,
      };
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [isMobile]);

  // Track user interaction
  useEffect(() => {
    const handleInteraction = () => {
      lastInteractionTime.current = Date.now();
      isAutoReturning.current = false;
    };

    const events = ['mousedown', 'touchstart', 'wheel'];
    events.forEach(event => {
      gl.domElement.addEventListener(event, handleInteraction);
    });

    return () => {
      events.forEach(event => {
        gl.domElement.removeEventListener(event, handleInteraction);
      });
    };
  }, [gl]);

  useFrame((state, delta) => {
    if (!controlsRef.current) return;

    const controls = controlsRef.current;
    const timeSinceInteraction = Date.now() - lastInteractionTime.current;
    const autoReturnDelay = 5000; // 5 seconds (increased a bit)

    // Apply subtle parallax effect (only on desktop)
    if (!isMobile) {
      const parallaxStrength = 0.3; // Very subtle
      const targetParallaxX = mousePosition.current.x * parallaxStrength;
      const targetParallaxY = mousePosition.current.y * parallaxStrength;
      
      // Smoothly interpolate parallax
      parallaxOffset.current.x += (targetParallaxX - parallaxOffset.current.x) * delta * 2;
      parallaxOffset.current.y += (targetParallaxY - parallaxOffset.current.y) * delta * 2;

      // Apply parallax only when not auto-returning
      if (timeSinceInteraction < autoReturnDelay) {
        camera.position.x += parallaxOffset.current.x * delta;
        camera.position.y += parallaxOffset.current.y * delta;
      }
    }

    // Auto-center camera after inactivity
    if (timeSinceInteraction > autoReturnDelay && !isAutoReturning.current) {
      isAutoReturning.current = true;
    }

    if (isAutoReturning.current) {
      // Smoothly interpolate camera position back to default
      const lerpFactor = Math.min(delta * 0.5, 1);
      
      camera.position.lerp(targetPosition.current, lerpFactor);
      controls.target.lerp(targetTarget.current, lerpFactor);
      
      // Check if we're close enough to stop auto-returning
      const distanceToTarget = camera.position.distanceTo(targetPosition.current);
      const targetDistanceToCenter = controls.target.distanceTo(targetTarget.current);
      
      if (distanceToTarget < 0.1 && targetDistanceToCenter < 0.1) {
        camera.position.copy(targetPosition.current);
        controls.target.copy(targetTarget.current);
        isAutoReturning.current = false;
      }
      
      controls.update();
    }
  });

  // Calculate dynamic zoom limits
  // minDistance = maxRadius * 0.8
  // maxDistance = maxRadius * 3
  const minDistance = Math.max(8, maxRadius * 0.6); // Allow getting a bit closer than asked, but not inside core
  const maxDistance = Math.max(30, maxRadius * 2.5); // Allow seeing full context

  return (
    <OrbitControls
      ref={controlsRef}
      // Smooth damping and inertia
      enableDamping={true}
      dampingFactor={0.05}
      rotateSpeed={0.5}
      panSpeed={0.5}
      zoomSpeed={0.6}
      
      // Enable all controls
      enableZoom={true}
      enablePan={true}
      enableRotate={true}
      
      // Improved zoom limits
      minDistance={minDistance}
      maxDistance={maxDistance}
      
      // Polar angle limits (prevent going too low or too high)
      minPolarAngle={Math.PI / 6} // 30 degrees from top
      maxPolarAngle={Math.PI / 1.3} // ~140 degrees
      
      // Azimuthal angle limits (unlimited horizontal rotation)
      minAzimuthAngle={-Infinity}
      maxAzimuthAngle={Infinity}
      
      // Target the galaxy core
      target={[0, 0, 0]}
      
      // Mobile-friendly settings
      touches={{
        ONE: THREE.TOUCH.ROTATE,
        TWO: THREE.TOUCH.DOLLY_PAN,
      }}
      
      // Zoom settings
      zoomToCursor={false}
      mouseButtons={{
        LEFT: THREE.MOUSE.ROTATE,
        MIDDLE: THREE.MOUSE.DOLLY,
        RIGHT: THREE.MOUSE.PAN,
      }}
      
      // Smooth zoom
      screenSpacePanning={false}
      
      // Auto rotate disabled (we have auto-center instead)
      autoRotate={false}
    />
  );
};
