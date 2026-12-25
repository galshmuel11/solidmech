const filter = document.querySelector(".publication-filter");
const topic = filter.querySelector("select");
const years = document.querySelectorAll(".publication-year");

function filterPublications() {
  let count = 0;
  for (const year of years) {
    const before = count;
    for (const entry of year.querySelectorAll(".publication-list > li")) {
      entry.hidden = Boolean(topic.value) && !entry.dataset.topics?.split(" ").includes(topic.value);
      if (!entry.hidden) count++;
    }
    year.hidden = count === before;
    const anchor = year.getAttribute("aria-labelledby");
    document.querySelector(`.publication-years a[href="#${anchor}"]`).hidden = year.hidden;
  }
  filter.querySelector("output").textContent = count === 1 ? "1 publication" : count + " publications";
}

// A link from a project or the browser history can target a filtered-out paper.
function showLinkedPublication() {
  const target = document.querySelector(".bibliography :target");
  if (!target?.closest("[hidden]")) return;
  topic.value = "";
  filterPublications();
  target.scrollIntoView();
}

topic.addEventListener("change", filterPublications);
window.addEventListener("hashchange", showLinkedPublication);
window.addEventListener("pageshow", () => {
  filterPublications();
  showLinkedPublication();
});
filterPublications();
filter.hidden = false;
