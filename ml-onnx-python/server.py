# pip install flask

import os
from flask import Flask, send_from_directory

app = Flask(__name__, static_folder=".", static_url_path="")

# Serve index.html at root
@app.route("/")
def index():
    return send_from_directory(".", "index.html")

# Serve ONNX model or any other static file
@app.route("/<path:filename>")
def static_files(filename):
    return send_from_directory(".", filename)

if __name__ == "__main__":
    port = 8000
    print(f"🚀 Local server running at http://127.0.0.1:{port}")
    app.run(host="0.0.0.0", port=port, debug=False)
