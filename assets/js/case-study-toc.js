// Case-study pages: mark the contents-list link of the section being read (_includes/cs/toc.liquid).
(() => {
  const links = [...document.querySelectorAll(".cs-toc a[href^='#']")];
  const sections = links.map((a) => document.getElementById(a.hash.slice(1))).filter(Boolean);
  if (!sections.length) return;

  const setCurrent = (id) => {
    for (const a of links) {
      const on = a.hash === `#${id}`;
      a.classList.toggle("is-current", on);
      if (on) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    }
  };

  // The current section is the last one whose top has passed a line a third of the way down the screen.
  const update = () => {
    const line = window.innerHeight / 3;
    let current = null;
    for (const s of sections) if (s.getBoundingClientRect().top <= line) current = s.id;
    // A short last section may never reach the line; at the bottom of the page, it is the one being read.
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    if (atBottom) current = sections[sections.length - 1].id;
    setCurrent(current);
  };

  let queued = false;
  const onScroll = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      update();
    });
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  update();
})();
