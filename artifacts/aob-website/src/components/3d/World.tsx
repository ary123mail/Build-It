import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import { OrbitControls, Stars } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import gsap from "gsap";
import { CyberCityEnv } from "./CyberCityEnv";
import { EarthGlobe } from "./EarthGlobe";
import { DataVisualizer } from "./DataVisualizer";

// Camera controller component
function CameraController({ step }: { step: number }) {
  const { camera } = useThree();

  useEffect(() => {
    let targetPos = { x: 0, y: 5, z: 15 };
    let targetLook = { x: 0, y: 0, z: 0 };

    switch (step) {
      case 0: // Splash (zooming into Earth)
        camera.position.set(0, 0, 25);
        targetPos = { x: 0, y: 0, z: 8 };
        break;
      case 1: // Zip Input
        targetPos = { x: 0, y: 15, z: 20 };
        targetLook = { x: 0, y: 0, z: -10 };
        break;
      case 2: // Safety (Map view red boxes)
        targetPos = { x: 0, y: 8, z: 10 };
        break;
      case 3: // Profile (Zoom to house)
        targetPos = { x: 0, y: 3, z: 5 };
        targetLook = { x: 0, y: 0.5, z: 0 };
        break;
      case 4: // Matches (Connections)
        targetPos = { x: -8, y: 6, z: 8 };
        break;
      case 5: // Activities
        targetPos = { x: 8, y: 8, z: -8 };
        break;
      case 6: // Message
        targetPos = { x: 0, y: 2, z: 8 };
        break;
      case 7: // Map Free Explore
        targetPos = { x: 0, y: 12, z: 15 };
        break;
      case 8: // Finale
        targetPos = { x: 0, y: 2, z: 5 };
        break;
    }

    gsap.to(camera.position, {
      x: targetPos.x,
      y: targetPos.y,
      z: targetPos.z,
      duration: step === 0 ? 10 : 2,
      ease: step === 0 ? "power1.inOut" : "power3.inOut",
      onUpdate: () => {
        camera.lookAt(targetLook.x, targetLook.y, targetLook.z);
      }
    });
  }, [step, camera]);

  return step === 7 ? <OrbitControls maxPolarAngle={Math.PI / 2.2} /> : null;
}

export function World({ step }: { step: number }) {
  return (
    <>
      <color attach="background" args={["#000000"]} />
      <fog attach="fog" args={["#000000", 10, 40]} />
      
      <ambientLight intensity={0.3} color="#ffffff" />
      <directionalLight position={[10, 10, 5]} intensity={1} color="#ffffff" />
      <directionalLight position={[-10, 5, -5]} intensity={0.5} color="#aaaaaa" />

      <CameraController step={step} />

      {/* Cosmic Background */}
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} opacity={0.3} />

      {/* Main Elements based on Step */}
      {step === 0 && <EarthGlobe />}
      {step > 0 && <CyberCityEnv step={step} />}
      {step >= 2 && <DataVisualizer step={step} />}

      {/* Subtle Post-processing */}
      <EffectComposer>
        <Bloom luminanceThreshold={0.5} luminanceSmoothing={0.9} height={300} intensity={0.5} />
      </EffectComposer>
    </>
  );
}
