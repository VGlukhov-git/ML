"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { HandLandmarker, FilesetResolver } from "@mediapipe/tasks-vision";
import ThreeVisualization from "./ThreeVisualization";

import styles from "./styles.module.scss";

interface CameraLayoutProps {
  camera: MediaDeviceInfo | null;
}

interface StereoParams {
  focal_length: number;
  baseline: number; // Distance between cameras in mm
  cx_left: number;
  cy_left: number;
  cx_right: number;
  cy_right: number;
}

const stereoParams: StereoParams = {
  focal_length: 550,
  baseline: 60,
  cx_left: 1600,
  cy_left: 600,
  cx_right: 1600,
  cy_right: 600,
};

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

export default function CameraLayout({ camera }: CameraLayoutProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [depthPoints, setDepthPoints] = useState<number[]>([]);
  const [landmarks3D, setLandmarks3D] = useState<
    Array<{ x: number; y: number; z: number; depth: number }>
  >([]);

  const [handLandmarker, setHandLandmarker] = useState<HandLandmarker | null>(
    null
  );
  const animationFrameRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    const initializeHandLandmarker = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm"
        );

        const landmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
            delegate: "GPU",
          },
          runningMode: "VIDEO",
          numHands: 1,
        });

        setHandLandmarker(landmarker);
      } catch (error) {
        console.error("Failed to initialize HandLandmarker:", error);
      }
    };

    initializeHandLandmarker();
  }, []);

  // Setup stereo camera stream
  useEffect(() => {
    const ref = videoRef.current;
    if (!ref || !camera) return;

    navigator.mediaDevices
      .getUserMedia({
        video: {
          deviceId: camera.deviceId,
          width: 3200, // Full stereo width
          height: 1200, // Stereo height
        },
      })
      .then((stream) => {
        ref.srcObject = stream;
        ref.play();
      });
  }, [camera]);

  const calculateDepth = useCallback((disparity: number): number => {
    if (disparity <= 0) return 1000;
    return (stereoParams.focal_length * stereoParams.baseline) / disparity;
  }, []);

  const matchLandmarks = useCallback(
    (
      leftLandmarks: Array<{ x: number; y: number; z: number }>,
      rightLandmarks: Array<{ x: number; y: number; z: number }>,
      leftWidth: number,
      rightWidth: number
    ): Array<{ x: number; y: number; z: number; depth: number }> => {
      const matchedLandmarks: Array<{
        x: number;
        y: number;
        z: number;
        depth: number;
      }> = [];

      leftLandmarks.forEach((leftPoint, index) => {
        if (index < rightLandmarks.length) {
          const rightPoint = rightLandmarks[index];

          const leftPixelX = leftPoint.x * leftWidth;
          const rightPixelX = rightPoint.x * rightWidth;
          const disparity = Math.abs(leftPixelX - rightPixelX);

          const depth = calculateDepth(disparity);

          matchedLandmarks.push({
            x: leftPoint.x,
            y: leftPoint.y,
            z: leftPoint.z,
            depth: depth,
          });
          setDepthPoints(
            matchedLandmarks.map((landmark) => Math.round(landmark.depth))
          );
        }
      });

      return matchedLandmarks;
    },
    [calculateDepth]
  );

  const processStereoFrame = (video: HTMLVideoElement) => {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0);

    const leftCanvas = document.createElement("canvas");
    const rightCanvas = document.createElement("canvas");
    const leftCtx = leftCanvas.getContext("2d");
    const rightCtx = rightCanvas.getContext("2d");

    if (!leftCtx || !rightCtx) return null;

    const halfWidth = video.videoWidth / 2;
    leftCanvas.width = halfWidth;
    leftCanvas.height = video.videoHeight;
    rightCanvas.width = halfWidth;
    rightCanvas.height = video.videoHeight;

    // Draw left and right frames
    leftCtx.drawImage(
      video,
      0,
      0,
      halfWidth,
      video.videoHeight,
      0,
      0,
      halfWidth,
      video.videoHeight
    );
    rightCtx.drawImage(
      video,
      halfWidth,
      0,
      halfWidth,
      video.videoHeight,
      0,
      0,
      halfWidth,
      video.videoHeight
    );

    return { leftCanvas, rightCanvas, halfWidth };
  };

  // Hand detection and drawing loop
  useEffect(() => {
    if (!handLandmarker) return;

    const detectHands = async () => {
      const video = videoRef.current;
      const canvas = canvasRef.current;

      if (!video || !canvas || video.readyState !== 4) {
        animationFrameRef.current = requestAnimationFrame(detectHands);
        return;
      }

      const stereoData = processStereoFrame(video);
      if (!stereoData) {
        animationFrameRef.current = requestAnimationFrame(detectHands);
        return;
      }

      const {
        leftCanvas: leftFrame,
        rightCanvas: rightFrame,
        halfWidth,
      } = stereoData;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      canvas.width = video.videoWidth / 2;
      canvas.height = video.videoHeight;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      try {
        const leftResults = handLandmarker.detectForVideo(
          leftFrame,
          performance.now()
        );
        const rightResults = handLandmarker.detectForVideo(
          rightFrame,
          performance.now()
        );

        ctx.drawImage(leftFrame, 0, 0);

        if (leftResults.landmarks && leftResults.handedness) {
          for (let i = 0; i < leftResults.landmarks.length; i++) {
            drawHandLandmarks(
              ctx,
              leftResults.landmarks[i],
              halfWidth,
              video.videoHeight
            );
          }

          for (let i = 0; i < leftResults.handedness.length; i++) {
            const leftHandedness = leftResults.handedness[i][0];
            if (
              leftHandedness.categoryName === "Left" &&
              leftResults.landmarks[i]
            ) {
              if (rightResults.landmarks && rightResults.handedness) {
                for (let j = 0; j < rightResults.handedness.length; j++) {
                  const rightHandedness = rightResults.handedness[j][0];
                  if (
                    rightHandedness.categoryName === "Left" &&
                    rightResults.landmarks[j]
                  ) {
                    const matchedLandmarks = matchLandmarks(
                      leftResults.landmarks[i],
                      rightResults.landmarks[j],
                      halfWidth,
                      halfWidth
                    );
                    setLandmarks3D(matchedLandmarks);
                    break;
                  }
                }
              }
            }
          }
        }
      } catch (error) {
        console.error("Hand detection error:", error);
      }

      animationFrameRef.current = requestAnimationFrame(detectHands);
    };

    detectHands();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [handLandmarker, matchLandmarks]);

  const drawHandLandmarks = (
    ctx: CanvasRenderingContext2D,
    landmarks: Array<{ x: number; y: number; z?: number }>,
    width: number,
    height: number
  ) => {
    ctx.strokeStyle = "#00FF00";
    ctx.lineWidth = 2;
    connections.forEach(([start, end]) => {
      const startPoint = landmarks[start];
      const endPoint = landmarks[end];

      ctx.beginPath();
      ctx.moveTo(startPoint.x * width, startPoint.y * height);
      ctx.lineTo(endPoint.x * width, endPoint.y * height);
      ctx.stroke();
    });

    ctx.fillStyle = "#FF0000";
    landmarks.forEach((landmark) => {
      ctx.beginPath();
      ctx.arc(landmark.x * width, landmark.y * height, 3, 0, 2 * Math.PI);
      ctx.fill();
    });
  };

  return (
    <div className={styles.container}>
      <div style={{ position: "relative" }}>
        <video
          ref={videoRef}
          autoPlay
          playsInline
          style={{ width: "100%", height: "auto", display: "none" }}
        />
        <canvas
          ref={canvasRef}
          style={{
            width: "800px",
            height: "auto",
            pointerEvents: "none",
          }}
        />
      </div>
      <div>
        <ThreeVisualization landmarks={landmarks3D} />
      </div>
      <ul className={styles.list}>
        {depthPoints.map((depth, index) => (
          <li className={styles.listItem} key={index}>
            {index} - {depth}
          </li>
        ))}
      </ul>
    </div>
  );
}
