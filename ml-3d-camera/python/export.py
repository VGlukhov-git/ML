import torch
from torchvision import models
import numpy as np
import json

# Load pre-trained ResNet50 and remove the classification layer
model = models.resnet50(pretrained=True)
model = torch.nn.Sequential(*list(model.children())[:-1])
model.eval()

# Create a dummy input tensor of the correct shape
dummy_input = torch.randn(1, 3, 224, 224)

# Export the model to ONNX
torch.onnx.export(
    model, 
    dummy_input, 
    "resnet50.onnx", 
    input_names=["input"], 
    output_names=["output"],
    dynamic_axes={"input": {0: "batch_size"}, "output": {0: "batch_size"}},
    opset_version=11
)

# Load the identity vector
identity_vector = np.load("identity_vector.npy")

# Flatten and convert to a list
identity_list = identity_vector.flatten().tolist()

# Save as JSON
with open("identity_vector.json", "w") as f:
    json.dump(identity_list, f)
