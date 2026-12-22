(() => {
  let origin;
  try {
    origin = JSON.parse(sessionStorage.getItem("photography-reveal"));
    sessionStorage.removeItem("photography-reveal");
  } catch {
    return;
  }
  if (!origin || Date.now() - origin.time > 8000 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const x = Math.min(1, Math.max(0, origin.x));
  const y = Math.min(1, Math.max(0, origin.y));
  const radius = Math.hypot(Math.max(x, 1 - x) * innerWidth, Math.max(y, 1 - y) * innerHeight);
  const style = document.documentElement.style;
  style.setProperty("--reveal-x", x * innerWidth + "px");
  style.setProperty("--reveal-y", y * innerHeight + "px");
  style.setProperty("--reveal-radius", Math.ceil(radius) + "px");
  document.documentElement.classList.add("photo-enter");
})();
