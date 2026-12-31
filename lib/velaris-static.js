import { mountVelaris } from "./velaris-webgl.js?v=black-theme-3";

const canvas = document.querySelector("#velaris-background");
const container = document.documentElement;

if (canvas instanceof HTMLCanvasElement && container instanceof HTMLElement) {
  const stopRendering = mountVelaris(canvas, container, {
    bg: "#000000",
    colors: ["#ffffff", "#bdbdbd", "#5c5c5c", "#000000"],
    speed: 1.4,
    grain: 0.15,
  });
  window.addEventListener("pagehide", stopRendering, { once: true });
}
