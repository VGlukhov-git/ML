import * as faceDetection from "@tensorflow-models/face-detection";

const model = faceDetection.SupportedModels.MediaPipeFaceDetector;
const detectorConfig = {
  runtime: "mediapipe" as const,
  solutionPath: "https://cdn.jsdelivr.net/npm/@mediapipe/face_detection",
  // solutionPath: 'base/node_modules/@mediapipe/face_detection'
  // or 'base/node_modules/@mediapipe/face_detection' in npm.
};

export const createFaceDetector = () =>
  faceDetection.createDetector(model, detectorConfig);
