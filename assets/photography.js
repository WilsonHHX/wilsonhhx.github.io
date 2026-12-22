const gallery = document.querySelector(".photo-grid");
const viewer = document.querySelector(".photo-viewer");
const stage = viewer.querySelector(".photo-stage");
const enlarged = stage.querySelector("img");
let opener;

if (gallery) {
  const cards = [...gallery.querySelectorAll(".photo-card")];
  const images = cards.map((card) => card.querySelector("img"));
  let scheduledLayout = 0;

  function arrange() {
    scheduledLayout = 0;
    const styles = getComputedStyle(gallery);
    const columns = Number(styles.getPropertyValue("--columns"));
    const gap = Number.parseFloat(styles.getPropertyValue("--gutter"));
    const width = (gallery.clientWidth - (columns - 1) * gap) / columns;
    if (!width) return;
    const positions = Array(columns).fill(0);

    gallery.dataset.masonry = "";
    cards.forEach((card, index) => {
      const image = images[index];
      const column = positions.indexOf(Math.min(...positions));
      const imageWidth = image.naturalWidth || Number(image.getAttribute("width")) || 4;
      const imageHeight = image.naturalHeight || Number(image.getAttribute("height")) || 3;
      const height = (width * imageHeight) / imageWidth;
      card.style.setProperty("--card-width", width + "px");
      card.style.setProperty("--card-x", column * (width + gap) + "px");
      card.style.setProperty("--card-y", positions[column] + "px");
      image.style.aspectRatio = imageWidth + " / " + imageHeight;
      positions[column] += height + gap;
    });
    const nextHeight = Math.max(...positions) - gap + "px";
    if (gallery.style.height !== nextHeight) gallery.style.height = nextHeight;
  }

  function scheduleLayout() {
    if (!scheduledLayout) scheduledLayout = requestAnimationFrame(arrange);
  }

  images.forEach((image) => image.addEventListener("load", scheduleLayout));
  new ResizeObserver(scheduleLayout).observe(gallery);
  scheduleLayout();

  gallery.addEventListener("click", (event) => {
    const card = event.target.closest(".photo-card");
    if (!card) return;
    const image = card.querySelector("img");
    opener = card;
    enlarged.alt = image.alt;
    enlarged.src = image.currentSrc || image.src;
    viewer.showModal();
  });
  gallery.addEventListener("contextmenu", (event) => {
    if (event.target.closest(".photo-card")) event.preventDefault();
  });
}

viewer.querySelector(".photo-close").addEventListener("click", () => viewer.close());
stage.addEventListener("click", (event) => {
  const imageRect = enlarged.getBoundingClientRect();
  if (event.clientX < imageRect.left || event.clientX > imageRect.right || event.clientY < imageRect.top || event.clientY > imageRect.bottom)
    viewer.close();
});
stage.addEventListener("contextmenu", (event) => event.preventDefault());
viewer.addEventListener("close", () => opener?.focus());

const finePointer = matchMedia("(pointer: fine) and (hover: hover) and (prefers-reduced-motion: no-preference)");
const cursor = document.createElement("div");
cursor.className = "photo-cursor";
cursor.setAttribute("aria-hidden", "true");
cursor.innerHTML = '<div class="cursor-point cursor-dot"></div><div class="cursor-point cursor-ring"><span class="cursor-plus">+</span></div>';
const dot = cursor.firstElementChild;
const ring = cursor.lastElementChild;
document.body.append(cursor);
let x = 0;
let y = 0;
let ringX = 0;
let ringY = 0;
let animation = 0;

function follow() {
  const idle = Math.hypot(x - ringX, y - ringY) < 0.25;
  ringX = idle ? x : ringX + (x - ringX) * 0.19;
  ringY = idle ? y : ringY + (y - ringY) * 0.19;
  ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
  animation = idle ? 0 : requestAnimationFrame(follow);
}

function hideCursor() {
  delete cursor.dataset.visible;
  delete cursor.dataset.pressed;
  delete document.body.dataset.customCursor;
  cancelAnimationFrame(animation);
  animation = 0;
}

document.addEventListener(
  "pointermove",
  (event) => {
    if (!finePointer.matches || event.pointerType !== "mouse") return;
    const host = viewer.open ? viewer : document.body;
    if (cursor.parentElement !== host) host.append(cursor);
    x = event.clientX;
    y = event.clientY;
    if (!cursor.hasAttribute("data-visible")) {
      ringX = x;
      ringY = y;
      cursor.dataset.visible = "";
      document.body.dataset.customCursor = "";
    }
    dot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    cursor.dataset.mode = event.target.closest('[data-cursor="zoom"]') ? "zoom" : event.target.closest("button, a") ? "control" : "";
    if (!animation) animation = requestAnimationFrame(follow);
  },
  { passive: true }
);
document.addEventListener("pointerdown", () => {
  if (cursor.hasAttribute("data-visible")) cursor.dataset.pressed = "";
});
document.addEventListener("pointerup", () => delete cursor.dataset.pressed);
document.documentElement.addEventListener("pointerleave", hideCursor);
window.addEventListener("blur", hideCursor);
viewer.addEventListener("close", hideCursor);
finePointer.addEventListener("change", hideCursor);
