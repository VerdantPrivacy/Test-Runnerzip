import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";

function OrbitingNode({ radius, speed, offset, size, color }: { radius: number; speed: number; offset: number; size: number; color: string }) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      const t = state.clock.elapsedTime * speed + offset;
      meshRef.current.position.x = Math.cos(t) * radius;
      meshRef.current.position.z = Math.sin(t) * radius;
      meshRef.current.position.y = Math.sin(t * 0.7) * 0.3;
    }
  });

  return (
    <mesh ref={meshRef} castShadow>
      <boxGeometry args={[size, size, size]} />
      <meshBasicMaterial color={color} wireframe />
    </mesh>
  );
}

function ConnectionLines() {
  const linesRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (linesRef.current) {
      linesRef.current.rotation.y = state.clock.elapsedTime * 0.1;
    }
  });

  const lines = useMemo(() => {
    const result: Array<{ start: THREE.Vector3; end: THREE.Vector3 }> = [];
    const count = 8;
    for (let i = 0; i < count; i++) {
      const angle1 = (i / count) * Math.PI * 2;
      const angle2 = ((i + 1) / count) * Math.PI * 2;
      const r = 1.5;
      result.push({
        start: new THREE.Vector3(Math.cos(angle1) * r, Math.sin(angle1 * 2) * 0.3, Math.sin(angle1) * r),
        end: new THREE.Vector3(Math.cos(angle2) * r, Math.sin(angle2 * 2) * 0.3, Math.sin(angle2) * r),
      });
    }
    return result;
  }, []);

  return (
    <group ref={linesRef}>
      {lines.map((line, i) => {
        const geometry = new THREE.BufferGeometry().setFromPoints([line.start, line.end]);
        return (
          <line key={i}>
            <primitive object={geometry} attach="geometry" />
            <lineBasicMaterial color="#555" transparent opacity={0.3} />
          </line>
        );
      })}
    </group>
  );
}

function CentralCore() {
  const coreRef = useRef<THREE.Group>(null);
  const innerRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (coreRef.current) {
      coreRef.current.rotation.y = state.clock.elapsedTime * 0.2;
      coreRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.3) * 0.1;
    }
    if (innerRef.current) {
      innerRef.current.rotation.y = -state.clock.elapsedTime * 0.5;
      innerRef.current.rotation.z = state.clock.elapsedTime * 0.3;
    }
  });

  return (
    <group ref={coreRef}>
      <mesh>
        <boxGeometry args={[1.4, 2, 1.4]} />
        <meshBasicMaterial color="#444" wireframe />
      </mesh>

      <mesh ref={innerRef}>
        <boxGeometry args={[0.9, 1.3, 0.9]} />
        <meshBasicMaterial color="#555" wireframe />
      </mesh>

      {[-0.5, -0.2, 0.1, 0.4].map((y, i) => (
        <mesh key={i} position={[0, y, 0.71]}>
          <boxGeometry args={[0.7, 0.06, 0.01]} />
          <meshBasicMaterial color="#666" />
        </mesh>
      ))}

      <mesh position={[0.71, 0, 0]}>
        <boxGeometry args={[0.01, 1.6, 1]} />
        <meshBasicMaterial color="#333" wireframe />
      </mesh>
      <mesh position={[-0.71, 0, 0]}>
        <boxGeometry args={[0.01, 1.6, 1]} />
        <meshBasicMaterial color="#333" wireframe />
      </mesh>
    </group>
  );
}

function DAOStructure() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.08;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, 0]} scale={0.9}>
      <CentralCore />

      <OrbitingNode radius={2} speed={0.4} offset={0} size={0.4} color="#555" />
      <OrbitingNode radius={2} speed={0.4} offset={Math.PI * 0.66} size={0.35} color="#444" />
      <OrbitingNode radius={2} speed={0.4} offset={Math.PI * 1.33} size={0.3} color="#555" />

      <OrbitingNode radius={1.3} speed={-0.6} offset={0} size={0.2} color="#666" />
      <OrbitingNode radius={1.3} speed={-0.6} offset={Math.PI} size={0.2} color="#666" />

      <ConnectionLines />
    </group>
  );
}

export default function GovernanceScene() {
  return (
    <div className="w-full h-full">
      <Canvas
        camera={{ position: [3, 2.5, 3.5], fov: 32, near: 0.1, far: 50 }}
        gl={{ antialias: true, alpha: true }}
        style={{ background: "transparent" }}
        dpr={[1, 2]}
      >
        <ambientLight intensity={0.5} />
        <directionalLight position={[3, 5, 3]} intensity={0.7} />
        <directionalLight position={[-2, 3, -2]} intensity={0.3} />
        <Float speed={0.5} rotationIntensity={0} floatIntensity={0.15}>
          <DAOStructure />
        </Float>
      </Canvas>
    </div>
  );
}
