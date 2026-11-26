'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, MeshDistortMaterial, OrbitControls, Sparkles, Sphere } from '@react-three/drei';
import { Bloom, ChromaticAberration, EffectComposer, Vignette } from '@react-three/postprocessing';
import { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';

type SceneMood = 'idle' | 'thinking' | 'responding';

function seededRandom(seed: number) {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
}

function AvatarCore({ mood, hovered }: { mood: SceneMood; hovered: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null!);
  const targetScale = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    const rotationSpeed = mood === 'thinking' ? 0.9 : mood === 'responding' ? 0.55 : 0.16;
    meshRef.current.rotation.y += delta * rotationSpeed;
    meshRef.current.rotation.x = THREE.MathUtils.lerp(
      meshRef.current.rotation.x,
      state.pointer.y * 0.18,
      0.04,
    );
    meshRef.current.rotation.z = THREE.MathUtils.lerp(
      meshRef.current.rotation.z,
      -state.pointer.x * 0.12,
      0.04,
    );
    const scale = hovered ? 1.06 : 1;
    meshRef.current.scale.lerp(targetScale.setScalar(scale), 0.08);
  });

  const color = mood === 'thinking' ? '#c9bedc' : mood === 'responding' ? '#c6ccc4' : '#bcb9c1';

  return (
    <Float
      speed={mood === 'thinking' ? 3 : mood === 'responding' ? 2.3 : 1.35}
      rotationIntensity={hovered ? 0.32 : 0.18}
      floatIntensity={hovered ? 0.8 : 0.48}
    >
      <Sphere
        ref={meshRef}
        args={[1.48, 80, 80]}
        onPointerOver={(event) => {
          event.stopPropagation();
        }}
      >
        <MeshDistortMaterial
          color={color}
          emissive={color}
          emissiveIntensity={mood === 'thinking' ? 0.72 : mood === 'responding' ? 0.48 : 0.18}
          distort={mood === 'thinking' ? 0.34 : mood === 'responding' ? 0.27 : hovered ? 0.24 : 0.16}
          speed={mood === 'thinking' ? 3.1 : mood === 'responding' ? 2.3 : 1.2}
          roughness={0.18}
          metalness={0.68}
        />
      </Sphere>
    </Float>
  );
}

function OrbitingRings({ mood }: { mood: SceneMood }) {
  const firstRing = useRef<THREE.Mesh>(null!);
  const secondRing = useRef<THREE.Mesh>(null!);

  useFrame((state, delta) => {
    const speed = mood === 'thinking' ? 0.3 : mood === 'responding' ? 0.2 : 0.09;
    if (firstRing.current) {
      firstRing.current.rotation.z += delta * speed;
      firstRing.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.18) * 0.1;
    }
    if (secondRing.current) {
      secondRing.current.rotation.z -= delta * speed * 0.7;
      secondRing.current.rotation.y = Math.cos(state.clock.elapsedTime * 0.2) * 0.12;
    }
  });

  return (
    <>
      <mesh ref={firstRing} rotation={[0.86, 0.1, -0.35]}>
        <torusGeometry args={[1.95, 0.008, 8, 160]} />
        <meshBasicMaterial color={mood === 'thinking' ? '#c9bedc' : '#aaa7ae'} transparent opacity={0.3} />
      </mesh>
      <mesh ref={secondRing} rotation={[1.15, 0.6, 0.4]}>
        <torusGeometry args={[2.2, 0.006, 8, 160]} />
        <meshBasicMaterial color={mood === 'responding' ? '#c6ccc4' : '#89878e'} transparent opacity={0.17} />
      </mesh>
    </>
  );
}

function ParticleField({ mood }: { mood: SceneMood }) {
  const pointsRef = useRef<THREE.Points>(null!);
  const positions = useMemo(() => {
    const count = 620;
    const array = new Float32Array(count * 3);

    for (let index = 0; index < count * 3; index += 3) {
      const pointIndex = index / 3;
      const radius = 3.1 + seededRandom(pointIndex * 3 + 1) * 6.5;
      const theta = seededRandom(pointIndex * 3 + 2) * Math.PI * 2;
      const phi = Math.acos(seededRandom(pointIndex * 3 + 3) * 2 - 1);
      array[index] = radius * Math.sin(phi) * Math.cos(theta);
      array[index + 1] = radius * Math.sin(phi) * Math.sin(theta);
      array[index + 2] = radius * Math.cos(phi);
    }

    return array;
  }, []);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;

    const speed = mood === 'thinking' ? 0.075 : mood === 'responding' ? 0.055 : 0.025;
    pointsRef.current.rotation.y += delta * speed;
    pointsRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.1) * 0.08;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.011}
        color={mood === 'responding' ? '#c6ccc4' : '#bcb9c1'}
        transparent
        opacity={0.28}
        sizeAttenuation
      />
    </points>
  );
}

function SceneContents({ mood }: { mood: SceneMood }) {
  const [hovered, setHovered] = useState(false);
  const { viewport } = useThree();
  const isCompact = viewport.width < 5.4;

  return (
    <>
      <ambientLight intensity={0.3} />
      <directionalLight position={[5, 6, 5]} intensity={0.48} color="#efede8" />
      <pointLight position={[-4, -3, -4]} intensity={0.9} color={mood === 'thinking' ? '#a99bb8' : '#81808a'} />
      <pointLight position={[4, -3, 5]} intensity={0.8} color={mood === 'responding' ? '#a0a99f' : '#9995a1'} />
      <group position={[Math.min(1.65, viewport.width * 0.28), isCompact ? -1.08 : -0.38, 0]}>
        <AvatarCore mood={mood} hovered={hovered} />
        <OrbitingRings mood={mood} />
        <mesh
          onPointerOver={(event) => {
            event.stopPropagation();
            setHovered(true);
          }}
          onPointerOut={() => setHovered(false)}
        >
          <sphereGeometry args={[1.68, 32, 32]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      </group>
      <ParticleField mood={mood} />
      <Sparkles
        count={36}
        scale={12}
        size={1.1}
        speed={mood === 'thinking' ? 0.55 : 0.25}
        opacity={0.2}
        color={mood === 'responding' ? '#c6ccc4' : '#aaa7ae'}
      />
      <OrbitControls
        enablePan={false}
        minDistance={4.5}
        maxDistance={9}
        enableDamping
        dampingFactor={0.06}
        rotateSpeed={0.55}
      />
      <EffectComposer multisampling={0}>
        <Bloom luminanceThreshold={0.35} luminanceSmoothing={0.9} intensity={mood === 'thinking' ? 0.65 : 0.32} mipmapBlur />
        <ChromaticAberration offset={[0.00035, 0.00035]} radialModulation={false} modulationOffset={0} />
        <Vignette eskil={false} offset={0.12} darkness={0.85} />
      </EffectComposer>
    </>
  );
}

export function Scene3D({ mood }: { mood: SceneMood }) {
  return (
    <Canvas
      camera={{ position: [0, 0, 7], fov: 43 }}
      gl={{ antialias: false, powerPreference: 'high-performance' }}
      dpr={[1, 1.5]}
    >
      <color attach="background" args={['#10100f']} />
      <SceneContents mood={mood} />
    </Canvas>
  );
}
