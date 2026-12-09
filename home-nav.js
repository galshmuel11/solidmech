function initializeHomeNavigation() {
  const header = document.querySelector(".masthead");
  const navigation = document.querySelector("#main-nav");
  const menuButton = header.querySelector(".menu-toggle");
  const links = Array.from(navigation.querySelectorAll('a[href^="#"]'));
  const sections = links.map(link => document.getElementById(link.hash.slice(1)));
  let currentLink = navigation.querySelector("[aria-current]");
  let requestedHash = window.location.hash;
  let anchorOffset = 0;
  let frame = 0;

  function updateCurrentSection() {
    frame = 0;
    const boundary = anchorOffset + 2;
    let current = 0;
    for (let i = 1; i < sections.length; i++) {
      if (sections[i].getBoundingClientRect().top <= boundary) current = i;
    }

    const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    if (atBottom) {
      // The last few anchors can share a scroll position on a tall screen.
      const requested = links.findIndex(link => link.hash === requestedHash);
      const visibleTarget = requested >= 0 && sections[requested].getBoundingClientRect().top >= anchorOffset - 2;
      current = visibleTarget ? requested : sections.length - 1;
    }
    if (currentLink !== links[current]) {
      currentLink?.removeAttribute("aria-current");
      currentLink = links[current];
      currentLink.setAttribute("aria-current", "location");
    }
  }

  function scheduleUpdate() {
    if (!frame) frame = window.requestAnimationFrame(updateCurrentSection);
  }

  function measureHeader() {
    if (menuButton.getAttribute("aria-expanded") !== "true") {
      anchorOffset = Math.ceil(header.getBoundingClientRect().height);
      document.documentElement.style.setProperty("--home-anchor-offset", anchorOffset + "px");
    }
    scheduleUpdate();
  }

  function clearRequestedHash() {
    if (requestedHash) {
      requestedHash = "";
      scheduleUpdate();
    }
  }

  document.body.classList.add("has-section-nav");
  measureHeader();
  navigation.addEventListener("click", event => {
    const link = event.target.closest('a[href^="#"]');
    if (link && !event.defaultPrevented && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
      requestedHash = link.hash;
      scheduleUpdate();
    }
  });
  window.addEventListener("hashchange", () => {
    requestedHash = window.location.hash;
    scheduleUpdate();
  });
  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", measureHeader);
  window.addEventListener("pageshow", measureHeader);
  window.addEventListener("wheel", clearRequestedHash, { passive: true });
  window.addEventListener("touchmove", clearRequestedHash, { passive: true });
  window.addEventListener("pointerdown", event => {
    if (event.clientX >= document.documentElement.clientWidth) clearRequestedHash();
  });
  window.addEventListener("keydown", event => {
    if (event.key === " " && event.target.closest("button, input, select, textarea")) return;
    if (["PageUp", "PageDown", "Home", "End", "ArrowUp", "ArrowDown", " "].includes(event.key)) clearRequestedHash();
  });
  if ("ResizeObserver" in window) new ResizeObserver(measureHeader).observe(header);
}

initializeHomeNavigation();
