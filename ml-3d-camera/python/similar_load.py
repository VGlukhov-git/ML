import torch
import torchvision.models as models
import torchvision.transforms as transforms
from PIL import Image
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np

model = models.resnet50(pretrained=True)
model = torch.nn.Sequential(*list(model.children())[:-1])
model.eval()

transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize([0.485, 0.456, 0.406],
                         [0.229, 0.224, 0.225])
])

def extract_feature(img_path):
    img = Image.open(img_path).convert('RGB')
    img_tensor = transform(img).unsqueeze(0)
    with torch.no_grad():
        features = model(img_tensor)
    return features.squeeze().numpy()  # (2048,) vector

ref_vec = np.load("ref_cat.npy")
ref_vec1 = np.load("ref_cat1.npy")

combined_feature = np.mean([ref_vec, ref_vec1], axis=0)

test_vec = extract_feature("test_cat2.png")
similarity = cosine_similarity([test_vec], [combined_feature])[0][0]
print(f"Cosine similarity: {similarity:.4f}")

test_vec = extract_feature("ref_cat1.png")
similarity = cosine_similarity([test_vec], [ref_vec])[0][0]
print(f"Cosine similarity: {similarity:.4f}")

test_vec = extract_feature("ref_cat.png")
similarity = cosine_similarity([test_vec], [ref_vec, ref_vec1])[0][0]
print(f"Cosine similarity: {similarity:.4f}")

threshold = 0.95
if similarity >= threshold:
    print("Images are the same (or nearly identical).")
else:
    print("Images are different.")
