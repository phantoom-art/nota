import { mountParticleText } from "./particle-text.js?v=nota-wordmark-2";

const canvas = document.querySelector("#nota-particle-wordmark");

if (canvas instanceof HTMLCanvasElement) {
  const stopAnimation = mountParticleText(canvas, ["Nota"]);
  window.addEventListener("pagehide", stopAnimation, { once: true });
}
