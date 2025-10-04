interface StereoParams {
  focal_length: number;
  baseline: number;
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

const calculateDepth = (disparity: number): number => {
  if (disparity <= 0) return 1000;
  return (stereoParams.focal_length * stereoParams.baseline) / disparity;
};

export const connections = [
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

const matchLandmarks = (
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
    }
  });

  return matchedLandmarks;
};

export const processStereoFrame = (video: HTMLVideoElement) => {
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

export { matchLandmarks, calculateDepth };
