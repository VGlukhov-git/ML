"use client";
import React from "react";
import { RoundedBox, Text } from "@react-three/drei";

export function UIBlock({
  position,
  label,
  color = "#6a4eff",
  size = [1, 0.4, 0.1],
}: {
  position: [number, number, number];
  label: string;
  color?: string;
  size?: [number, number, number];
}) {
  return (
    <group position={position}>
      <RoundedBox args={size} radius={0.05} smoothness={4}>
        <meshStandardMaterial color={color} />
      </RoundedBox>
      <Text
        fontSize={0.18}
        position={[0, 0, size[2] / 2 + 0.01]}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        {label}
      </Text>
    </group>
  );
}

export function ChartBars({
  position,
}: {
  position: [number, number, number];
}) {
  return (
    <group position={position}>
      <RoundedBox
        args={[0.2, 0.5, 0.05]}
        position={[-0.3, 0.25, 0]}
        radius={0.025}
      >
        <meshStandardMaterial color="#5c9eff" />
      </RoundedBox>
      <RoundedBox args={[0.2, 0.8, 0.05]} position={[0, 0.4, 0]} radius={0.025}>
        <meshStandardMaterial color="#a85cf9" />
      </RoundedBox>
      <RoundedBox
        args={[0.2, 1.2, 0.05]}
        position={[0.3, 0.6, 0]}
        radius={0.025}
      >
        <meshStandardMaterial color="#646cff" />
      </RoundedBox>
    </group>
  );
}

export function UIPanel() {
  return (
    <group position={[0, 2.5, 0]}>
      <RoundedBox args={[4, 3, 0.5]} radius={0.2} smoothness={14}>
        <meshStandardMaterial color="#f4f4f8" />
      </RoundedBox>

      <Text
        fontSize={0.3}
        position={[0, 1.2, 0.5]}
        color="#222"
        anchorX="center"
      >
        3D WEB INTERFACE
      </Text>

      <UIBlock position={[-1, 0.5, 0.25]} label="Button" />

      <UIBlock position={[0, 0.5, 0.25]} label="Toggle" color="#b280ff" />

      <ChartBars position={[1, -0.2, 0.25]} />

      <UIBlock position={[-1, -1, 0.25]} label="<" size={[0.5, 0.5, 0.1]} />
      <UIBlock position={[0, -1, 0.25]} label="♥" size={[0.5, 0.5, 0.1]} />
      <UIBlock position={[1, -1, 0.25]} label=">" size={[0.5, 0.5, 0.1]} />
    </group>
  );
}

export function GridRoom() {
  return (
    <>
      <gridHelper args={[20, 20, "#666", "#222"]} position={[0, -0.01, 0]} />
      <gridHelper
        args={[20, 20, "#666", "#222"]}
        rotation={[Math.PI / 2, 0, 0]}
        position={[0, 0, -5]}
      />
      <gridHelper
        args={[20, 20, "#666", "#222"]}
        rotation={[0, Math.PI / 2, 0]}
        position={[-5, 0, 0]}
      />
    </>
  );
}
