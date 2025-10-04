import * as faceLandmarksDetection from "@tensorflow-models/face-landmarks-detection";
import { MediaPipeFaceMeshMediaPipeModelConfig } from "@tensorflow-models/face-landmarks-detection";

const model = faceLandmarksDetection.SupportedModels.MediaPipeFaceMesh;

const detectorConfig: MediaPipeFaceMeshMediaPipeModelConfig = {
  runtime: "mediapipe",
  solutionPath: "https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh",
  refineLandmarks: false,
};

export const createFaceLandmarkDetector = () =>
  faceLandmarksDetection.createDetector(model, detectorConfig);
