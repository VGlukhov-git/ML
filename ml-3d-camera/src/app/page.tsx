"use client";
import React, { useState } from "react";
import { Canvas } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { OrbitControls, ContactShadows } from "@react-three/drei";
import { GridRoom, UIPanel } from "./components/space-layout/SpaceLayout";
import { CameraSimpleResolver } from "./components/camera-simple-resolver/CameraSimpleResolver";
import CameraSelector from "./components/camera-selector/CameraSelector";

function HandModel({ position = [1.5, 0.5, 1], scale = 1 }) {
  const { scene } = useGLTF("/hand.glb"); // <-- Place hand.glb in /public folder
  return (
    <primitive
      object={scene}
      position={position}
      scale={scale}
      rotation={[0, -Math.PI / 2, -Math.PI / 2]}
    />
  );
}

export default function App() {
  const [position, setPosition] = useState<{
    x: number;
    y: number;
    z: number;
  }>({ x: 0, y: 0, z: 0 });
  const [camera, setCamera] = useState<MediaDeviceInfo | null>(null);

  return (
    <>
      <CameraSelector onCameraSelected={setCamera} />
      <CameraSimpleResolver
        onPositionChange={setPosition}
        camera={camera}
      />
      <Canvas
        shadows
        camera={{ position: [5, 5, 5], fov: 50 }}
        style={{ height: "100vh", background: "#1a1446" }}
      >
        <ambientLight intensity={0.4} />
        <directionalLight position={[5, 5, 5]} intensity={1.2} castShadow />
        <OrbitControls />

        <GridRoom />
        <UIPanel />
        <HandModel
          position={[position.x, position.y, position.z]}
          scale={0.5}
        />

        <ContactShadows
          position={[0, 0, 0]}
          opacity={0.3}
          scale={10}
          blur={1.5}
          far={2}
        />
      </Canvas>
    </>
  );
}
