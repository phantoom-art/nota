# Nota

**Every mark counts.**

Simple, sharp, and named after the word for *grade* across Europe, **Nota** turns the 40/60 weighting rules into an instant visual ruler—saved locally on your device, built to stay fast offline.
[Live Demo](https://phantoom-art.github.io/nota/) · [Report a Bug](https://github.com/phantoom-art/nota/issues)

## Features
- **LMD Weighting:** Automatically calculates module grades (40% CC / 60% Exam), with optional TP averaging.
- **Live Semester Average:** Real-time weighted average with a visual `0 — 10 — 20` pass/fail ruler.
- **Offline-First & Private:** Zero backend. All marks are saved locally in your browser i don't access your data.
- **Themes & Modes:** Dark/light mode toggle with four accent palettes, more themes and customisation tools will come soon.

## Run Locally
1. Clone or download this repository.
2. Open `index.html` in any modern browser.

## Formula
- **Without TP:** `Grade = (TD × 0.4) + (Exam × 0.6)`
- **With TP:** `CC = (TD + TP) / 2`, then `Grade = (CC × 0.4) + (Exam × 0.6)`
- **Semester Average:** `Σ(Module Grade × Coefficient) / Σ(Coefficients)`

## License
MIT
