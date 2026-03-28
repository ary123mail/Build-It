import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { Instance, Instances, Grid } from "@react-three/drei";
import * as THREE from "three";

export function CyberCityEnv({ step }: { step: number }) {
  const gridRef = useRef<THREE.Group>(null);
  
  // Create stable random data for buildings
  const buildings = useMemo(() => {
    const items = [];
    for (let i = 0; i < 100; i++) {
      const x = (Math.random() - 0.5) * 40;
      const z = (Math.random() - 0.5) * 40;
      // Leave center somewhat empty
      if (Math.abs(x) < 5 && Math.abs(z) < 5) continue;
      
      const height = Math.random() * 8 + 2;
      items.push({
        position: [x, height / 2, z] as [number, number, number],
        scale: [Math.random() * 1.5 + 0.5, height, Math.random() * 1.5 + 0.5] as [number, number, number],
      });
    }
    return items;
  }, []);

  useFrame((state) => {
    if (gridRef.current) {
      gridRef.current.position.z = (state.clock.elapsedTime * 0.5) % 1;
    }
  });

  return (
    <group>
      {/* Ground Grid */}
      <group ref={gridRef}>
        <Grid
          position={[0, -0.01, 0]}
          args={[100, 100]}
          cellSize={1}
          cellThickness={1}
          cellColor="#ffffff"
          sectionSize={5}
          sectionThickness={1.5}
          sectionColor="#ffffff"
          fadeDistance={30}
          fadeStrength={1}
          opacity={0.04}
          transparent
        />
      </group>

      {/* Buildings Solid Fill */}
      <Instances limit={100} castShadow receiveShadow>
        <boxGeometry />
        <meshStandardMaterial 
          color="#0d0d0d" 
          transparent
          opacity={0.7}
        />
        {buildings.map((props, i) => (
          <Instance key={`solid-${i}`} {...props} />
        ))}
      </Instances>

      {/* Buildings Wireframe Overlay */}
      <Instances limit={100}>
        <boxGeometry />
        <meshBasicMaterial 
          color="white"
          wireframe={true}
          transparent
          opacity={0.12}
        />
        {buildings.map((props, i) => (
          <Instance key={`wire-${i}`} {...props} />
        ))}
      </Instances>
    </group>
  );
}
