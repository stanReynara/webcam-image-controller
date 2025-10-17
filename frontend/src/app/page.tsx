// app/image/page.tsx
"use client";

import React, { useEffect, useRef, useState } from "react";
import { Camera, StopCircle } from "lucide-react";
import ImageCard from "@/components/ImageCard";
import MoodImage from "@/components/moods/MoodImage";

interface MoodResponse {
  mood: string;
  confidence?: number;
  all_emotions?: Record<string, number>;
}

const ImagePage: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [mood, setMood] = useState<string | null>(null);
  const [confidence, setConfidence] = useState<number>(0);

  const startWebcam = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setIsStreaming(true);
    } catch (err) {
      console.error("Error starting webcam:", err);
    }
  };

  const stopWebcam = () => {
    if (videoRef.current?.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach((track) => track.stop());
    }
    setIsStreaming(false);
  };

  const sendFrameToBackend = async (): Promise<void> => {
    if (!videoRef.current) return;

    const canvas = document.createElement("canvas");
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(async (blob) => {
      if (!blob) return;
      const formData = new FormData();
      formData.append("frame", blob, "frame.png");

      try {
        const res = await fetch("http://172.25.188.110:5000/predict_mood", {
          method: "POST",
          body: formData,
        });
        const data: MoodResponse = await res.json();

        console.log("Mood detected:", data);
        if (data.mood) {
          setMood(data.mood);
          setConfidence(data.confidence ?? 0);
        }
      } catch (err) {
        console.error("Error sending frame:", err);
      }
    }, "image/png");
  };

  useEffect(() => {
    if (!isStreaming) return;
    const interval = setInterval(() => {
      sendFrameToBackend();
    }, 1000);
    return () => clearInterval(interval);
  }, [isStreaming]);

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      {/* Webcam Preview */}
      <ImageCard title="Webcam Preview">
        <div className="flex flex-col items-center w-full">
          <div className="border-2 border-dotted border-gray-400 rounded-xl flex flex-col items-center justify-center h-72 w-full relative p-2">
            <video
              ref={videoRef}
              className="h-full w-full rounded-xl object-cover"
              autoPlay
              playsInline
              muted
              style={{ display: isStreaming ? "block" : "none" }}
            />

            {!isStreaming && (
              <div
                className="absolute inset-0 flex flex-col items-center justify-center cursor-pointer"
                onClick={startWebcam}
              >
                <Camera className="w-16 h-16 text-gray-500" />
                <p className="text-gray-500 mt-2">Click to start webcam</p>
              </div>
            )}
          </div>

          <div className="flex justify-center gap-3 mt-3">
            {!isStreaming ? (
              <button
                onClick={startWebcam}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
              >
                <Camera className="w-5 h-5" />
                Start
              </button>
            ) : (
              <button
                onClick={stopWebcam}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
              >
                <StopCircle className="w-5 h-5" />
                Stop
              </button>
            )}
          </div>
        </div>
      </ImageCard>

      {/* Mood Result Card */}
      <ImageCard title="Result">
        <MoodImage mood={mood} confidence={confidence} />
      </ImageCard>
    </div>
  );
};

export default ImagePage;
