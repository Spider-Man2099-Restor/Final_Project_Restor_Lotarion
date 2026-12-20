(() => {
  const page = document.querySelector(".home-page");
  if (!page || !("IntersectionObserver" in window)) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const revealTargets = Array.from(page.querySelectorAll(
    ".hero-copy, .hero-visual, .intro-grid > *, .section-heading, #home-products .product-card, .story-panel > *"
  ));
  if (!revealTargets.length) return;

  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-revealed");
      currentObserver.unobserve(entry.target);
    });
  }, {
    threshold: 0.12,
    rootMargin: "0px 0px -6% 0px"
  });

  revealTargets.forEach((element) => {
    element.setAttribute("data-reveal", "");
  });
  page.classList.add("has-scroll-reveal");

  revealTargets.forEach((element) => {
    const bounds = element.getBoundingClientRect();
    if (bounds.bottom > 0 && bounds.top < window.innerHeight) {
      element.classList.add("is-initial");
      return;
    }
    observer.observe(element);
  });
})();
