import os
import numpy as np
from similarity import extract_features  # Your MobileNetV2 feature extractor

image_folder = "./captured_faces"
image_files = [f"face{i}.jpg" for i in range(1, 100)]
image_paths = [os.path.join(image_folder, f) for f in image_files]

features = []
for path in image_paths:
    if not os.path.exists(path):
        continue
    print(f"Processing {path}...")
    face_vector = extract_features(path)  # Returns 1280-dim vector from MobileNetV2
    features.append(face_vector)

# Create middle (average) vector
identity_vector = np.mean(features, axis=0)

# Save to file
np.save("identity_vector.npy", identity_vector)
print("✅ Saved identity vector to 'identity_vector.npy'")
