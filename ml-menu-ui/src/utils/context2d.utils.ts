import { Face } from "@tensorflow-models/face-detection";
import { Face as FaceLandmarks } from "@tensorflow-models/face-landmarks-detection";
import { Hand } from "@tensorflow-models/hand-pose-detection";
import { eye_height, eye_width } from "../models/model";

export const drawFace = (faces: Face[], context: CanvasRenderingContext2D) => {
  faces.forEach((face) => {
    const box = face.box;
    const rightEye = face.keypoints[0];
    const leftEye = face.keypoints[1];
    if (box) {
      context.beginPath();
      context.strokeStyle = "#fff";
      context.fillStyle = "#000";
      context.lineWidth = 2;
      // context.fillRect(
      //   box.xMin - 100,
      //   box.yMin - 150,
      //   box.width + 200,
      //   box.height + 300
      // );
      context.strokeRect(
        leftEye.x - eye_width / 2,
        leftEye.y - eye_height / 2,
        eye_width,
        eye_height
      );
      context.strokeRect(
        rightEye.x - eye_width / 2,
        rightEye.y - eye_height / 2,
        eye_width,
        eye_height
      );

      context.arc(rightEye.x, rightEye.y, 10, 0, 2 * Math.PI);
      context.stroke();
      context.beginPath();

      context.arc(leftEye.x, leftEye.y, 10, 0, 2 * Math.PI);
      context.stroke();
    }
  });
};

export const drawFaceLandmark = (
  faces: FaceLandmarks[],
  context: CanvasRenderingContext2D,
  style: { color: string }
) => {
  faces.forEach((face) => {
    face.keypoints.forEach((point) => {
      context.beginPath();
      context.strokeStyle = style.color;
      context.lineWidth = 2;
      context.arc(point.x, point.y, 2, 0, 2 * Math.PI);
      context.stroke();
    });
  });
};

export const drawHands = (hands: Hand[], context: CanvasRenderingContext2D) => {
  hands.forEach((hand) => {
    const { keypoints } = hand;
    if (keypoints.length > 0) {
      const { x, y } = keypoints[8];
      context.arc(x, y, 10, 0, 2 * Math.PI);
      context.stroke();
    }
  });
};
