"use client";

import { useEffect, useRef } from "react";
import "./ParticleText.css";
import { mountParticleText } from "@/lib/particle-text";

const ParticleText = ({
  text = "React Bits",
  particleSize = 2,
  density = 4,
  color = "currentColor",
  highlightColor = "#ff5a36",
  highlightMode = "motion",
  shape = "circle",
  intro = "gather",
  scatter = 180,
  gatherDuration = 1600,
  stagger = 420,
  clickBurst = true,
  burstStrength = 1,
  pointerRepel = 40,
  repelRadius = 120,
  idleDrift = 0.7,
  trigger = "mount",
  fontSize = "clamp(3rem, 12vw, 8rem)",
  fontWeight = 800,
  fontFamily = "inherit",
  glow = true,
  className = "",
  style,
}) => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const settingsRef = useRef(null);
  const wakeRef = useRef(() => {});

  useEffect(() => {
    settingsRef.current = {
      text,
      particleSize,
      density,
      color,
      highlightColor,
      highlightMode,
      shape,
      intro,
      scatter,
      gatherDuration,
      stagger,
      clickBurst,
      burstStrength,
      pointerRepel,
      repelRadius,
      idleDrift,
      trigger,
      fontSize,
      fontWeight,
      fontFamily,
      glow,
    };
    wakeRef.current();
  });

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return undefined;

    const stop = mountParticleText(container, canvas, settingsRef, wakeRef);
    return () => {
      stop();
      wakeRef.current = () => {};
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`particle-text ${className}`.trim()}
      style={style}
    >
      <canvas
        ref={canvasRef}
        className="particle-text__canvas"
        aria-hidden="true"
      />
      <span className="particle-text__sr">{text}</span>
    </div>
  );
};

export default ParticleText;
