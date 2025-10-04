import React, { useCallback, useEffect, useRef, useState } from "react";
import "./App.css";
import { Camera } from "./components/camera/Camera";
import { ButtonsControls } from "./components/buttons-controls/ButtonsControls";

import {
  applyActiveState,
  applyHoverState,
  checkCollision,
  dispatchEvent,
} from "./utils/element.utils";

import { MenuControls } from "./components/menu-controls/MenuControls";
import {
  useFaceDetector,
  useFaceLandmarkDetector,
  useHandDetector,
} from "./hooks/tfHooks";

import * as tf from "@tensorflow/tfjs";

// import "@tensorflow/tfjs";
// import "@tensorflow/tfjs-backend-webgl";

import { drawFace, drawFaceLandmark, drawHands } from "./utils/context2d.utils";
import { createModel, eye_height, eye_width } from "./models/model";

const WIDTH = 1500;
const HEIGHT = 900;

let reqId = 0;

function App() {
  const [isOpened, setIsOpened] = useState(false);
  const [detectorsConfig, setDetectorConfig] = useState({
    isOpenFaceDetector: false,
    isOpenFaceLandmarksDetector: false,
  });

  const containerRef = useRef<null | HTMLDivElement>(null);
  const videoRef = useRef<null | HTMLVideoElement>(null);
  const canvasRef = useRef<null | HTMLCanvasElement>(null);

  // region data
  const modelRef = useRef<tf.Sequential | null>(null);
  const dataInputRef = useRef<any>([]);
  const dataOutputRef = useRef<any>([]);
  // end region data

  const styleRef = useRef({ color: "rgb(255, 255,255)" });

  const handleMenuOpen = useCallback(() => setIsOpened(!isOpened), [isOpened]);
  const handleChangeColor = useCallback(() => {
    const newColor = `rgba(${255 * Math.random()}, ${255 * Math.random()}, ${
      255 * Math.random()
    }, 1)`;
    styleRef.current = { color: newColor };
  }, []);

  const handleSetRef = useCallback(
    (ref: React.RefObject<HTMLVideoElement>) =>
      (videoRef.current = ref.current),
    []
  );

  const handleFaceDetection = useCallback(() => {
    setDetectorConfig((config) => ({
      ...config,
      isOpenFaceDetector: !config.isOpenFaceDetector,
    }));
  }, []);

  const handleFaceLandmarksDetection = useCallback(() => {
    setDetectorConfig((config) => ({
      ...config,
      isOpenFaceLandmarksDetector: !config.isOpenFaceLandmarksDetector,
    }));
  }, []);

  const [facesRef] = useFaceDetector({
    videoRef: videoRef.current,
    isOpenFaceDetector: detectorsConfig.isOpenFaceDetector,
  });

  const [facesLandmarkRef] = useFaceLandmarkDetector({
    videoRef: videoRef.current,
    isOpenFaceLandmarkDetector: detectorsConfig.isOpenFaceLandmarksDetector,
  });

  const [handsRef] = useHandDetector({
    videoRef: videoRef.current,
    isOpenHandsDetector: true,
  });

  useEffect(() => {
    const context = canvasRef.current?.getContext("2d");
    const CHILDREN_ELEMENTS = containerRef.current?.children;
    const videoRefE = videoRef.current;

    if (context && videoRefE) {
      context.translate(WIDTH, 0);
      context.scale(-1, 1);
      const rect = videoRefE.getBoundingClientRect();

      const checkHandle = async () => {
        context.clearRect(0, 0, WIDTH, HEIGHT);
        context.beginPath();

        const hands = handsRef.current;
        CHILDREN_ELEMENTS &&
          Array.from(CHILDREN_ELEMENTS).forEach((element) => {
            hands?.forEach((h) => {
              const { keypoints } = h;

              const { x, y } = keypoints[8];
              const { x: x4, y: y4 } = keypoints[4];
              const dist = Math.sqrt((x - x4) ** 2 + (y - y4) ** 2);
              const isTriggeredDist = dist < 50;

              const isCollision = checkCollision(
                element,
                WIDTH - x + rect.x,
                y + rect.y
              );

              applyHoverState(element, isCollision);
              applyActiveState(element, isCollision && isTriggeredDist);
              console.log('check', isCollision)
              if (isCollision && isTriggeredDist) {
                dispatchEvent(x, y, element);
              }
            });
          });

        if (hands) {
          drawHands(hands, context);
        }

        if (facesRef.current) {
          drawFace(facesRef.current, context);
        }

        if (facesLandmarkRef.current) {
          drawFaceLandmark(facesLandmarkRef.current, context, styleRef.current);
        }

        window.requestAnimationFrame(checkHandle);
      };
      window.requestAnimationFrame(checkHandle);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canvasRef.current, videoRef.current]);

  const [itemNumber, setItemNumber] = useState<number>(0);
  const itemNumberRef = useRef(0);

  const handleCollectData = useCallback(() => {
    setItemNumber((n) => {
      if (n >= 3) {
        itemNumberRef.current = 0;
        return 0;
      }
      itemNumberRef.current = n + 1;
      return n + 1;
    });
  }, []);

  return (
    <div className="App">
      <div className="App-header">
        <div className="Container" ref={containerRef}>
          <Camera width={WIDTH} height={HEIGHT} setRef={handleSetRef} />
          <canvas
            className="Canvas"
            width={WIDTH}
            height={HEIGHT}
            ref={canvasRef}
          ></canvas>
          <ButtonsControls
            onOpenMenu={handleMenuOpen}
            onChangeColor={handleChangeColor}
            onCollectData={handleCollectData}
            onPredict={() => {}}
            itemNumber={itemNumber}
          />
          {isOpened && (
            <MenuControls
              onTopButtonClick={handleFaceDetection}
              onBottomButtonClick={handleFaceLandmarksDetection}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
