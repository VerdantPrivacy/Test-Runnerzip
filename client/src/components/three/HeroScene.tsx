import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, MeshTransmissionMaterial, Lightformer } from "@react-three/drei";
import * as THREE from "three";

function IsometricStack() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.1 + Math.PI / 6;
    }
  });

  const gridHelper = useMemo(() => {
    const size = 6;
    const divisions = 12;
    const grid = new THREE.GridHelper(size, divisions, new THREE.Color("#8CF2C3"), new THREE.Color("#1a1a1a"));
    grid.position.y = -2.5;
    return grid;
  }, []);

  return (
    <group ref={groupRef} rotation={[Math.PI / 8, Math.PI / 6, 0]} position={[0, -0.3, 0]} scale={0.85}>
      <primitive object={gridHelper} />

      <Float speed={1.5} rotationIntensity={0} floatIntensity={0.3}>
        <mesh position={[0, -2, 0]} castShadow receiveShadow>
          <boxGeometry args={[3, 0.6, 3]} />
          <meshStandardMaterial color="#0a0a0a" metalness={0.8} roughness={0.2} />
        </mesh>
      </Float>

      <Float speed={1.8} rotationIntensity={0} floatIntensity={0.4}>
        <mesh position={[0, -1.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.8, 0.6, 2.8]} />
          <meshStandardMaterial color="#1a1a1a" metalness={0.6} roughness={0.3} />
        </mesh>
      </Float>

      <Float speed={2} rotationIntensity={0} floatIntensity={0.5}>
        <mesh position={[0, -0.4, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.6, 0.6, 2.6]} />
          <meshStandardMaterial color="#e8e8e8" metalness={0.3} roughness={0.5} />
        </mesh>
      </Float>

      <Float speed={2.2} rotationIntensity={0} floatIntensity={0.6}>
        <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.4, 0.6, 2.4]} />
          <meshStandardMaterial color="#333333" metalness={0.5} roughness={0.3} />
        </mesh>
        <mesh position={[0.6, 0.6, 0.6]} castShadow>
          <boxGeometry args={[0.5, 0.5, 0.5]} />
          <meshStandardMaterial color="#8CF2C3" metalness={0.4} roughness={0.2} emissive="#8CF2C3" emissiveIntensity={0.3} />
        </mesh>
      </Float>

      <Float speed={2.5} rotationIntensity={0.1} floatIntensity={0.7}>
        <mesh position={[0, 1.4, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.8, 0.8, 1.8]} />
          <meshStandardMaterial color="#8CF2C3" metalness={0.5} roughness={0.15} emissive="#8CF2C3" emissiveIntensity={0.15} />
        </mesh>
      </Float>

      <Float speed={3} rotationIntensity={0.3} floatIntensity={1}>
        <mesh position={[0, 2.6, 0]} castShadow>
          <octahedronGeometry args={[0.5, 0]} />
          <meshStandardMaterial color="#8CF2C3" metalness={0.6} roughness={0.1} emissive="#8CF2C3" emissiveIntensity={0.4} wireframe />
        </mesh>
      </Float>

      <WireframeFrame position={[-0.2, 0.8, -0.2]} size={3.2} />

      <LineConnector from={[1.8, 2.5, 0]} to={[2.8, 2.5, 0]} />
      <LineConnector from={[1.5, 0.8, 1.5]} to={[2.5, 0.8, 2.5]} />
      <LineConnector from={[1.5, -0.8, 1.5]} to={[2.5, -0.8, 2.5]} />

      <TextLabel position={[3.2, 2.5, 0]} text="INPUT STREAM" />
      <TextLabel position={[3, 0.8, 2.5]} text="INTELLIGENCE" />
      <TextLabel position={[3, -0.2, 2.5]} text="AI LOGIC" />
      <TextLabel position={[3, -1.2, 2.5]} text="DATA LAYER" />
      <TextLabel position={[3, -2.2, 2.5]} text="INFRASTRUCTURE" />
    </group>
  );
}

function WireframeFrame({ position, size }: { position: [number, number, number]; size: number }) {
  return (
    <mesh position={position}>
      <boxGeometry args={[size, size * 1.2, size]} />
      <meshBasicMaterial color="#333" wireframe transparent opacity={0.3} />
    </mesh>
  );
}

function LineConnector({ from, to }: { from: [number, number, number]; to: [number, number, number] }) {
  const points = useMemo(() => {
    return [new THREE.Vector3(...from), new THREE.Vector3(...to)];
  }, [from, to]);

  const geometry = useMemo(() => {
    return new THREE.BufferGeometry().setFromPoints(points);
  }, [points]);

  return (
    <line>
      <primitive object={geometry} attach="geometry" />
      <lineBasicMaterial color="#555" transparent opacity={0.5} />
    </line>
  );
}

function TextLabel({ position, text }: { position: [number, number, number]; text: string }) {
  return null;
}

function SceneLighting() {
  return (
    <>
      <ambientLight intensity={0.3} />
      <directionalLight position={[5, 8, 5]} intensity={1.2} castShadow shadow-mapSize={1024} shadow-bias={-0.001} />
      <directionalLight position={[-3, 4, -3]} intensity={0.4} color="#8CF2C3" />
      <pointLight position={[0, 5, 0]} intensity={0.5} color="#8CF2C3" />

      <Environment resolution={256}>
        <Lightformer form="ring" intensity={2} position={[0, 5, -5]} scale={3} color="#8CF2C3" />
        <Lightformer form="rect" intensity={1} position={[5, 2, 0]} scale={[3, 5, 1]} color="#ffffff" />
        <Lightformer form="rect" intensity={0.8} position={[-5, 2, 0]} scale={[3, 5, 1]} color="#8CF2C3" />
      </Environment>
    </>
  );
}

export default function HeroScene() {
  return (
    <div className="w-full h-full absolute inset-0">
      <Canvas
        shadows
        camera={{ position: [0, 2, 8], fov: 40, near: 0.1, far: 100 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        style={{ background: "transparent" }}
        dpr={[1, 2]}
      >
        <SceneLighting />
        <IsometricStack />
      </Canvas>
    </div>
  );
}
