const nav = document.getElementById("nav");
const burger = document.getElementById("burger");
const ddBtn = document.getElementById("ddBtn");
const ddMenu = document.getElementById("ddMenu");

// Mobile menu
burger.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  burger.setAttribute("aria-expanded", open);
});

// Services dropdown
ddBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  const open = ddMenu.classList.toggle("open");
  ddBtn.setAttribute("aria-expanded", open);
});
document.addEventListener("click", () => {
  ddMenu.classList.remove("open");
  ddBtn.setAttribute("aria-expanded", "false");
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    ddMenu.classList.remove("open");
    nav.classList.remove("open");
    burger.setAttribute("aria-expanded", "false");
    ddBtn.setAttribute("aria-expanded", "false");
  }
});
// Close mobile menu after choosing a link
nav.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    nav.classList.remove("open");
    burger.setAttribute("aria-expanded", "false");
  })
);

// Scroll reveal
const io = new IntersectionObserver(
  (entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
  }),
  { threshold: 0.12 }
);
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

// Count-up stats
function countUp(el) {
  const to = +el.dataset.to, suffix = el.dataset.suffix || "";
  const start = performance.now(), dur = 1400;
  (function tick(now) {
    const p = Math.min((now - start) / dur, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(to * eased) + suffix;
    if (p < 1) requestAnimationFrame(tick);
  })(start);
}
const statIO = new IntersectionObserver(
  (entries) => entries.forEach((en) => {
    if (en.isIntersecting) {
      en.target.querySelectorAll(".count").forEach(countUp);
      statIO.unobserve(en.target);
    }
  }),
  { threshold: 0.4 }
);
const stats = document.querySelector(".stats");
if (stats) statIO.observe(stats);
