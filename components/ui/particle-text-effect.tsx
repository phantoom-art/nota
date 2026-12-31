"use client";

import { useEffect, useRef } from "react";
import { mountParticleText } from "@/lib/particle-text";

interface ParticleTextEffectProps {
  words?: string[];
}

const DEFAULT_WORDS = ["Nota"];

export function ParticleTextEffect({ words = DEFAULT_WORDS }: ParticleTextEffectProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    return mountParticleText(canvas, words);
  }, [words]);

  return (
    <canvas
      ref={canvasRef}
      className="nota-particle-wordmark block h-10 w-[104px]"
      role="img"
      aria-label={words.join(" ")}
    />
  );
}
