import { mountVelaris } from "./velaris-webgl.js?v=monochrome-1";

const canvas = document.querySelector("#velaris-background");
const container = document.documentElement;

if (canvas instanceof HTMLCanvasElement && container instanceof HTMLElement) {
  let stopRendering = () => {};
  const updateBackground = () => {
    stopRendering();
    const darkMode = document.documentElement.dataset.mode !== "light";
    stopRendering = mountVelaris(canvas, container, {
      bg: darkMode ? "#050505" : "#f4f4f2",
      colors: darkMode
        ? ["#ffffff", "#bdbdbd", "#5c5c5c", "#000000"]
        : ["#000000", "#5c5c5c", "#bdbdbd", "#ffffff"],
      speed: 1.4,
      grain: 0.15,
    });
  };

  updateBackground();
  const themeObserver = new MutationObserver(updateBackground);
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-mode"],
  });
  window.addEventListener(
    "pagehide",
    () => {
      themeObserver.disconnect();
      stopRendering();
    },
    { once: true },
  );
}
