"use client";

import React, { useEffect, useState } from "react";
import MoodImage from "@/components/moods/MoodImage";

interface MoodResponse {
  mood: string;
  confidence?: number;
  all_emotions?: Record<string, number>;
}

const MoodDisplayPage: React.FC = () => {
  const [mood, setMood] = useState<string | null>(null);
  const [confidence, setConfidence] = useState<number>(0);

  // Poll the backend periodically for latest mood
  useEffect(() => {
    const fetchMood = async () => {
      try {
        console.log("Fetching current mood...");
        const res = await fetch("http://172.25.188.110:5000/current_mood");
        const data: MoodResponse = await res.json();
        setMood(data.mood);
        setConfidence(data.confidence ?? 0);
        console.log("Current mood:", data);
      } catch (err) {
        console.error("Error fetching current mood:", err);
      }
    };

    // Fetch every second
    fetchMood();
    const interval = setInterval(fetchMood, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex items-center justify-center h-screen bg-transparent">
      <MoodImage mood={mood} confidence={confidence} displayText={false} />
    </div>
  );
};

export default MoodDisplayPage;
