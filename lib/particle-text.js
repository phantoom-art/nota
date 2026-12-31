const DEFAULT_WORDS = ["Nota"];
const PIXEL_STEP = 4;

class Particle {
  pos = { x: 0, y: 0 };
  vel = { x: 0, y: 0 };
  acc = { x: 0, y: 0 };
  target = { x: 0, y: 0 };
  closeEnoughTarget = 100;
  maxSpeed = 1;
  maxForce = 0.1;
  particleSize = 2;
  isKilled = false;
  startColor = { r: 0, g: 0, b: 0 };
  targetColor = { r: 0, g: 0, b: 0 };
  colorWeight = 0;
  colorBlendRate = 0.01;

  move() {
    const dx = this.target.x - this.pos.x;
    const dy = this.target.y - this.pos.y;
    const distance = Math.hypot(dx, dy);
    const proximity = distance < this.closeEnoughTarget ? distance / this.closeEnoughTarget : 1;
    const desiredX = distance ? (dx / distance) * this.maxSpeed * proximity : 0;
    const desiredY = distance ? (dy / distance) * this.maxSpeed * proximity : 0;
    const steerX = desiredX - this.vel.x;
    const steerY = desiredY - this.vel.y;
    const steerLength = Math.hypot(steerX, steerY);

    if (steerLength) {
      this.acc.x += (steerX / steerLength) * this.maxForce;
      this.acc.y += (steerY / steerLength) * this.maxForce;
    }

    this.vel.x += this.acc.x;
    this.vel.y += this.acc.y;
    this.pos.x += this.vel.x;
    this.pos.y += this.vel.y;
    this.acc.x = 0;
    this.acc.y = 0;
  }

  draw(context) {
    this.colorWeight = Math.min(this.colorWeight + this.colorBlendRate, 1);
    const channel = (key) =>
      Math.round(this.startColor[key] + (this.targetColor[key] - this.startColor[key]) * this.colorWeight);
    const color = channel("r");
    context.fillStyle = `rgb(${color}, ${channel("g")}, ${channel("b")})`;
    context.fillRect(this.pos.x, this.pos.y, this.particleSize, this.particleSize);
  }

  kill(width, height) {
    if (this.isKilled) return;

    const angle = Math.random() * Math.PI * 2;
    const distance = Math.hypot(width, height);
    this.target.x = width / 2 + Math.cos(angle) * distance;
    this.target.y = height / 2 + Math.sin(angle) * distance;
    this.startColor = {
      r: this.startColor.r + (this.targetColor.r - this.startColor.r) * this.colorWeight,
      g: this.startColor.g + (this.targetColor.g - this.startColor.g) * this.colorWeight,
      b: this.startColor.b + (this.targetColor.b - this.startColor.b) * this.colorWeight,
    };
    this.targetColor = { r: 0, g: 0, b: 0 };
    this.colorWeight = 0;
    this.isKilled = true;
  }
}

function randomPosition(width, height) {
  const angle = Math.random() * Math.PI * 2;
  const distance = Math.hypot(width, height);
  return {
    x: width / 2 + Math.cos(angle) * distance,
    y: height / 2 + Math.sin(angle) * distance,
  };
}

function setTargetWord(word, canvas, context, particles) {
  const offscreen = document.createElement("canvas");
  offscreen.width = canvas.width;
  offscreen.height = canvas.height;
  const offscreenContext = offscreen.getContext("2d");
  if (!offscreenContext) return;

  offscreenContext.fillStyle = "#fff";
  offscreenContext.font = `700 ${Math.floor(canvas.height * 0.72)}px Outfit, Arial, sans-serif`;
  offscreenContext.textAlign = "center";
  offscreenContext.textBaseline = "middle";
  offscreenContext.fillText(word, canvas.width / 2, canvas.height / 2, canvas.width * 0.94);

  const pixels = offscreenContext.getImageData(0, 0, canvas.width, canvas.height).data;
  const targets = [];
  for (let y = 0; y < canvas.height; y += PIXEL_STEP) {
    for (let x = 0; x < canvas.width; x += PIXEL_STEP) {
      if (pixels[(y * canvas.width + x) * 4 + 3] > 0) targets.push({ x, y });
    }
  }

  for (let index = targets.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [targets[index], targets[swapIndex]] = [targets[swapIndex], targets[index]];
  }

  targets.forEach((target, index) => {
    let particle = particles[index];
    if (!particle) {
      particle = new Particle();
      Object.assign(particle.pos, randomPosition(canvas.width, canvas.height));
      particle.maxSpeed = Math.random() * 2 + 2;
      particle.maxForce = particle.maxSpeed * 0.05;
      particle.particleSize = Math.random() * 0.8 + 2;
      particle.colorBlendRate = Math.random() * 0.0275 + 0.0125;
      particles.push(particle);
    }

    particle.isKilled = false;
    particle.startColor = {
      r: particle.startColor.r + (particle.targetColor.r - particle.startColor.r) * particle.colorWeight,
      g: particle.startColor.g + (particle.targetColor.g - particle.startColor.g) * particle.colorWeight,
      b: particle.startColor.b + (particle.targetColor.b - particle.startColor.b) * particle.colorWeight,
    };
    const shade = Math.floor(Math.random() * 56) + 200;
    particle.targetColor = { r: shade, g: shade, b: shade };
    particle.colorWeight = 0;
    particle.target.x = target.x;
    particle.target.y = target.y;
  });

  for (let index = targets.length; index < particles.length; index++) {
    particles[index].kill(canvas.width, canvas.height);
  }
}

