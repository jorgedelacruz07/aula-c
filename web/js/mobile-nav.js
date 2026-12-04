// Mobile navigation: the header overflow menu and the floating section dock.
// Both are hidden by CSS above 820 px, where the sidebar keeps the full menu.

const moreButton = document.querySelector("#topbar-more-btn");
const menu = document.querySelector("#topbar-menu");

function setMenu(open, focusFirst = false) {
  moreButton.setAttribute("aria-expanded", String(open));
  menu.classList.toggle("open", open);
  if (open && focusFirst) menu.querySelector("input, a")?.focus();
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
    if (event.target.closest("a")) setMenu(false);
  });
  window.matchMedia("(min-width: 821px)").addEventListener("change", (event) => {
    if (event.matches) setMenu(false);
  });
}

// The active dock item follows the section that crosses a band near the top third of the screen.
const dockLinks = new Map(
  [...document.querySelectorAll(".dock-link")].map((link) => [link.dataset.dock, link]),
);
const sections = [
  ["ruta", "#ruta"],
  ["ruta", ".route-section"],
  ["laboratorio", "#laboratorio"],
  ["biblioteca", "#biblioteca"],
  ["material-docente", "#material-docente"],
  ["referencias", "#referencias"],
  ["referencias", "main > footer"],
]
  .map(([key, selector]) => ({ key, element: document.querySelector(selector) }))
  .filter((section) => section.element && dockLinks.has(section.key));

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
