const menu = document.querySelector(".menu-toggle");
const nav = document.querySelector("#main-nav");
const compactHeader = window.matchMedia("(max-width: 960px)");

function setMenu(open) {
  menu.hidden = !compactHeader.matches;
  menu.setAttribute("aria-expanded", String(open));
  nav.hidden = compactHeader.matches && !open;
}

setMenu(false);
menu.addEventListener("click", () => setMenu(nav.hidden));
compactHeader.addEventListener("change", () => setMenu(false));
nav.addEventListener("click", () => setMenu(false));
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && compactHeader.matches && !nav.hidden) {
    setMenu(false);
    menu.focus();
  }
});

const carousel = document.querySelector(".hero");
if (carousel) initializeCarousel(carousel);

function initializeCarousel(hero) {
  const slides = [...hero.querySelectorAll(".feature-slide")];
  const selectors = [...hero.querySelectorAll(".selector")];
  const controls = hero.querySelector(".feature-controls");
  const motion = hero.querySelector(".motion-control");
  const caption = hero.querySelector(".media-caption");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const videos = [...hero.querySelectorAll("video")];
  const requested = new URLSearchParams(window.location.search).get("feature");
  let current = Math.max(0, slides.findIndex(slide => slide.id === "feature-" + requested));
  let playing = !reducedMotion.matches;
  let visible = true;
  let timeout;

  function syncPlayback() {
    window.clearTimeout(timeout);
    const running = playing && visible && !document.hidden;
    const label = playing ? "Pause slideshow" : "Play slideshow";
    motion.setAttribute("aria-label", label);
    motion.title = label;
    motion.classList.toggle("paused", !playing);
    const activeVideo = slides[current].querySelector("video");
    for (const video of videos) {
      if (running && video === activeVideo) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    }
    if (running) {
      const dwell = Number(slides[current].dataset.dwell || 7000);
      timeout = window.setTimeout(() => show((current + 1) % slides.length), dwell);
    }
  }

  function show(index) {
    current = index;
    slides.forEach((slide, position) => {
      const selected = position === current;
      slide.inert = !selected;
      slide.setAttribute("aria-hidden", String(!selected));
      slide.classList.toggle("active", selected);
      selectors[position].setAttribute("aria-pressed", String(selected));
    });
    caption.textContent = slides[current].dataset.caption;
    const video = slides[current].querySelector("video");
    if (playing && video?.readyState >= 1) video.currentTime = 0;
    syncPlayback();
  }

  selectors.forEach((button, index) => {
    button.addEventListener("click", () => show(index));
    button.addEventListener("keydown", event => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      let target = event.key === "Home" ? 0 : slides.length - 1;
      if (event.key.startsWith("Arrow")) {
        const direction = event.key === "ArrowRight" ? 1 : -1;
        target = (index + direction + slides.length) % slides.length;
      }
      selectors[target].focus();
      show(target);
    });
  });
  motion.addEventListener("click", () => {
    playing = !playing;
    syncPlayback();
  });
  hero.addEventListener("focusin", event => {
    if (event.target.closest(".feature-slide a")) {
      playing = false;
      syncPlayback();
    }
  });
  reducedMotion.addEventListener("change", () => {
    playing = !reducedMotion.matches;
    syncPlayback();
  });
  document.addEventListener("visibilitychange", syncPlayback);
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncPlayback();
    });
    observer.observe(hero);
  }
  controls.hidden = false;
  show(current);
}
