"use client";
import { useEffect, useRef, useState } from "react";
import { HandLandmarker, FilesetResolver } from "@mediapipe/tasks-vision";
import { matchLandmarks, processStereoFrame } from "./const";

export function CameraSimpleResolver({
  onPositionChange,
  camera,
}: {
  onPositionChange: (position: { x: number; y: number; z: number }) => void;
  camera: MediaDeviceInfo | null;
}) {
  const [handLandMarker, setHandLandMarker] = useState<HandLandmarker | null>(
    null
  );
  const videoRef = useRef<HTMLVideoElement>(null);

  // Initialize hand landmarker
  useEffect(() => {
    const initializeHandLandMarker = async () => {
      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm"
      );
      const handLandMarker = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath:
            "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
          delegate: "GPU",
        },
        runningMode: "VIDEO",
        numHands: 1,
      });
      setHandLandMarker(handLandMarker);
    };
    initializeHandLandMarker();
  }, [camera]);

  // Get camera stream
  useEffect(() => {
    if (!camera) return;

    navigator.mediaDevices
      .getUserMedia({
        video: {
          deviceId: camera?.deviceId,
          width: 3200, // Full stereo width
          height: 1200, // Stereo height
        },
      })
      .then((stream) => {
        console.log("STREAM", stream);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
          console.log("PLAY VIDEO");
        }
      });
  }, [camera]);

  useEffect(() => {
    const ref = videoRef.current;
    if (handLandMarker && ref && camera) {
      const getHandLandmarks = async () => {
        const stereoData = processStereoFrame(ref);

        if (!stereoData) {
          console.log("NO STEREO DATA");
          requestAnimationFrame(getHandLandmarks);
          return;
        }

        const {
          leftCanvas: leftFrame,
          rightCanvas: rightFrame,
          halfWidth,
        } = stereoData;

        const leftResults = handLandMarker.detectForVideo(
          leftFrame,
          performance.now()
        );
        const rightResults = handLandMarker.detectForVideo(
          rightFrame,
          performance.now()
        );

        if (leftResults.landmarks && leftResults.handedness) {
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
                    console.log(matchedLandmarks[0]);
                    onPositionChange({
                      x: matchedLandmarks[0].x * 6 - 5,
                      y: matchedLandmarks[0].y * 6 - 5,
                      z: matchedLandmarks[0].depth / 100,
                    });
                    break;
                  }
                }
              }
            }
          }
        }

        // if (worldLandmark) {

        //   onPositionChange({
        //     x: worldLandmark.x,
        //     y: worldLandmark.y,
        //     z: worldLandmark.z * 10,
        //   });
        // }
        requestAnimationFrame(getHandLandmarks);
      };
      setTimeout(() => {
        getHandLandmarks();
      }, 3000);
    }
  }, [handLandMarker, onPositionChange, camera]);

  return (
    <video
      ref={videoRef}
      autoPlay
      playsInline
      style={{ width: "100%", height: "auto", display: "none" }}
    />
  );
}
