function initializeAbstracts() {
  if (!CSS.supports("-webkit-line-clamp", "3")) return;

  for (const abstract of document.querySelectorAll("#research-highlights .abstract")) {
    const title = abstract.closest("article").querySelector("h3");
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "abstract-toggle";
    toggle.id = abstract.id + "-toggle";
    toggle.setAttribute("aria-controls", abstract.id);
    toggle.setAttribute("aria-labelledby", toggle.id + " " + title.id);

    function setExpanded(expanded) {
      abstract.classList.toggle("is-collapsed", !expanded);
      toggle.setAttribute("aria-expanded", String(expanded));
      toggle.textContent = expanded ? "Show less" : "Read more";
    }

    toggle.addEventListener("click", () => {
      const expand = toggle.getAttribute("aria-expanded") === "false";
      setExpanded(expand);
      // A long abstract can put the collapsed preview above the mobile viewport.
      if (!expand) abstract.scrollIntoView({ block: "nearest", behavior: "instant" });
    });
    setExpanded(false);
    abstract.after(toggle);
  }
}

initializeAbstracts();
