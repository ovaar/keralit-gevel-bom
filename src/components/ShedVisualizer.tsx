import React, { useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows, GizmoHelper, GizmoViewcube } from '@react-three/drei';
import * as THREE from 'three';
import { Dimensions, Opening, SelectedSides } from '../types';

interface ShedVisualizerProps {
  dimensions: Dimensions;
  openings: Opening[];
  selectedSides: SelectedSides;
}

const Wall = ({
  width,
  baseHeight,
  roofType,
  roofHeight,
  wallId,
  openings,
  selected,
  position,
  rotation,
}: {
  width: number;
  baseHeight: number;
  roofType: 'flat' | 'gable' | 'half-gable';
  roofHeight: number;
  wallId: 'front' | 'back' | 'left' | 'right';
  openings: Opening[];
  selected: boolean;
  position: [number, number, number];
  rotation: [number, number, number];
}) => {
  const shape = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.lineTo(width, 0);

    if (roofType === 'flat') {
      s.lineTo(width, baseHeight);
      s.lineTo(0, baseHeight);
    } else if (roofType === 'gable') {
      if (wallId === 'front' || wallId === 'back') {
        s.lineTo(width, baseHeight);
        s.lineTo(width / 2, baseHeight + roofHeight);
        s.lineTo(0, baseHeight);
      } else {
        s.lineTo(width, baseHeight);
        s.lineTo(0, baseHeight);
      }
    } else if (roofType === 'half-gable') {
      if (wallId === 'front') {
        s.lineTo(width, baseHeight + roofHeight);
        s.lineTo(0, baseHeight);
      } else if (wallId === 'back') {
        s.lineTo(width, baseHeight);
        s.lineTo(0, baseHeight + roofHeight);
      } else if (wallId === 'left') {
        s.lineTo(width, baseHeight);
        s.lineTo(0, baseHeight);
      } else if (wallId === 'right') {
        s.lineTo(width, baseHeight + roofHeight);
        s.lineTo(0, baseHeight + roofHeight);
      }
    }
    s.lineTo(0, 0);

    openings.forEach((op) => {
      const hole = new THREE.Path();
      const hx = op.x;
      const hy = op.y;
      hole.moveTo(hx, hy);
      hole.lineTo(hx + op.width, hy);
      hole.lineTo(hx + op.width, hy + op.height);
      hole.lineTo(hx, hy + op.height);
      hole.lineTo(hx, hy);
      s.holes.push(hole);
    });

    return s;
  }, [width, baseHeight, roofType, roofHeight, wallId, openings]);

  const extrudeSettings = { depth: 0.1, bevelEnabled: false };

  return (
    <mesh position={position} rotation={rotation}>
      <extrudeGeometry args={[shape, extrudeSettings]} />
      <meshStandardMaterial color={selected ? '#8B5A2B' : '#cccccc'} />
    </mesh>
  );
};

