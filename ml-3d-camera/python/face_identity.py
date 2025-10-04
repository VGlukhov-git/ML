import cv2
import numpy as np
import tempfile
from similarity import extract_features, cosine_similarity  # your new module

modelFile = "res10_300x300_ssd_iter_140000.caffemodel"
configFile = "deploy.prototxt"
net = cv2.dnn.readNetFromCaffe(configFile, modelFile)

cap = cv2.VideoCapture(0)
print("🎥 Starting camera. Press ESC to exit.")

# Load known identity vector
identity_vector = np.load("identity_vector.npy")
# identity_vector = extract_features('captured_faces/face3.jpg')

while True:
    ret, frame = cap.read()
    if not ret:
        break

    frame = cv2.flip(frame, 1)
    h, w = frame.shape[:2]
    blob = cv2.dnn.blobFromImage(frame, 1.0, (300, 300),
                                 (104.0, 177.0, 123.0))
    net.setInput(blob)
    detections = net.forward()
    label = "No face detected"
    color = (0, 0, 255)

    for i in range(detections.shape[2]):
        confidence = detections[0, 0, i, 2]
        if confidence > 0.7:
            box = detections[0, 0, i, 3:7] * np.array([w, h, w, h])
            (x1, y1, x2, y2) = box.astype("int")

            x1, y1 = max(0, x1), max(0, y1)
            x2, y2 = min(w, x2), min(h, y2)

            face_crop = frame[y1:y2, x1:x2]
            if face_crop.size == 0:
                continue

            # Save temp image for extract_features
            with tempfile.NamedTemporaryFile(suffix=".jpg") as tmpfile:
                cv2.imwrite(tmpfile.name, face_crop)
                face_vec = extract_features(tmpfile.name)
            sim = cosine_similarity(identity_vector, face_vec)

            if sim > 0.7:
                label = f"Vladimir ({sim:.2f})"
                color = (0, 255, 0)
            else:
                label = f"No Vladimir ({sim:.2f})"
                color = (0, 0, 255)

            cv2.rectangle(frame, (x1, y1), (x2, y2), color, 2)
            cv2.putText(frame, label, (x1, y1 - 10),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.8, color, 2)
            break

    cv2.imshow("Face Recognition", frame)

    if cv2.waitKey(1) & 0xFF == 27:  # ESC
        break

cap.release()
cv2.destroyAllWindows()
