"use client";

import { useEffect, useState } from "react";

import styles from "./styles.module.scss";

interface CameraSelectorProps {
  onCameraSelected: (camera: MediaDeviceInfo) => void;
}

export default function CameraSelector({
  onCameraSelected,
}: CameraSelectorProps) {
  const [cameras, setCameras] = useState<MediaDeviceInfo[]>([]);

  useEffect(() => {
    navigator.mediaDevices.enumerateDevices().then((devices) => {
      setCameras(devices.filter((device) => device.kind === "videoinput"));
    });
  }, []);

  return (
    <div className={styles.cameraSelector}>
      <div>
        {cameras.map((camera) => (
          <div
            key={camera.deviceId}
            className={styles.cameraSelectorItem}
            onClick={() => onCameraSelected(camera)}
          >
            {camera.label}
          </div>
        ))}
      </div>
    </div>
  );
}