export const ShedVisualizer: React.FC<ShedVisualizerProps> = ({ dimensions, openings, selectedSides }) => {
  const { width, depth, heightFront, heightBack, heightLeft, heightRight, roofType, roofHeight } = dimensions;

  const frontOpenings = openings.filter((o) => o.wall === 'front');
  const backOpenings = openings.filter((o) => o.wall === 'back');
  const leftOpenings = openings.filter((o) => o.wall === 'left');
  const rightOpenings = openings.filter((o) => o.wall === 'right');

  const maxHeight = Math.max(heightFront, heightBack, heightLeft, heightRight);

  return (
    <div className="w-full h-full bg-gray-50 rounded-xl overflow-hidden border border-gray-200">
      <Canvas camera={{ position: [width * 1.5, maxHeight * 1.5, depth * 1.5], fov: 50 }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
        <Environment preset="city" />
        
        <group position={[0, -maxHeight / 2, 0]}>
          {/* Front Wall */}
          <Wall
            width={width}
            baseHeight={heightFront}
            roofType={roofType}
            roofHeight={roofHeight}
            wallId="front"
            openings={frontOpenings}
            selected={selectedSides.front}
            position={[0, 0, 0]}
            rotation={[0, 0, 0]}
          />
          {/* Back Wall */}
          <Wall
            width={width}
            baseHeight={heightBack}
            roofType={roofType}
            roofHeight={roofHeight}
            wallId="back"
            openings={backOpenings}
            selected={selectedSides.back}
            position={[width, 0, -depth]}
            rotation={[0, Math.PI, 0]}
          />
          {/* Left Wall */}
          <Wall
            width={depth}
            baseHeight={heightLeft}
            roofType={roofType}
            roofHeight={roofHeight}
            wallId="left"
            openings={leftOpenings}
            selected={selectedSides.left}
            position={[0, 0, -depth]}
            rotation={[0, -Math.PI / 2, 0]}
          />
          {/* Right Wall */}
          <Wall
            width={depth}
            baseHeight={heightRight}
            roofType={roofType}
            roofHeight={roofHeight}
            wallId="right"
            openings={rightOpenings}
            selected={selectedSides.right}
            position={[width, 0, 0]}
            rotation={[0, Math.PI / 2, 0]}
          />

          {/* Roof */}
          {roofType === 'flat' && (
            <mesh position={[width / 2, maxHeight + 0.05, -depth / 2]}>
              <boxGeometry args={[width + 0.2, 0.1, depth + 0.2]} />
              <meshStandardMaterial color="#333333" />
            </mesh>
          )}
          
          {roofType === 'gable' && (
            <>
              {/* Left Roof Panel */}
              <mesh
                position={[width / 4, maxHeight + roofHeight / 2, -depth / 2]}
                rotation={[0, 0, Math.atan2(roofHeight, width / 2)]}
              >
                <boxGeometry
                  args={[Math.sqrt(Math.pow(width / 2, 2) + Math.pow(roofHeight, 2)) + 0.2, 0.1, depth + 0.4]}
                />
                <meshStandardMaterial color="#333333" />
              </mesh>
              {/* Right Roof Panel */}
              <mesh
                position={[3 * width / 4, maxHeight + roofHeight / 2, -depth / 2]}
                rotation={[0, 0, -Math.atan2(roofHeight, width / 2)]}
              >
                <boxGeometry
                  args={[Math.sqrt(Math.pow(width / 2, 2) + Math.pow(roofHeight, 2)) + 0.2, 0.1, depth + 0.4]}
                />
                <meshStandardMaterial color="#333333" />
              </mesh>
            </>
          )}

          {roofType === 'half-gable' && (
            <mesh
              position={[width / 2, maxHeight + roofHeight / 2, -depth / 2]}
              rotation={[0, 0, Math.atan2(roofHeight, width)]}
            >
              <boxGeometry
                args={[Math.sqrt(Math.pow(width, 2) + Math.pow(roofHeight, 2)) + 0.2, 0.1, depth + 0.4]}
              />
              <meshStandardMaterial color="#333333" />
            </mesh>
          )}

          {/* Ground */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[width / 2, -0.01, -depth / 2]}>
            <planeGeometry args={[width * 3, depth * 3]} />
            <meshStandardMaterial color="#e5e7eb" />
          </mesh>

          {/* Axes Helper at the origin of the shed */}
          <axesHelper args={[Math.max(width, depth) * 0.8]} position={[0, 0, 0]} />
        </group>

        <OrbitControls makeDefault target={[width / 2, -maxHeight / 2, -depth / 2]} />
        <ContactShadows position={[width / 2, -maxHeight / 2, -depth / 2]} opacity={0.4} scale={20} blur={2} far={10} />
        
        {/* Interactive Gizmo in the corner */}
        <GizmoHelper alignment="bottom-right" margin={[80, 80]}>
          <GizmoViewcube faces={['Right', 'Left', 'Top', 'Bottom', 'Front', 'Back']} />
        </GizmoHelper>
      </Canvas>
    </div>
  );
};
