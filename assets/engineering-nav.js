(() => {
  const style = document.createElement("link");
  style.rel = "stylesheet";
  style.href = "/assets/engineering-nav.css";
  document.head.append(style);

  if (window.parent !== window && window.name === "engineering-blog") {
    document.documentElement.classList.add("embedded-blog");
    return;
  }

  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.addEventListener("click", (event) => {
      const destination = event.target.closest('a[href="/photography/"]');
      if (
        !destination ||
        event.defaultPrevented ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        location.pathname === "/photography/"
      )
        return;
      const bounds = destination.getBoundingClientRect();
      const x = event.detail ? event.clientX : bounds.left + bounds.width / 2;
      const y = event.detail ? event.clientY : bounds.top + bounds.height / 2;
      try {
        sessionStorage.setItem("photography-reveal", JSON.stringify({ x: x / innerWidth, y: y / innerHeight, time: Date.now() }));
      } catch {
        // Navigation still works with storage disabled.
      }
    });
  }

  const link = document.querySelector('nav a[href="/engineering/"]');
  if (!link) return;
  const item = link.closest("li");
  item.classList.add("engineering-nav");
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "engineering-trigger";
  toggle.setAttribute("aria-label", "Engineering menu");
  toggle.setAttribute("aria-controls", "engineering-options");
  toggle.innerHTML = '<span>Engineering</span><i aria-hidden="true"></i>';
  const menu = document.createElement("div");
  menu.id = "engineering-options";
  menu.innerHTML = '<a href="/blog/">Blog</a><a href="/engineering/tools/">Tools</a>';
  item.append(toggle, menu);

  const desktop = matchMedia("(min-width: 801px) and (hover: hover) and (pointer: fine)");
  function setOpen(open) {
    menu.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
  }
  function adapt() {
    link.hidden = !desktop.matches;
    menu.lastElementChild.href = desktop.matches ? "/engineering/#tools" : "/engineering/tools/";
    setOpen(false);
  }
  menu.lastElementChild.addEventListener("click", (event) => {
    const boardButton = document.querySelector(".board-return");
    if (!desktop.matches || !boardButton || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setOpen(false);
    boardButton.click();
  });
  adapt();
  desktop.addEventListener("change", adapt);
  item.addEventListener("pointerenter", () => {
    if (desktop.matches) setOpen(true);
  });
  item.addEventListener("pointerleave", () => {
    if (desktop.matches) setOpen(false);
  });
  toggle.addEventListener("click", () => setOpen(desktop.matches || menu.hidden));
  item.addEventListener("focusout", (event) => {
    if (!item.contains(event.relatedTarget)) setOpen(false);
  });
  document.addEventListener("click", (event) => {
    if (!item.contains(event.target)) setOpen(false);
  });
  item.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.stopPropagation();
      setOpen(false);
      toggle.focus();
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      menu.firstElementChild.focus();
    }
  });
})();
