/* Progressive enhancement: all content remains visible without JavaScript. */
(() => {
  if (
    matchMedia("(prefers-reduced-motion: reduce)").matches ||
    !("IntersectionObserver" in window)
  )
    return;
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-revealed");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.08 },
  );
  document
    .querySelectorAll(
      "main > .section, main > .consultation-cta, .industries-section",
    )
    .forEach((section) => {
      if (section.getBoundingClientRect().top < innerHeight) return;
      section.classList.add("reveal-on-scroll");
      observer.observe(section);
    });
})();
