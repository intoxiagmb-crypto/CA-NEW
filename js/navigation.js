/* Accessible desktop dropdown and mobile navigation. */
(() => {
  const menuButton = document.querySelector(".menu-toggle");
  const navigation = document.querySelector("#main-nav");
  const serviceButton = document.querySelector(".nav-services > button");
  const serviceMenu = document.querySelector("#service-menu");
  const mobile = window.matchMedia("(max-width: 1200px)");

  function setServices(open) {
    serviceButton?.setAttribute("aria-expanded", String(open));
    if (serviceMenu) serviceMenu.hidden = !open;
  }
  function setNavigation(open, restoreFocus = false) {
    navigation?.classList.toggle("is-open", open);
    menuButton?.setAttribute("aria-expanded", String(open));
    menuButton?.setAttribute(
      "aria-label",
      open ? "Close navigation" : "Open navigation",
    );
    document.body.classList.toggle("navigation-open", open);
    if (!open) setServices(false);
    if (restoreFocus) menuButton?.focus();
  }
  menuButton?.addEventListener("click", () => {
    setNavigation(menuButton.getAttribute("aria-expanded") !== "true");
  });
  serviceButton?.addEventListener("click", () => {
    setServices(serviceButton.getAttribute("aria-expanded") !== "true");
  });
  serviceButton?.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setServices(true);
      serviceMenu?.querySelector("a")?.focus();
    }
  });
  document.addEventListener("click", (event) => {
    if (!event.target.closest(".nav-services")) setServices(false);
    if (!event.target.closest(".header")) setNavigation(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (serviceButton?.getAttribute("aria-expanded") === "true") {
        setServices(false);
        serviceButton.focus();
      } else if (navigation?.classList.contains("is-open")) {
        setNavigation(false, true);
      }
    }
    if (event.key !== "Tab" || !navigation?.classList.contains("is-open"))
      return;
    const focusable = [
      menuButton,
      ...navigation.querySelectorAll("a,button"),
    ].filter((element) => element && element.getClientRects().length);
    const first = focusable[0];
    const last = focusable.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
  navigation?.addEventListener("click", (event) => {
    if (event.target.closest("a")) setNavigation(false);
  });
  mobile.addEventListener("change", () => setNavigation(false));
  window.addEventListener("resize", () => {
    if (menuButton && getComputedStyle(menuButton).display === "none")
      setNavigation(false);
  });
})();
