"use client";

import { useRef, useState, useEffect } from "react";
import ImageCard from "@/components/ImageCard";
import { Camera } from "lucide-react";
import { toast, Toaster } from "sonner";

export default function Home() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isStreaming, setIsStreaming] = useState(false);

  const startWebcam = async () => {
    if (isStreaming) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      console.log("Stream obtained:", stream);

      if (videoRef.current) {
        console.log("Video ref exists, assigning stream...");
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play();
          setIsStreaming(true);
          console.log("Video playing");
        };
      } else {
        console.warn("videoRef is null");
      }
    } catch (err) {
      console.error("Webcam access denied:", err);
      toast.error("Could not access webcam. Please allow permission.", {
        duration: 4000,
        action: {
          label: "Retry",
          onClick: startWebcam,
        },
      });
    }
  };

  const sendFrameToBackend = async () => {
    if (!videoRef.current) return;

    // Create a canvas to grab the current frame
    const canvas = document.createElement("canvas");
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);

    // Convert canvas to blob
    canvas.toBlob(async (blob) => {
      if (!blob) return;

      const formData = new FormData();
      formData.append("frame", blob, "frame.png");

      try {
        const res = await fetch("http://127.0.0.1:5000/predict_mood", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();
        console.log("Mood detected:", data);
      } catch (err) {
        console.error("Error sending frame:", err);
      }
    }, "image/png");
  };

  useEffect(() => {
    if (!isStreaming) return; // only start when streaming

    // setInterval returns a number in the browser
    const interval = setInterval(sendFrameToBackend, 500); // send frame every 500ms

    // cleanup on unmount or when isStreaming changes
    return () => clearInterval(interval);
  }, [isStreaming]); // re-run effect when isStreaming changes

  return (
    <div className="flex flex-col items-center justify-center min-h-screen w-full p-6">
      <Toaster position="top-right" richColors />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-4xl">
        {/* Webcam Preview Card */}
        <ImageCard title="Webcam Preview">
          <div className="border-2 border-dotted border-gray-400 rounded-xl flex items-center justify-center h-64 w-full relative">
            {/* Video element always rendered */}
            <video
              ref={videoRef}
              className="h-full w-full rounded-xl object-cover"
              autoPlay
              playsInline
              muted
              style={{ display: isStreaming ? "block" : "none" }}
            />

            {/* Overlay button / icon when not streaming */}
            {!isStreaming && (
              <div
                className="absolute flex flex-col items-center justify-center cursor-pointer"
                onClick={startWebcam}
              >
                <Camera className="w-16 h-16 text-gray-500" />
                <p className="text-gray-500 mt-2">Click to start webcam</p>
              </div>
            )}
          </div>
        </ImageCard>

        {/* Result Card */}
        <ImageCard title="Result">
          <p>This is the second ImageCard content.</p>
        </ImageCard>
      </div>
    </div>
  );
}
