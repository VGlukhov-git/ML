import cv2
import numpy as np
import tempfile
from similarity import extract_features, cosine_similarity 

vector1 = extract_features('captured_faces/face1.jpg')
vector2 = extract_features('captured_faces/face3.jpg')

c = cosine_similarity(vector1, vector2)

print(c)