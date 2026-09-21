'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Sphere, MeshDistortMaterial, Sparkles, Float, Environment } from '@react-three/drei';
import { EffectComposer, Bloom, ChromaticAberration, Vignette } from '@react-three/postprocessing';
import { useRef, useMemo } from 'react';
import * as THREE from 'three';

function AvatarCore({ isThinking }: { isThinking: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null!);
  
  useFrame((state, delta) => {
    if (meshRef.current) {
      // Fast rotation when thinking, slow when idle
      meshRef.current.rotation.y += delta * (isThinking ? 2.0 : 0.2);
      meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.3) * 0.1;
    }
  });

  const color = isThinking ? '#a855f7' : '#3b82f6';
  const emissive = isThinking ? '#a855f7' : '#3b82f6';
  const distort = isThinking ? 0.5 : 0.2;

  return (
    <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5}>
      <Sphere ref={meshRef} args={[1.8, 64, 64]}>
        <MeshDistortMaterial
          color={color}
          emissive={emissive}
          emissiveIntensity={isThinking ? 2.5 : 0.8}
          distort={distort}
          speed={isThinking ? 4 : 1.5}
          roughness={0.1}
          metalness={0.9}
        />
      </Sphere>
    </Float>
  );
}

function ParticleField() {
  const pointsRef = useRef<THREE.Points>(null!);
  
  const positions = useMemo(() => {
    const count = 2000;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count * 3; i += 3) {
      const r = 4 + Math.random() * 8;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos((Math.random() * 2) - 1);
      arr[i] = r * Math.sin(phi) * Math.cos(theta);
      arr[i + 1] = r * Math.sin(phi) * Math.sin(theta);
      arr[i + 2] = r * Math.cos(phi);
    }
    return arr;
  }, []);

  useFrame((state, delta) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * 0.05;
      pointsRef.current.rotation.x += delta * 0.02;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.015} color="#60a5fa" transparent opacity={0.6} sizeAttenuation />
    </points>
  );
}

export function Scene3D({ isThinking }: { isThinking: boolean }) {
  return (
    <Canvas
      camera={{ position: [0, 0, 7], fov: 45 }}
      gl={{ antialias: false, powerPreference: 'high-performance' }}
      dpr={[1, 2]} // Cap pixel ratio for performance [citation:1][citation:9]
    >
      <color attach="background" args={['#050508']} />
      
      <ambientLight intensity={0.2} />
      <directionalLight position={[5, 5, 5]} intensity={0.5} color="#ffffff" />
      <pointLight position={[-5, -5, -5]} intensity={2} color="#a855f7" />
      <pointLight position={[5, -5, 5]} intensity={1.5} color="#3b82f6" />

      <AvatarCore isThinking={isThinking} />
      <ParticleField />
      
      {/* Subtle ambient sparkles */}
      <Sparkles count={100} scale={15} size={2} speed={0.4} opacity={0.4} color="#a855f7" />

      <OrbitControls 
        enablePan={false} 
        minDistance={4} 
        maxDistance={12} 
        enableDamping 
        dampingFactor={0.05} 
      />

      {/* Cinematic Post-Processing Pipeline [citation:4][citation:14] */}
      <EffectComposer multisampling={0}>
        <Bloom 
          luminanceThreshold={0.2} 
          luminanceSmoothing={0.9} 
          intensity={isThinking ? 1.5 : 0.8} 
          mipmapBlur 
        />
        <ChromaticAberration offset={[0.0005, 0.0005]} radialModulation={false} modulationOffset={0} />
        <Vignette eskil={false} offset={0.1} darkness={1.1} />
      </EffectComposer>
    </Canvas>
  );
}