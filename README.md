# Nota

**Every mark counts.**

Simple, sharp, and named after the word for *grade* across Europe, **Nota** turns the 40/60 weighting rules into an instant visual ruler—saved locally on your device, built to stay fast offline.
[Live Demo](https://phantoom-art.github.io/nota/) · [Report a Bug](https://github.com/phantoom-art/nota/issues)

## Features
- **LMD Weighting:** Automatically calculates module grades (40% CC / 60% Exam), with optional TP averaging.
- **Live Semester Average:** Real-time weighted average with a visual `0 — 10 — 20` pass/fail ruler.
- **Offline-First & Private:** Zero backend. All marks are saved locally in your browser i don't access your data.
- **Theme:** Permanent black background with four monochrome accent palettes.
- **Particle typography:** “Nota” and “Know your semester average” assemble from monochrome particles.

## Run Locally
1. Clone or download this repository.
2. Open `index.html` in any modern browser.

## Velaris animated background

The current app is a dependency-free HTML/CSS/JavaScript project; it does not
use React, TypeScript, Tailwind CSS, or shadcn/ui. Its global stylesheet is
`style.css`, and it has no existing component directory. The Velaris component
and demo are in `components/ui/`, the conventional shadcn/ui location for
reusable UI components; `lib/utils.ts` provides the standard `cn` helper. The
same native WebGL renderer provides a monochrome, full-page background on
Nota using its default black theme. React Bits' JavaScript + CSS `ParticleText`
component is in `components/ui/ParticleText.jsx`; its renderer is shared with
the static homepage so both the brand wordmark and hero heading use the same
effect. `ParticleText.d.ts` provides props for TypeScript consumers. No packages
were added.

To use the React components, set up a React + TypeScript + Tailwind app and
initialize shadcn/ui. Keep the existing static app intact by creating the
frontend in a separate directory:

```sh
npm create vite@latest nota-ui -- --template react-ts
cd nota-ui
npm install
npm install tailwindcss @tailwindcss/vite clsx tailwind-merge
npx shadcn@latest init
```

In `vite.config.ts`, add Tailwind's plugin and an `@` alias pointing to the
project root (keep the template's existing React plugin):

```ts
import { fileURLToPath, URL } from "node:url";
import tailwindcss from "@tailwindcss/vite";

// Add to the existing defineConfig({...}):
plugins: [react(), tailwindcss()],
resolve: { alias: { "@": fileURLToPath(new URL(".", import.meta.url)) } },
```

In `tsconfig.app.json`, add `"baseUrl": "."` and
`"paths": { "@/*": ["./*"] }` under `compilerOptions`. Add
`@import "tailwindcss";` to the app's CSS entry point. In the shadcn CLI
prompts, set the component path to `components`, the UI component path to
`components/ui`, and the `@` alias to the project root. If the CLI asks for a
stylesheet, use the app's CSS entry point. Copy `components/ui/` and
`lib/utils.ts` into that app. For `ParticleText`, also copy
`lib/particle-text.js` and `lib/particle-text.d.ts`, then render it inside a
sized container:

```jsx
import ParticleText from "@/components/ui/ParticleText";

<div style={{ width: "100%", height: 360 }}>
  <ParticleText text="Know your semester average" />
</div>
```

The Vite React TypeScript template provides React, TypeScript, and the
`@types/react` declarations. No image assets or icon packages are needed; the
animated text uses the canvas API.

## Formula
- **Without TP:** `Grade = (TD × 0.4) + (Exam × 0.6)`
- **With TP:** `CC = (TD + TP) / 2`, then `Grade = (CC × 0.4) + (Exam × 0.6)`
- **Semester Average:** `Σ(Module Grade × Coefficient) / Σ(Coefficients)`

## License
MIT
