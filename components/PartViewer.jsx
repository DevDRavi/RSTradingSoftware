'use client';

import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';

function RotorAssembly({ accent }) {
  return (
    <group rotation={[0.4, 0.8, 0.15]}>
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[1.8, 1.8, 0.28, 64]} />
        <meshStandardMaterial color="#9ea19b" metalness={0.9} roughness={0.4} />
      </mesh>

      <mesh position={[0, 0, 0.2]}>
        <cylinderGeometry args={[1.35, 1.35, 0.18, 64]} />
        <meshStandardMaterial color={accent} metalness={0.75} roughness={0.3} />
      </mesh>

      <mesh position={[0, 0, 0.42]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.6, 0.12, 16, 80]} />
        <meshStandardMaterial color="#d9dad4" metalness={0.9} roughness={0.2} />
      </mesh>

      <mesh position={[0, 0, -0.38]}>
        <cylinderGeometry args={[0.46, 0.46, 0.24, 32]} />
        <meshStandardMaterial color="#343a3a" metalness={0.85} roughness={0.35} />
      </mesh>

      <mesh position={[1.4, 0.4, 0.25]} rotation={[0, 0, -0.82]}>
        <boxGeometry args={[1.2, 0.4, 0.7]} />
        <meshStandardMaterial color={accent} metalness={0.65} roughness={0.25} />
      </mesh>

      <mesh position={[-1.45, -0.2, 0.35]} rotation={[0, 0, 0.85]}>
        <boxGeometry args={[1.1, 0.38, 0.7]} />
        <meshStandardMaterial color="#f5f5f0" metalness={0.6} roughness={0.3} />
      </mesh>
    </group>
  );
}

export default function PartViewer({ accent = '#ff6b2c' }) {
  return (
    <div className="viewer-panel">
      <Canvas camera={{ position: [0, 0, 6.8], fov: 42 }}>
        <ambientLight intensity={1.4} />
        <directionalLight position={[4, 4, 6]} intensity={2.2} />
        <spotLight position={[-5, 4, 6]} intensity={1.5} angle={0.5} penumbra={1} />
        <RotorAssembly accent={accent} />
        <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={1.8} />
      </Canvas>
    </div>
  );
}
