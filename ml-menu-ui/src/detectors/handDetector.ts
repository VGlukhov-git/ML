import * as handPoseDetection from "@tensorflow-models/hand-pose-detection";

const model = handPoseDetection.SupportedModels.MediaPipeHands;
const detectorConfig = {
  runtime: "mediapipe" as const, // or 'tfjs',
  solutionPath: "https://cdn.jsdelivr.net/npm/@mediapipe/hands",
  modelType: "full" as const,
  maxHands: 2,
};
export const createHandDetector = () =>
  handPoseDetection.createDetector(model, detectorConfig);
