# pip install ultralytics opencv-python
# (Optional for GPU) pip install torch --index-url https://download.pytorch.org/whl/cu121

import cv2
import sys
from ultralytics import YOLO

def main():
    # Choose a YOLO11 segmentation checkpoint (n/s/m/l/x). "n" is the smallest & fastest.
    weights = "yolo11n-seg.pt"   # change to "yolo11s-seg.pt", etc. if you like

    # Load model (automatically downloads weights on first run)
    try:
        model = YOLO(weights)
    except Exception as e:
        print(f"Failed to load model '{weights}': {e}")
        sys.exit(1)

    # Open a webcam stream (0 is the default camera; try 1/2 if you have multiple)
    cap = cv2.VideoCapture(0)
    if not cap.isOpened():
        print("Could not open webcam. Try a different index (1, 2, ...) or check permissions.")
        sys.exit(1)

    # Optional: set desired capture size
    cap.set(cv2.CAP_PROP_FRAME_WIDTH,  1280)
    cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 720)

    # Press 'q' to quit the window
    try:
        while True:
            ok, frame = cap.read()
            if not ok:
                print("Failed to read frame from webcam.")
                break

            # Run segmentation; returns a list of Results (one per image/frame)
            # You can tweak imgsz / conf for speed vs. quality.
            results = model(
                frame,
                imgsz=640,
                conf=0.5,
                verbose=False
            )

            # results[0].plot() returns an annotated image with masks + boxes + labels
            annotated = results[0].plot() if len(results) else frame

            cv2.imshow("YOLO11 Segmentation - Webcam", annotated)
            if cv2.waitKey(1) & 0xFF == ord('q'):
                break
    finally:
        cap.release()
        cv2.destroyAllWindows()

if __name__ == "__main__":
    main()
