import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, Float, MeshReflectorMaterial } from "@react-three/drei";
import * as THREE from "three";

function ServerUnit({ position, delay, color }: { position: [number, number, number]; delay: number; color: string }) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 1.5 + delay) * 0.05;
    }
  });

  return (
    <mesh ref={meshRef} position={position} castShadow receiveShadow>
      <boxGeometry args={[1.8, 0.35, 1.2]} />
      <meshStandardMaterial color={color} metalness={0.7} roughness={0.2} />
    </mesh>
  );
}

function StatusLights({ position, count }: { position: [number, number, number]; count: number }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.children.forEach((child, i) => {
        const mat = (child as THREE.Mesh).material as THREE.MeshStandardMaterial;
        const pulse = Math.sin(state.clock.elapsedTime * 3 + i * 1.2) * 0.5 + 0.5;
        mat.emissiveIntensity = 1 + pulse * 3;
      });
    }
  });

  return (
    <group ref={groupRef} position={position}>
      {Array.from({ length: count }).map((_, i) => (
        <mesh key={i} position={[i * 0.12, 0, 0]}>
          <sphereGeometry args={[0.025, 8, 8]} />
          <meshStandardMaterial color="#8CF2C3" emissive="#8CF2C3" emissiveIntensity={2} />
        </mesh>
      ))}
    </group>
  );
}

function DataStream() {
  const particlesRef = useRef<THREE.Points>(null);
  const count = 60;

  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 4;
      pos[i * 3 + 1] = Math.random() * 4 - 2;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 3;
    }
    return pos;
  }, []);

  useFrame((state) => {
    if (particlesRef.current) {
      const pos = particlesRef.current.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < count; i++) {
        pos[i * 3 + 1] += 0.015;
        if (pos[i * 3 + 1] > 2.5) {
          pos[i * 3 + 1] = -2.5;
        }
      }
      particlesRef.current.geometry.attributes.position.needsUpdate = true;
      particlesRef.current.rotation.y = state.clock.elapsedTime * 0.05;
    }
  });

  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.04} color="#8CF2C3" transparent opacity={0.6} sizeAttenuation />
    </points>
  );
}

function ServerRack() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.15) * 0.12 + 0.3;
    }
  });

  const units = [
    { pos: [0, -1.2, 0] as [number, number, number], color: "#1a1a1a", delay: 0 },
    { pos: [0, -0.75, 0] as [number, number, number], color: "#222", delay: 0.5 },
    { pos: [0, -0.3, 0] as [number, number, number], color: "#2a2a2a", delay: 1 },
    { pos: [0, 0.15, 0] as [number, number, number], color: "#1a1a1a", delay: 1.5 },
    { pos: [0, 0.6, 0] as [number, number, number], color: "#222", delay: 2 },
    { pos: [0, 1.05, 0] as [number, number, number], color: "#2a2a2a", delay: 2.5 },
  ];

  return (
    <group ref={groupRef} position={[0, 0, 0]} scale={1.1}>
      <mesh position={[0, -0.1, 0]} receiveShadow>
        <boxGeometry args={[2.1, 2.8, 1.4]} />
        <meshStandardMaterial color="#111" metalness={0.8} roughness={0.15} transparent opacity={0.4} />
      </mesh>

      {units.map((unit, i) => (
        <ServerUnit key={i} position={unit.pos} delay={unit.delay} color={unit.color} />
      ))}

      {units.map((unit, i) => (
        <StatusLights key={`lights-${i}`} position={[-0.7, unit.pos[1], 0.61]} count={3} />
      ))}

      <lineSegments position={[0, -0.1, 0]}>
        <edgesGeometry args={[new THREE.BoxGeometry(2.15, 2.85, 1.45)]} />
        <lineBasicMaterial color="#8CF2C3" transparent opacity={0.15} />
      </lineSegments>

      <DataStream />

      <mesh position={[0, -1.7, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[5, 5]} />
        <meshStandardMaterial color="#0a0a0a" metalness={0.9} roughness={0.4} transparent opacity={0.5} />
      </mesh>
    </group>
  );
}

export default function InfraScene() {
  return (
    <div className="w-full h-full">
      <Canvas
        shadows
        camera={{ position: [3.5, 2, 4], fov: 32, near: 0.1, far: 50 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        style={{ background: "transparent" }}
        dpr={[1, 2]}
      >
        <ambientLight intensity={0.3} />
        <directionalLight position={[3, 5, 3]} intensity={1.2} castShadow shadow-mapSize={1024} />
        <directionalLight position={[-2, 3, -1]} intensity={0.4} color="#8CF2C3" />
        <spotLight position={[0, 5, 0]} intensity={0.6} angle={0.4} penumbra={0.8} color="#8CF2C3" />

        <Environment resolution={128}>
          <Lightformer form="rect" intensity={2} position={[0, 5, -3]} scale={[5, 2, 1]} color="#ffffff" />
          <Lightformer form="ring" intensity={1.5} position={[3, 3, 2]} scale={2} color="#8CF2C3" />
          <Lightformer form="rect" intensity={0.8} position={[-3, 2, 1]} scale={[2, 4, 1]} color="#8CF2C3" />
        </Environment>

        <Float speed={0.8} rotationIntensity={0} floatIntensity={0.1}>
          <ServerRack />
        </Float>
      </Canvas>
    </div>
  );
}
