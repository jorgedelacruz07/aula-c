// Mobile navigation is shared by Aula, Archivo and Administración.

const moreButton = document.querySelector("#topbar-more-btn");
const menu = document.querySelector("#topbar-menu");

function setMenu(open, focusFirst = false) {
  moreButton.setAttribute("aria-expanded", String(open));
  menu.classList.toggle("open", open);
  if (open && focusFirst) menu.querySelector("a, input, button:not([hidden])")?.focus();
}

if (moreButton && menu) {
  moreButton.addEventListener("click", () => {
    setMenu(moreButton.getAttribute("aria-expanded") !== "true", true);
  });
  document.addEventListener("click", (event) => {
    if (!event.target.closest(".topbar-more")) setMenu(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || moreButton.getAttribute("aria-expanded") !== "true") return;
    setMenu(false);
    moreButton.focus();
  });
  menu.addEventListener("click", (event) => {
    const link = event.target.closest("a.topbar-menu-link");
    if (!link) {
      if (event.target.closest(".topbar-menu-action")) setMenu(false);
      return;
    }
    // Keep modified clicks and new tabs native. In standalone WebKit, don't hide
    // the tapped anchor before starting the same-window navigation.
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      link.target ||
      link.hasAttribute("download") ||
      link.origin !== location.origin
    )
      return;
    event.preventDefault();
    const currentPage = link.pathname === location.pathname;
    if (!currentPage) location.assign(link.href);
    setMenu(false);
    if (currentPage) moreButton.focus();
  });
  window.matchMedia("(min-width: 821px)").addEventListener("change", (event) => {
    if (event.matches) setMenu(false);
  });
}

// The active dock item follows the section that crosses a band near the top third of the screen.
const dockLinks = new Map(
  [...document.querySelectorAll(".dock-link[data-dock]")].map((link) => [link.dataset.dock, link]),
);
const continuation = new Map([
  ["ruta", ".route-section"],
  ["mapa", "#fundamentos"],
  ["referencias", "main > footer"],
  ["quiz", "main > footer"],
]);
const sections = [...dockLinks.keys()].flatMap((key) => {
  const selector = continuation.get(key);
  return [document.getElementById(key), selector && document.querySelector(selector)]
    .filter(Boolean)
    .map((element) => ({ key, element }));
});

function setActive(key) {
  for (const [linkKey, link] of dockLinks) {
    if (linkKey === key) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}

if (dockLinks.size && sections.length && "IntersectionObserver" in window) {
  const visible = new Set();
  let lockTimer = 0;
  const pick = () => {
    if (lockTimer) return;
    const current = sections.find((section) => visible.has(section.element));
    if (current) setActive(current.key);
  };
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      pick();
    },
    { rootMargin: "-30% 0px -60% 0px" },
  );
  sections.forEach((section) => observer.observe(section.element));

  // A tap marks its item at once; the smooth scroll then passes other sections without flicker.
  const unlock = () => {
    clearTimeout(lockTimer);
    lockTimer = 0;
    pick();
  };
  for (const [key, link] of dockLinks) {
    link.addEventListener("click", () => {
      setActive(key);
      clearTimeout(lockTimer);
      lockTimer = setTimeout(unlock, 1200);
      window.addEventListener("scrollend", unlock, { once: true });
    });
  }
}
