let searchTheme = determineComputedTheme();
const ninjaKeys = document.querySelector("ninja-keys");

if (searchTheme === "dark") {
  ninjaKeys.classList.add("dark");
} else {
  ninjaKeys.classList.remove("dark");
}

// Load the search module on first use instead of on every page load.
let searchModule;
const loadSearch = () => {
  searchModule ??= import(ninjaKeys.dataset.module).then(() => customElements.whenDefined("ninja-keys"));
  return searchModule;
};

const openSearchModal = () => {
  // collapse navbarNav if expanded on mobile
  const $navbarNav = $("#navbarNav");
  if ($navbarNav.hasClass("show")) {
    $navbarNav.collapse("hide");
  }
  loadSearch().then(() => ninjaKeys.open());
};

// Until the module is loaded, Ctrl/Cmd-K is handled here; after that ninja-keys handles it.
document.addEventListener("keydown", (event) => {
  if (searchModule || !(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "k") return;
  event.preventDefault();
  openSearchModal();
});

// Start loading when the pointer or focus reaches the search button, so it opens without delay.
const searchToggle = document.getElementById("search-toggle");
if (searchToggle) {
  searchToggle.addEventListener("pointerenter", loadSearch, { once: true });
  searchToggle.addEventListener("focus", loadSearch, { once: true });
}
