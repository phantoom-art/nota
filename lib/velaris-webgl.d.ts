export interface VelarisOptions {
  bg?: string;
  colors?: string[];
  speed?: number;
  grain?: number;
}

export function mountVelaris(
  canvas: HTMLCanvasElement,
  container: HTMLElement,
  options?: VelarisOptions,
): () => void;
