// loop_speak.js
import readline from "readline";
import { KokoroTTS } from "kokoro-js";
import path from "path";
import { spawn } from "child_process";

async function main() {
  const modelId = "onnx-community/Kokoro-82M-v1.0-ONNX";
  console.log("Loading Kokoro TTS model...");
  const tts = await KokoroTTS.from_pretrained(modelId, {
    dtype: "q4f16",    // "fp32", "fp16", "q8", "q4", "q4f16"
    device: "cpu"
  });

  const voices = await tts.list_voices();
  const selectedVoice = 'af_heart';//voices.includes("af_bella") ? "af_bella" : voices[0];
  console.log("Using voice:", selectedVoice);

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  async function ask() {
    rl.question("Enter text to speak (or type 'exit'): ", async (text) => {
      if (text.trim().toLowerCase() === "exit") {
        rl.close();
        process.exit(0);
      }
      console.log("Generating speech...");
      const audio = await tts.generate(text, { voice: selectedVoice });
      const wavPath = path.resolve("output.wav");
      await audio.save(wavPath);
      console.log("Audio saved to", wavPath);

      // Play the audio
      const player = process.platform === "win32"
        ? spawn("powershell", ["-c", `Start-Process "${wavPath}"`])
        : process.platform === "darwin"
          ? spawn("afplay", [wavPath])
          : spawn("aplay", [wavPath]);

      player.on("exit", () => {
        ask(); // loop back after playback
      });
    });
  }

  ask();
}

main().catch(err => {
  console.error("Error:", err);
});
