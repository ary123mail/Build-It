import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Sphere, Box, Text, QuadraticBezierLine } from "@react-three/drei";
import * as THREE from "three";
import { useNeighbors, useOffenders, useActivities } from "@/hooks/use-cyber-data";

export function DataVisualizer({ step }: { step: number }) {
  const { data: neighbors } = useNeighbors();
  const { data: offenders } = useOffenders();
  const { data: activities } = useActivities();

  const userPos: [number, number, number] = [0, 0, 0];
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current && step === 7) { // Free roam
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.05;
    } else if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, 0, 0.05);
    }
  });

  return (
    <group ref={groupRef}>
      {/* User Home Base */}
      <Box position={[0, 0.5, 0]} args={[1, 1, 1]}>
        <meshStandardMaterial color="#222222" emissive="#ffffff" emissiveIntensity={0.2} wireframe />
      </Box>
      <Text position={[0, 1.5, 0]} fontSize={0.3} color="#ffffff" anchorX="center" anchorY="middle">
        YOU
      </Text>

      {/* Safety View (Step 2) */}
      {(step === 2 || step === 7) && offenders?.map((o, i) => (
        <group key={`offender-${i}`} position={o.position}>
          <Box args={[1, 1.5, 1]} position={[0, 0.75, 0]}>
            <meshStandardMaterial color="#222222" emissive="#ffffff" emissiveIntensity={step === 2 ? Math.sin(Date.now()*0.005)*0.2 + 0.1 : 0.1} wireframe />
          </Box>
          <Text position={[0, 2, 0]} fontSize={0.25} color="#ffffff" anchorX="center">
            {o.name}
          </Text>
        </group>
      ))}

      {/* Neighbors View (Step 4, 7) */}
      {(step === 4 || step === 5 || step === 7) && neighbors?.map((n, i) => (
        <group key={`neighbor-${i}`} position={n.position}>
          <Box args={[1, 1.2, 1]} position={[0, 0.6, 0]}>
            <meshStandardMaterial color="#222222" emissive="#aaaaaa" emissiveIntensity={0.2} wireframe />
          </Box>
          <Text position={[0, 1.8, 0]} fontSize={0.25} color="#aaaaaa" anchorX="center">
            {n.name}
          </Text>
          {/* Connection Lines */}
          <QuadraticBezierLine
            start={userPos}
            end={n.position}
            mid={[(userPos[0] + n.position[0])/2, 3, (userPos[2] + n.position[2])/2]}
            color="#ffffff"
            lineWidth={1}
            dashed
            dashScale={10}
            dashSize={2}
            dashOffset={Date.now() * 0.001} // Animates the dash
          />
        </group>
      ))}

      {/* Activities View (Step 5, 7) */}
      {(step === 5 || step === 7) && activities?.map((a, i) => (
        <group key={`activity-${i}`} position={a.position}>
          <Sphere args={[0.5, 16, 16]} position={[0, 1, 0]}>
            <meshStandardMaterial color="#aaaaaa" emissive="#aaaaaa" emissiveIntensity={0.4} wireframe />
          </Sphere>
          <Text position={[0, 2, 0]} fontSize={0.25} color="#aaaaaa" anchorX="center">
            {a.name}
          </Text>
        </group>
      ))}
    </group>
  );
}
