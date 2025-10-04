import cv2
import numpy as np
import onnxruntime as ort

# Load ONNX model
onnx_model_path = "models/hand_landmark.onnx"
session = ort.InferenceSession(onnx_model_path, providers=["CPUExecutionProvider"])

# Get input and output names
input_name = session.get_inputs()[0].name
output_name = session.get_outputs()[0].name

def preprocess(frame, input_shape):
    """Resize and normalize frame for model input."""
    h, w = input_shape[2], input_shape[3]
    img = cv2.resize(frame, (w, h))
    img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB).astype(np.float32) / 255.0
    img = np.transpose(img, (2, 0, 1))  # HWC → CHW
    img = np.expand_dims(img, axis=0)   # Add batch dimension
    return img

def draw_keypoints(frame, keypoints, color=(0, 255, 0)):
    """Draw detected hand landmarks on the frame."""
    h, w, _ = frame.shape
    num_landmarks = len(keypoints) // 3  # (x, y, z)
    print(keypoints)
    for i in range(num_landmarks):
        x = int(keypoints[i*3])
        y = int(keypoints[i*3 + 1])
        # z = keypoints[i*3 + 2]  # not used here
        if 0 <= x < frame.shape[1] and 0 <= y < frame.shape[0]:
            cv2.circle(frame, (x, y), 3, color, -1)

def main():
    cap = cv2.VideoCapture(0)  # 0 = default webcam

    if not cap.isOpened():
        print("Error: Could not open webcam.")
        return

    # Assume input shape is (1, 3, H, W)
    input_shape = session.get_inputs()[0].shape

    while True:
        ret, frame = cap.read()
        if not ret:
            break

        # Preprocess for ONNX
        img_input = preprocess(frame, input_shape)

        # Run inference
        outputs = session.run([output_name], {input_name: img_input})
        keypoints = outputs[0].flatten()

        # Draw keypoints
        draw_keypoints(frame, keypoints)

        # Show video
        cv2.imshow("Hand Landmark Detection", frame)

        if cv2.waitKey(1) & 0xFF == 27:  # ESC to quit
            break

    cap.release()
    cv2.destroyAllWindows()

if __name__ == "__main__":
    main()
