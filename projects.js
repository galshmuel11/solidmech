function openLinkedProject() {
  const target = document.getElementById(window.location.hash.slice(1));
  if (target?.matches("details.grant")) target.open = true;
}

openLinkedProject();
window.addEventListener("hashchange", openLinkedProject);
