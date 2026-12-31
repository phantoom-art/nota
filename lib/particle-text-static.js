import { mountParticleText } from "./particle-text.js?v=react-bits-1";

const defaults = {
  particleSize: 2,
  density: 4,
  color: "currentColor",
  highlightColor: "#c7c7c7",
  highlightMode: "motion",
  shape: "circle",
  intro: "gather",
  scatter: 180,
  gatherDuration: 1600,
  stagger: 420,
  clickBurst: true,
  burstStrength: 1,
  pointerRepel: 40,
  repelRadius: 120,
  idleDrift: 0.7,
  trigger: "hover",
  fontSize: "clamp(1.5rem, 5vw, 3.5rem)",
  fontWeight: 800,
  fontFamily: "inherit",
  glow: true,
};

document.querySelectorAll("[data-particle-text]").forEach((container) => {
  const canvas = container.querySelector("canvas");
  if (!(canvas instanceof HTMLCanvasElement)) return;

  const settingsRef = {
    current: {
      ...defaults,
      text: container.dataset.particleText,
      fontSize: container.dataset.particleFontSize ?? defaults.fontSize,
      scatter: Number(container.dataset.particleScatter ?? defaults.scatter),
    },
  };
  const stop = mountParticleText(container, canvas, settingsRef);
  window.addEventListener("pagehide", stop, { once: true });
});
