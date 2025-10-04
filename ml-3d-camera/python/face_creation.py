import cv2
import os
from PIL import Image
import torch
import numpy as np

from facenet_pytorch import MTCNN
from torchvision import transforms

# Face detector
# device = 'cuda' if torch.cuda.is_available() else 'cpu'
# mtcnn = MTCNN(keep_all=False, device=device)  # only one face

modelFile = "res10_300x300_ssd_iter_140000.caffemodel"
configFile = "deploy.prototxt"
net = cv2.dnn.readNetFromCaffe(configFile, modelFile)

output_folder = "captured_faces"
os.makedirs(output_folder, exist_ok=True)

cap = cv2.VideoCapture(0)
cv2.namedWindow("Face Capture - Press SPACE to Save, ESC to Exit")

img_count = 0
max_photos = 100

print("📷 Make sure your face is visible. Press SPACE to capture.")
print("❌ Press ESC to exit early.")

while True:
    ret, frame = cap.read()
    if not ret:
        print("❌ Failed to access camera.")
        break

    frame = cv2.flip(frame, 1)
    img_pil = Image.fromarray(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))
    h, w = frame.shape[:2]
    blob = cv2.dnn.blobFromImage(frame, 1.0, (300, 300),
                                 (104.0, 177.0, 123.0))
    
    net.setInput(blob)
    detections = net.forward()    
    
    face_crop = None
    for i in range(detections.shape[2]):
        confidence = detections[0, 0, i, 2]
        if confidence > 0.7:
            box = detections[0, 0, i, 3:7] * np.array([w, h, w, h])
            (x1, y1, x2, y2) = box.astype("int")

            # Ensure box is within frame
            x1, y1 = max(0, x1), max(0, y1)
            x2, y2 = min(w, x2), min(h, y2)

            # Crop face
            face_crop = frame[y1:y2, x1:x2]
            if face_crop.size == 0:
                continue

            # Draw results
            cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 255, 0), 2)

            break  # only process one face

    # Show frame
    cv2.imshow("Face Capture - Press SPACE to Save, ESC to Exit", frame)
    key = cv2.waitKey(1)

    if key == 27:  # ESC
        print("❌ Exit requested.")
        break
    elif key == 32 and face_crop is not None:  # SPACE and face found
        img_count += 1
        filename = os.path.join(output_folder, f"face{img_count}.jpg")

        # Convert tensor to PIL image and save
        face_pil = transforms.ToPILImage()(face_crop)
        face_pil.save(filename)
        print(f"✅ Saved cropped face: {filename}")

        if img_count >= max_photos:
            print("✅ All face images captured.")
            break
    elif key == 32 and face_crop is None:
        print("⚠️ No face detected. Please align your face properly.")

cap.release()
cv2.destroyAllWindows()
