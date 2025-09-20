// Updated CubeRenderer.tsx - Fixed 3D rendering with proper key props

import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import { Vector3D, StickerData, COLOR_MATERIALS, Side } from '../models/Types';

interface CubieRendererProps {
  position: Vector3D;
  rotation: Vector3D;
  stickers: StickerData[];
  cubieKey: string; // Add unique key prop
}

interface CubeRendererProps {
  cubies: Array<{
    position: Vector3D;
    rotation: Vector3D;
    stickers: StickerData[];
    type: 'corner' | 'edge' | 'center';
    name: string;
  }>;
  cameraPosition: Vector3D;
}

// Renders a single sticker mesh on a cubie
const StickerMesh: React.FC<{ sticker: StickerData; stickerKey: string }> = ({
  sticker,
  stickerKey
}) => {
  // Each sticker is rendered as a slightly extruded box on the correct face and position
  return (
    <mesh
      key={stickerKey}
      position={[sticker.position.x, sticker.position.y, sticker.position.z]}
      castShadow
      receiveShadow
    >
      <boxGeometry args={[sticker.scale.x, sticker.scale.y, sticker.scale.z]} />
      <meshStandardMaterial
        color={COLOR_MATERIALS[sticker.side]}
        metalness={0.1}
        roughness={0.6}
      />
    </mesh>
  );
};

// Renders a single cubie mesh, including all stickers for that cubie
const CubieMesh: React.FC<CubieRendererProps> = ({ position, rotation, stickers, cubieKey }) => {
  return (
    <group 
      key={cubieKey} // Unique key for each cubie group
      position={[position.x, position.y, position.z]}
      rotation={[rotation.x, rotation.y, rotation.z]}
    >
      {/* Main cubie body */}
      <mesh key={`${cubieKey}-body`}>
        <boxGeometry args={[0.95, 0.95, 0.95]} />
        <meshStandardMaterial color={COLOR_MATERIALS[Side.NULL]} metalness={0.35} roughness={0.7} />
      </mesh>
      
      {/* Stickers with unique keys */}
      {stickers.map((sticker, index) => (
        <StickerMesh 
          key={`${cubieKey}-sticker-${index}-${sticker.side}`} 
          sticker={sticker} 
          stickerKey={`${cubieKey}-sticker-${index}`}
        />
      ))}
    </group>
  );
};

export const CubeRenderer: React.FC<CubeRendererProps> = ({ 
  cubies, 
  cameraPosition 
}) => {
  return (
    <Canvas
      shadows
      camera={{
        position: [cameraPosition.x, cameraPosition.y, cameraPosition.z],
        near: 0.1,
        far: 1000,
        fov: 40
      }}
      style={{ width: '50vw', height: '50vh', display: 'block', background: '' }}
    >
      {/* Lights */}
      <ambientLight intensity={0.65} />
      <directionalLight
        position={[10, 10, 10]}
        intensity={1.2}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
      {/* All cubies */}
      {cubies.map((cubie, index) => (
        <CubieMesh
          key={cubie.name + '-' + index}
          cubieKey={cubie.name + '-' + index}
          position={cubie.position}
          rotation={cubie.rotation}
          stickers={cubie.stickers}
        />
      ))}
      {/* Camera controls */}
      <PerspectiveCamera makeDefault position={[cameraPosition.x, cameraPosition.y, cameraPosition.z]} />
      <OrbitControls
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        zoomSpeed={0.8}
        maxDistance={100}
        minDistance={3}
        dampingFactor={0.17}
        rotateSpeed={0.55}
        autoRotate={false}
      />
    </Canvas>
  );
};