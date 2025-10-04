import { RefObject, useEffect, useRef, memo } from "react";

interface CameraProps {
  readonly width: number;
  readonly height: number;
  readonly setRef: (ref: RefObject<HTMLVideoElement>) => void;
}

export const Camera = memo(({ width, height, setRef }: CameraProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  console.log("render cam");
  useEffect(() => {
    navigator.mediaDevices
      .getUserMedia({ video: { width, height } })
      .then((stream) => {
        videoRef.current && (videoRef.current.srcObject = stream);
        setRef(videoRef);
        console.log(videoRef);
      });
  }, [height, setRef, width]);

  return <video ref={videoRef} autoPlay style={{ transform: "scaleX(-1)" }} />;
});
