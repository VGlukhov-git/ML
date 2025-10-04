import tensorflow as tf
import numpy as np
from numpy.linalg import norm
from PIL import Image

preprocess_input = tf.keras.applications.mobilenet_v2.preprocess_input
image = tf.keras.preprocessing.image

# Load model
model = tf.keras.applications.MobileNetV2(
    weights="imagenet", include_top=False, pooling="avg"
)

# Feature extraction function
def extract_features(img_path):
    img = image.load_img(img_path, target_size=(224, 224))
    img_array = image.img_to_array(img)
    img_array = np.expand_dims(img_array, axis=0)
    img_array = preprocess_input(img_array)
    features = model.predict(img_array)
    return features[0]

# Similarity function
def cosine_similarity(vec1, vec2, eps=3e-10):
    vec1 = np.array(vec1)
    vec2 = np.array(vec2)
    denom = (norm(vec1) * norm(vec2)) + eps
    return np.dot(vec1, vec2) / denom

# # Example
# vec_a = extract_features("ref_cat.png")
# vec_b = extract_features("ref_cat1.png")

# similarity = cosine_similarity(vec_a, vec_b)
# print("Cosine similarity:", similarity)
