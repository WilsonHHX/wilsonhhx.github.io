(() => {
  const workspace = document.querySelector(".engineering-workspace");
  const panels = workspace.querySelector(".panels");
  const divider = workspace.querySelector(".splitter");
  const frame = workspace.querySelector(".blog-panel iframe");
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
  const tools = workspace.querySelector(".tools-panel");
  const board = tools.querySelector(".tools-board");
  const back = tools.querySelector(".board-return");
  const app = tools.querySelector(".tool-app");
  const details = tools.querySelector(".tool-details");
  let scrollPosition = 0;

  function showPanel(active) {
    for (const panel of [board, app, details]) panel.hidden = panel !== active;
    back.querySelector("span").textContent = active === board ? "Tools" : "← Back to Tools";
    tools.scrollTop = active === board ? scrollPosition : 0;
  }
  back.addEventListener("click", () => {
    if (workspace.dataset.view === "blog") workspace.querySelector('button[data-view="both"]').click();
    if (!board.hidden) scrollPosition = 0;
    showPanel(board);
    back.focus({ preventScroll: true });
  });
  board.addEventListener("click", (event) => {
    const link = event.target.closest("a");
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    scrollPosition = tools.scrollTop;
    if (link.origin === location.origin) {
      if (app.src !== link.href) app.src = link.href;
      app.title = link.textContent.trim();
      showPanel(app);
    } else {
      const card = link.closest("article");
      const heading = document.createElement("h2");
      heading.textContent = link.textContent.replace("↗︎", "").trim();
      const project = link.cloneNode(false);
      project.textContent = "View project on GitHub ↗";
      project.target = "_blank";
      project.rel = "noopener noreferrer";
      details.replaceChildren(heading, card.querySelector("p").cloneNode(true));
      const image = card.querySelector("img");
      if (image) {
        const preview = image.cloneNode();
        preview.removeAttribute("width");
        preview.removeAttribute("height");
        details.append(preview, document.createElement("br"));
      }
      details.append(project);
      showPanel(details);
    }
    back.focus({ preventScroll: true });
  });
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
