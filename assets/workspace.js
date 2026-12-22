(() => {
  const workspace = document.querySelector(".engineering-workspace");
  const panels = workspace.querySelector(".panels");
  const divider = workspace.querySelector(".splitter");
  const frame = workspace.querySelector("iframe");
  const desktop = matchMedia("(min-width: 801px) and (hover: hover) and (pointer: fine)");
  function loadBlog() {
    if (desktop.matches && !frame.hasAttribute("src")) frame.src = frame.dataset.src;
  }
  desktop.addEventListener("change", loadBlog);
  loadBlog();
  const buttons = workspace.querySelectorAll("button[data-view]");
  for (const button of buttons) {
    button.addEventListener("click", () => {
      workspace.dataset.view = button.dataset.view;
      for (const option of buttons) option.setAttribute("aria-pressed", String(option === button));
    });
  }
  function resize(percent) {
    const width = Math.max(25, Math.min(75, percent));
    panels.style.setProperty("--blog-width", width + "%");
    divider.setAttribute("aria-valuenow", Math.round(width));
  }
  divider.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    divider.setPointerCapture(event.pointerId);
    panels.classList.add("resizing");
  });
  divider.addEventListener("pointermove", (event) => {
    if (!divider.hasPointerCapture(event.pointerId)) return;
    const bounds = panels.getBoundingClientRect();
    resize((100 * (event.clientX - bounds.left)) / bounds.width);
  });
  divider.addEventListener("lostpointercapture", () => panels.classList.remove("resizing"));
  divider.addEventListener("dblclick", () => resize(50));
  divider.addEventListener("keydown", (event) => {
    const width = Number(divider.getAttribute("aria-valuenow"));
    const changes = { ArrowLeft: width - 5, ArrowRight: width + 5, Home: 25, End: 75, Enter: 50 };
    if (Object.hasOwn(changes, event.key)) {
      event.preventDefault();
      resize(changes[event.key]);
    }
  });
})();
