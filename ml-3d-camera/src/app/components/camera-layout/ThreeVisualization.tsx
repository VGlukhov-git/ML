"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

interface ThreeVisualizationProps {
  landmarks: Array<{ x: number; y: number; z: number; depth: number }>;
  width?: number;
  height?: number;
}

const connections = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4], // Thumb
  [0, 5],
  [5, 6],
  [6, 7],
  [7, 8], // Index finger
  [0, 9],
  [9, 10],
  [10, 11],
  [11, 12], // Middle finger
  [0, 13],
  [13, 14],
  [14, 15],
  [15, 16], // Ring finger
  [0, 17],
  [17, 18],
  [18, 19],
  [19, 20], // Pinky
  [5, 9],
  [9, 13],
  [13, 17], // Palm connections
];

export default function ThreeVisualization({ 
  landmarks, 
  width = 500, 
  height = 500 
}: ThreeVisualizationProps) {
  const threeDRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | undefined>(undefined);
  const rendererRef = useRef<THREE.WebGLRenderer | undefined>(undefined);
  const cameraRef = useRef<THREE.PerspectiveCamera | undefined>(undefined);
  const handMeshesRef = useRef<THREE.Group | undefined>(undefined);

  // Initialize Three.js 3D scene
  useEffect(() => {
    if (!threeDRef.current) return;

    // Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000000);
    sceneRef.current = scene;

    // Camera setup
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    camera.position.set(0, 0, 200);
    cameraRef.current = camera;

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;
    threeDRef.current.appendChild(renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(100, 100, 100);
    directionalLight.castShadow = true;
    scene.add(directionalLight);

    // Hand mesh group
    const handGroup = new THREE.Group();
    handMeshesRef.current = handGroup;
    scene.add(handGroup);

    // Cleanup function
    return () => {
      if (threeDRef.current && renderer.domElement) {
        threeDRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [width, height]);

  // Update hand visualization when landmarks change
  useEffect(() => {
    if (!handMeshesRef.current || !sceneRef.current || landmarks.length === 0) {
      return;
    }

    renderHandWithDepth(landmarks);
    
    // Render the scene
    if (rendererRef.current && sceneRef.current && cameraRef.current) {
      rendererRef.current.render(sceneRef.current, cameraRef.current);
    }
  }, [landmarks]);

  const renderHandWithDepth = (
    handLandmarks: Array<{ x: number; y: number; z: number; depth: number }>
  ) => {
    if (!handMeshesRef.current || !sceneRef.current) return;

    // Clear previous hand meshes
    handMeshesRef.current.clear();

    // Create sphere geometry and material for landmarks
    const sphereGeometry = new THREE.SphereGeometry(5, 8, 6);
    const sphereMaterial = new THREE.MeshPhongMaterial({ color: 0xff0000 });

    // Add spheres for each landmark
    handLandmarks.forEach((landmark) => {
      const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
      sphere.position.set(
        (landmark.x - 0.5) * 400,
        -(landmark.y - 0.5) * 400,
        -landmark.depth * 0.1
      );
      handMeshesRef.current!.add(sphere);
    });

    // Create lines connecting landmarks
    const lineMaterial = new THREE.LineBasicMaterial({
      color: 0x00ff00,
      linewidth: 2,
    });

    connections.forEach(([start, end]) => {
      if (start < handLandmarks.length && end < handLandmarks.length) {
        const startPoint = handLandmarks[start];
        const endPoint = handLandmarks[end];

        const points = [
          new THREE.Vector3(
            (startPoint.x - 0.5) * 400,
            -(startPoint.y - 0.5) * 400,
            -startPoint.depth * 0.1
          ),
          new THREE.Vector3(
            (endPoint.x - 0.5) * 400,
            -(endPoint.y - 0.5) * 400,
            -endPoint.depth * 0.1
          ),
        ];

        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        const line = new THREE.Line(geometry, lineMaterial);
        handMeshesRef.current!.add(line);
      }
    });
  };

  return (
    <div
      ref={threeDRef}
      style={{
        border: "2px solid #333",
        borderRadius: "8px",
        overflow: "hidden",
        width: width,
        height: height,
      }}
    />
  );
} 