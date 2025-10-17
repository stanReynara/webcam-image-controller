// components/MoodImage.tsx
import React from "react";
import {
  angry,
  disgust,
  fear,
  happy,
  sad,
  surprise,
  neutral,
} from "@/components/moods/index";
import Image, { StaticImageData } from "next/image";

interface MoodImageProps {
  mood: string | null;
  confidence?: number;
  displayText?: boolean;
}

const moodImages: Record<string, StaticImageData> = {
  angry,
  disgust,
  fear,
  happy,
  sad,
  surprise,
  neutral,
};

const MoodImage: React.FC<MoodImageProps> = ({
  mood,
  confidence = 0,
  displayText = true,
}) => {
  const currentMood = mood && moodImages[mood] ? mood : "neutral";

  return (
    <div className="flex flex-col items-center justify-center h-full">
      <Image
        src={moodImages[currentMood]}
        alt={currentMood}
        width={128}
        height={128}
        className="object-contain transition-all duration-300"
      />
      {displayText ? (
        <p className="mt-3 text-lg capitalize text-gray-800">
          {currentMood} ({(confidence * 100).toFixed(1)}%)
        </p>
      ) : null}
    </div>
  );
};

export default MoodImage;
