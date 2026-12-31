import { mountVelaris } from "./velaris-webgl.js";

const canvas = document.querySelector("#velaris-background");
const container = document.querySelector(".brand");

if (canvas instanceof HTMLCanvasElement && container instanceof HTMLElement) {
  mountVelaris(canvas, container);
}
