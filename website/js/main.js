// Mobile menu
const menuBtn = document.querySelector(".menu-btn");
const menu = document.querySelector(".menu");
menuBtn.addEventListener("click", () => {
  const open = menu.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", String(open));
});

// Charcoal / ivory switch (remembers your choice)
const themeBtn = document.querySelector(".theme-btn");
function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeBtn.textContent = theme === "ivory" ? "Charcoal" : "Ivory";
  try { localStorage.setItem("theme", theme); } catch (e) {}
}
let saved = "charcoal";
try { saved = localStorage.getItem("theme") || saved; } catch (e) {}
setTheme(saved);
themeBtn.addEventListener("click", () => {
  setTheme(document.documentElement.dataset.theme === "ivory" ? "charcoal" : "ivory");
});

// Fade in on scroll
if ("IntersectionObserver" in window) {
  document.documentElement.classList.add("js");
  const watcher = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        watcher.unobserve(entry.target);
      }
    });
  });
  document.querySelectorAll(".reveal").forEach(el => watcher.observe(el));
}

// Collection filters
const filters = document.querySelectorAll("[data-filter]");
filters.forEach(button => {
  button.addEventListener("click", () => {
    filters.forEach(b => b.setAttribute("aria-pressed", String(b === button)));
    document.querySelectorAll(".work").forEach(work => {
      work.hidden = button.dataset.filter !== "all" && work.dataset.category !== button.dataset.filter;
      work.classList.add("visible");
    });
  });
});

// Artwork viewer
const box = document.querySelector(".lightbox");
if (box) {
  document.querySelectorAll(".frame").forEach(frame => {
    frame.addEventListener("click", () => {
      const img = frame.querySelector("img");
      box.querySelector("img").src = img.src;
      box.querySelector("img").alt = img.alt;
      box.querySelector("h3").textContent = frame.dataset.title;
      box.querySelector(".meta").textContent = frame.dataset.meta;
      box.querySelector(".note").textContent = frame.dataset.note;
      box.showModal();
    });
  });
}