export function mountParticleText(canvas, words = DEFAULT_WORDS) {
  const context = canvas.getContext("2d");
  if (!context) return () => {};

  const particleWords = words.filter((word) => word.trim().length > 0);
  if (!particleWords.length) {
    throw new Error("ParticleTextEffect requires at least one non-empty word.");
  }

  const particles = [];
  let animationFrame = 0;
  let frameCount = 0;
  let wordIndex = 0;
  let pointer = { x: 0, y: 0, isPressed: false, isRightClick: false };

  const resize = () => {
    const bounds = canvas.getBoundingClientRect();
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(bounds.width * pixelRatio));
    canvas.height = Math.max(1, Math.round(bounds.height * pixelRatio));
    particles.length = 0;
    setTargetWord(particleWords[wordIndex], canvas, context, particles);
  };

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);

  const animate = () => {
    context.clearRect(0, 0, canvas.width, canvas.height);

    for (let index = particles.length - 1; index >= 0; index--) {
      const particle = particles[index];
      particle.move();
      particle.draw(context);

      if (
        particle.isKilled &&
        (particle.pos.x < 0 ||
          particle.pos.x > canvas.width ||
          particle.pos.y < 0 ||
          particle.pos.y > canvas.height)
      ) {
        particles.splice(index, 1);
      }
    }

    if (pointer.isPressed && pointer.isRightClick) {
      particles.forEach((particle) => {
        if (Math.hypot(particle.pos.x - pointer.x, particle.pos.y - pointer.y) < 50) {
          particle.kill(canvas.width, canvas.height);
        }
      });
    }

    frameCount++;
    if (particleWords.length > 1 && frameCount % 240 === 0) {
      wordIndex = (wordIndex + 1) % particleWords.length;
      setTargetWord(particleWords[wordIndex], canvas, context, particles);
    }

    animationFrame = requestAnimationFrame(animate);
  };

  const updatePointer = (event) => {
    const bounds = canvas.getBoundingClientRect();
    pointer.x = ((event.clientX - bounds.left) / bounds.width) * canvas.width;
    pointer.y = ((event.clientY - bounds.top) / bounds.height) * canvas.height;
  };
  const handlePointerDown = (event) => {
    updatePointer(event);
    pointer.isPressed = true;
    pointer.isRightClick = event.button === 2;
  };
  const handlePointerMove = (event) => updatePointer(event);
  const handlePointerUp = () => {
    pointer.isPressed = false;
    pointer.isRightClick = false;
  };
  const handleContextMenu = (event) => event.preventDefault();

  canvas.addEventListener("pointerdown", handlePointerDown);
  canvas.addEventListener("pointermove", handlePointerMove);
  window.addEventListener("pointerup", handlePointerUp);
  canvas.addEventListener("contextmenu", handleContextMenu);

  resize();
  animationFrame = requestAnimationFrame(animate);

  return () => {
    cancelAnimationFrame(animationFrame);
    resizeObserver.disconnect();
    canvas.removeEventListener("pointerdown", handlePointerDown);
    canvas.removeEventListener("pointermove", handlePointerMove);
    window.removeEventListener("pointerup", handlePointerUp);
    canvas.removeEventListener("contextmenu", handleContextMenu);
    context.clearRect(0, 0, canvas.width, canvas.height);
  };
}
