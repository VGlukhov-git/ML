import { Face, FaceDetector } from "@tensorflow-models/face-detection";
import { RefObject, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createFaceDetector } from "../detectors/faceDetector";
import {
  FaceLandmarksDetector,
  Face as FaceLandmark,
} from "@tensorflow-models/face-landmarks-detection";
import { createFaceLandmarkDetector } from "../detectors/faceLandmarkDetector";
import { createHandDetector } from "../detectors/handDetector";
import { Hand, HandDetector } from "@tensorflow-models/hand-pose-detection";

interface FaceDetectorProps {
  readonly videoRef: HTMLVideoElement | null;
  readonly isOpenFaceDetector: boolean;
}

export const useFaceDetector = ({
  videoRef,
  isOpenFaceDetector,
}: FaceDetectorProps): [RefObject<Face[]>] => {
  const [faceDetector, setFaceDetector] = useState<null | FaceDetector>(null);
  const facesRef = useRef<Face[] | null>(null);

  const configRef = useRef<boolean>(isOpenFaceDetector);

  useEffect(() => {
    if (isOpenFaceDetector && !faceDetector) {
      createFaceDetector().then(setFaceDetector);
    }
  }, [faceDetector, isOpenFaceDetector]);

  useLayoutEffect(() => {
    configRef.current = isOpenFaceDetector;
  }, [isOpenFaceDetector]);

  useLayoutEffect(() => {
    const createFaceRecognition = (detector: FaceDetector) =>
      async function getFaces() {
        if (configRef.current) {
          const faces = await detector.estimateFaces(
            videoRef as HTMLVideoElement
          );
          facesRef.current = faces;

          window.requestAnimationFrame(getFaces);
        } else {
          facesRef.current = null;
        }
      };
    isOpenFaceDetector &&
      faceDetector &&
      videoRef &&
      createFaceRecognition(faceDetector)();
  }, [faceDetector, isOpenFaceDetector, videoRef]);

  return [facesRef];
};

interface FaceLandmarkDetectorProps {
  readonly videoRef: HTMLVideoElement | null;
  readonly isOpenFaceLandmarkDetector: boolean;
}

export const useFaceLandmarkDetector = ({
  videoRef,
  isOpenFaceLandmarkDetector,
}: FaceLandmarkDetectorProps) => {
  const [faceLandmarksDetector, setFaceLandmarkDetector] =
    useState<null | FaceLandmarksDetector>(null);
  const facesRef = useRef<FaceLandmark[] | null>([]);
  const configRef = useRef<boolean>(isOpenFaceLandmarkDetector);

  useEffect(() => {
    if (isOpenFaceLandmarkDetector && !faceLandmarksDetector) {
      createFaceLandmarkDetector().then(setFaceLandmarkDetector);
    }
  }, [faceLandmarksDetector, isOpenFaceLandmarkDetector]);

  useLayoutEffect(() => {
    configRef.current = isOpenFaceLandmarkDetector;
  }, [isOpenFaceLandmarkDetector]);

  useLayoutEffect(() => {
    const createFaceRecognition = (detector: FaceLandmarksDetector) =>
      async function getFaces() {
        if (configRef.current) {
          const faces = await detector.estimateFaces(
            videoRef as HTMLVideoElement
          );
          facesRef.current = faces;
          window.requestAnimationFrame(getFaces);
        } else {
          facesRef.current = null;
        }
      };

    isOpenFaceLandmarkDetector &&
      faceLandmarksDetector &&
      videoRef &&
      createFaceRecognition(faceLandmarksDetector)();
  }, [faceLandmarksDetector, isOpenFaceLandmarkDetector, videoRef]);

  return [facesRef];
};

interface HandDetectorProps {
  readonly videoRef: HTMLVideoElement | null;
  readonly isOpenHandsDetector: boolean;
}

export const useHandDetector = ({
  videoRef,
  isOpenHandsDetector,
}: HandDetectorProps) => {
  const [handDetector, setHandsDetector] = useState<null | HandDetector>(null);
  const handsRef = useRef<Hand[] | null>([]);
  const configRef = useRef<boolean>(isOpenHandsDetector);

  useEffect(() => {
    if (isOpenHandsDetector && !handDetector) {
      createHandDetector().then(setHandsDetector);
    }
  }, [handDetector, isOpenHandsDetector]);

  useLayoutEffect(() => {
    configRef.current = isOpenHandsDetector;
  }, [isOpenHandsDetector]);

  useLayoutEffect(() => {
    const createHandsRecognition = (detector: HandDetector) =>
      async function getFaces() {
        if (configRef.current) {
          const hands = await detector.estimateHands(
            videoRef as HTMLVideoElement
          );
          handsRef.current = hands;
          window.requestAnimationFrame(getFaces);
        } else {
          handsRef.current = null;
        }
      };

    isOpenHandsDetector &&
      handDetector &&
      videoRef &&
      createHandsRecognition(handDetector)();
  }, [handDetector, isOpenHandsDetector, videoRef]);

  return [handsRef];
};
