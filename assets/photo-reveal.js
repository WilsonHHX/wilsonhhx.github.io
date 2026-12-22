(() => {
  const presets = {
    "soft-halo": {
      diffusion: 42,
      organicStrength: 0.14,
      layers: [
        { background: "var(--global-bg-color)", delay: 0, duration: 690, easing: "easeOut" },
        { background: "radial-gradient(ellipse at 65% 38%, #a88056, #594033 70%, #372b23)", delay: 95, duration: 800, easing: "easeOut" },
        { background: "#322c28", delay: 220, duration: 960, easing: "easeOut" },
      ],
    },
    "slow-layers": {
      diffusion: 58,
      organicStrength: 0.2,
      layers: [
        { background: "var(--global-bg-color)", delay: 0, duration: 920, easing: "easeOut" },
        { background: "radial-gradient(ellipse at 55% 40%, #a99570, #423632)", delay: 190, duration: 1060, easing: "easeOut" },
        { background: "#34312a", delay: 400, duration: 1290, easing: "easeOut" },
      ],
    },
    "soft-echo": {
      diffusion: 28,
      organicStrength: 0.08,
      layers: [
        { background: "var(--global-bg-color)", delay: 0, duration: 550, easing: "easeOut" },
        { background: "radial-gradient(ellipse at 62% 45%, #7c7971, #3b3b38)", delay: 65, duration: 660, easing: "easeOut" },
        { background: "#2b2d28", delay: 150, duration: 800, easing: "easeOut" },
      ],
    },
  };

  const defaultPreset = "soft-halo";
  const ease = {
    linear: (progress) => progress,
    easeOut: (progress) => 1 - (1 - progress) ** 2.1,
    easeInOut: (progress) => progress ** 2 * (3 - 2 * progress),
  };
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (value, minimum = 0, maximum = 1) => Math.min(maximum, Math.max(minimum, value));
  const svgNamespace = "http://www.w3.org/2000/svg";
  const root = document.documentElement;
  const angles = Array.from({ length: 48 }, (_, index) => (index * 2 * Math.PI) / 48);
  const samples = angles.map((angle) => [Math.cos(angle), Math.sin(angle), angle]);
  let active;
  let queued;
  let stackCount = 0;

  function svgElement(name, attributes) {
    const element = document.createElementNS(svgNamespace, name);
    for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
    return element;
  }

  function createLayer(settings, id, definitions) {
    const blur = svgElement("feGaussianBlur", { stdDeviation: "1" });
    const filter = svgElement("filter", { id: id + "-feather", filterUnits: "userSpaceOnUse" });
    filter.append(blur);
    const opening = svgElement("path", { fill: "#000", filter: "url(#" + id + "-feather)" });
    const mask = svgElement("mask", { id, maskUnits: "objectBoundingBox", maskContentUnits: "userSpaceOnUse" });
    const field = svgElement("rect", { fill: "#fff" });
    mask.append(field, opening);
    definitions.append(filter, mask);

    const panel = document.createElement("div");
    panel.className = "photo-reveal-layer";
    panel.style.background = settings.background;
    panel.style.maskImage = "url(#" + id + ")";
    panel.style.webkitMaskImage = "url(#" + id + ")";
    let content = null;
    if (settings.content) {
      content = document.createElement("div");
      content.className = "photo-reveal-copy";
      if (settings.content instanceof Node) content.append(settings.content.cloneNode(true));
      else content.textContent = settings.content;
      panel.append(content);
    }
    return { panel, field, filter, blur, opening, content, settings };
  }

  function contour(x, y, radius, strength, phase) {
    const points = samples.map(([cos, sin, angle]) => {
      const wave = 0.54 * Math.sin(3 * angle + phase) + 0.3 * Math.cos(5 * angle - 0.7 * phase) + 0.16 * Math.sin(2 * angle - phase);
      const distance = radius * (1 + strength * wave);
      return [x + distance * cos, y + distance * sin];
    });
    const midpoint = (one, two) => ((one + two) / 2).toFixed(1);
    const last = points[points.length - 1];
    let path = "M" + midpoint(last[0], points[0][0]) + " " + midpoint(last[1], points[0][1]);
    points.forEach(([px, py], index) => {
      const next = points[(index + 1) % points.length];
      path += "Q" + px.toFixed(1) + " " + py.toFixed(1) + " " + midpoint(px, next[0]) + " " + midpoint(py, next[1]);
    });
    return path + "Z";
  }

  function stop() {
    root.classList.remove("photo-reveal-pending");
    queued = null;
    if (!active) return;
    cancelAnimationFrame(active.frame);
    active.stack.remove();
    active = null;
  }

  function animate(now) {
    const effect = active;
    effect.started ??= now;
    const elapsed = now - effect.started;
    const elapsedFrame = Math.min(64, now - (effect.previous ?? now - 16));
    effect.previous = now;
    const follow = 1 - Math.exp(-elapsedFrame / 100);
    effect.x += (effect.target.x - effect.x) * follow;
    effect.y += (effect.target.y - effect.y) * follow;

    const width = effect.stack.clientWidth;
    const height = effect.stack.clientHeight;
    const x = effect.x * width;
    const y = effect.y * height;
    const farthest = Math.hypot(Math.max(x, width - x), Math.max(y, height - y));
    const diffusion = Math.min(effect.diffusion, Math.min(width, height) * 0.14);
    const strength = effect.organicStrength;
    const coverageRadius = (farthest + diffusion * 1.8 + 8) / (1 - strength);

    if (effect.width !== width || effect.height !== height) {
      const bleed = Math.ceil(effect.diffusion * 1.6);
      for (const { field, filter } of effect.layers) {
        filter.setAttribute("x", -bleed);
        filter.setAttribute("y", -bleed);
        filter.setAttribute("width", width + 2 * bleed);
        filter.setAttribute("height", height + 2 * bleed);
        field.setAttribute("width", width);
        field.setAttribute("height", height);
      }
      effect.width = width;
      effect.height = height;
    }
    let finished = true;
    for (const [index, layer] of effect.layers.entries()) {
      const { delay, duration, easing } = layer.settings;
      const progress = clamp((elapsed - delay) / Math.max(1, duration));
      finished &&= progress >= 1;
      layer.panel.hidden = progress >= 1;
      if (progress === 0 || progress >= 1) continue;
      const eased = (typeof easing === "function" ? easing : ease[easing] || ease.easeOut)(progress);
      const radius = clamp(eased) * coverageRadius;
      const feather = Math.min(diffusion / 2.6, radius * 0.33);
      layer.blur.setAttribute("stdDeviation", feather.toFixed(1));
      layer.opening.setAttribute("d", contour(x, y, radius, strength, index * 1.25 + elapsed / 1300));
      if (layer.content) {
        layer.content.style.opacity = String(clamp(1 - progress * 3));
        layer.content.style.transform = "translate3d(0," + -10 * progress + "px,0)";
      }
    }

    if (finished) stop();
    else effect.frame = requestAnimationFrame(animate);
  }

  function play(options = {}) {
    if (reducedMotion.matches || !CSS.supports("mask-image", "url(#mask)")) {
      stop();
      return;
    }
    if (!document.body) {
      queued = options;
      root.classList.add("photo-reveal-pending");
      return;
    }
    const navOrigin = options.origin || { x: innerWidth / 2, y: innerHeight / 2 };
    const target = { x: clamp(navOrigin.x / innerWidth), y: clamp(navOrigin.y / innerHeight) };
    if (active) {
      active.target = target;
      return;
    }
    const preset = Object.hasOwn(presets, options.preset) ? presets[options.preset] : presets[defaultPreset];
    const layers = options.layers ?? preset.layers;
    if (!layers.length) {
      stop();
      return;
    }

    const stack = document.createElement("div");
    stack.className = "photo-reveal-stack";
    stack.setAttribute("aria-hidden", "true");
    stack.inert = true;
    const svg = svgElement("svg", { width: "0", height: "0", "aria-hidden": "true" });
    const definitions = svgElement("defs", {});
    svg.append(definitions);
    stack.append(svg);
    stackCount++;
    const createdLayers = layers.map((layer, index) => createLayer(layer, "photo-reveal-" + stackCount + "-" + index, definitions));
    for (const layer of [...createdLayers].reverse()) stack.append(layer.panel);
    document.body.append(stack);
    root.classList.remove("photo-reveal-pending");
    active = {
      stack,
      layers: createdLayers,
      diffusion: clamp(options.diffusion ?? preset.diffusion, 1, 100),
      organicStrength: clamp(options.organicStrength ?? preset.organicStrength, 0, 0.35),
      target,
      ...target,
    };
    animate(performance.now());
  }

  window.photographyReveal = { play, stop, presets };
  reducedMotion.addEventListener("change", (event) => {
    if (event.matches) stop();
  });
  window.addEventListener("pagehide", stop);
  document.addEventListener(
    "DOMContentLoaded",
    () => {
      if (queued) play(queued);
    },
    { once: true }
  );

  const request = new URLSearchParams(location.search).get("reveal");
  let stored;
  try {
    stored = JSON.parse(sessionStorage.getItem("photography-reveal"));
    sessionStorage.removeItem("photography-reveal");
  } catch {
    // Direct preview still works when storage is unavailable.
  }
  const clicked = stored && Number.isFinite(stored.x) && Number.isFinite(stored.y) && Date.now() - stored.time < 8000;
  if (clicked || Object.hasOwn(presets, request)) {
    play({
      preset: request,
      origin: clicked ? { x: stored.x * innerWidth, y: stored.y * innerHeight } : undefined,
    });
  }
})();
