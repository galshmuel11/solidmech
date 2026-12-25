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
initializeReveals();

function initializeReveals() {
  if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const observer = new IntersectionObserver(entries => {
    // Stagger only siblings entering together, even far down a long list.
    const counts = new Map();
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (target.classList.contains("reveal-item")) {
        const group = target.parentElement;
        const index = counts.get(group) || 0;
        counts.set(group, index + 1);
        target.style.setProperty("--reveal-delay", Math.min(index, 3) * 100 + "ms");
      }
      target.classList.remove("reveal-pending");
    }
  });

  const targets = document.querySelector("main").querySelectorAll(`
    .section-heading > h2, .research-section > h2, .project-group > :is(h2, h3),
    .article-body > h2, .publication-year > h2,
    :is(.stories, .home-briefs, .home-people, .home-gallery, .home-coverage, .home-contact, .home-papers) > *,
    .section-heading > a, .home-announcement, .grant, .pi-profile, .member-profile, .news-event,
    .announcement-list > li, .gallery-entry, .coverage-item, .contact-columns > section,
    .project-figure, .result-figure, .project-papers > li, .publication-list > li
  `);
  // If the script arrived late, leave already visible content alone.
  const painted = performance.getEntriesByName("first-contentful-paint").length > 0;
  const candidates = [...targets].filter(target => {
    if (!painted) return true;
    const { top, bottom } = target.getBoundingClientRect();
    return top >= window.innerHeight || bottom <= 0;
  });
  for (const target of candidates) {
    const heading = target.matches("h2, h3") && !target.childElementCount;
    if (heading) prepareHeading(target);
    target.classList.add(heading ? "reveal-words" : "reveal-item", "reveal-pending");
    observer.observe(target);
  }
}

function prepareHeading(heading) {
  const title = heading.textContent.trim();
  const words = title.split(/\s+/);
  heading.setAttribute("aria-label", title);
  heading.replaceChildren();
  words.forEach((word, index) => {
    const span = document.createElement("span");
    span.textContent = word;
    span.setAttribute("aria-hidden", "true");
    span.style.setProperty("--word-delay", 200 * index / Math.max(1, words.length - 1) + "ms");
    if (index) heading.append(" ");
    heading.append(span);
  });
}

function initializeCarousel(hero) {
  const slides = [...hero.querySelectorAll(".feature-slide")];
  const selectors = [...hero.querySelectorAll(".selector")];
  const controls = hero.querySelector(".feature-controls");
  const motion = hero.querySelector(".motion-control");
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
