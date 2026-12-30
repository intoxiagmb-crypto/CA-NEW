/* Site interactions use native browser APIs only. */
(() => {
  const panels = [...document.querySelectorAll(".hero-panel")];
  function expandPanel(selected) {
    panels.forEach((panel) => {
      const active = panel === selected;
      panel.classList.toggle("expanded", active);
      panel
        .querySelector("button")
        ?.setAttribute("aria-expanded", String(active));
      const bottom = panel.querySelector(".panel-bottom");
      if (bottom) bottom.hidden = !active;
    });
  }
  panels.forEach((panel) => {
    panel
      .querySelector("button")
      ?.addEventListener("click", () => expandPanel(panel));
    panel.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "mouse") expandPanel(panel);
    });
  });

  document
    .querySelector(".service-finder")
    ?.addEventListener("submit", (event) => {
      event.preventDefault();
      const select = event.currentTarget.querySelector("select");
      if (select.reportValidity())
        window.location.assign(`/services/${select.value}.html`);
    });

  document.querySelectorAll(".expertise-browser").forEach((browser) => {
    const buttons = [...browser.querySelectorAll(".expertise-filters button")];
    const cards = [...browser.querySelectorAll(".expertise-card")];
    buttons.forEach((button, index) =>
      button.addEventListener("click", () => {
        const category = button.childNodes[0].textContent.trim();
        buttons.forEach((item) => {
          item.classList.toggle("selected", item === button);
          item.setAttribute("aria-pressed", String(item === button));
        });
        cards.forEach((card) => {
          card.hidden =
            index !== 0 &&
            card.querySelector(".expertise-category").textContent.trim() !==
              category;
        });
        const count = cards.filter((card) => !card.hidden).length;
        browser.querySelector(".expertise-count").innerHTML =
          `${String(count).padStart(2, "0")} areas of expertise <span aria-hidden="true">↙</span>`;
      }),
    );
  });

  document
    .querySelectorAll('button[aria-controls^="bio-"]')
    .forEach((button) => {
      button.addEventListener("click", () => {
        const content = document.getElementById(
          button.getAttribute("aria-controls"),
        );
        const open = button.getAttribute("aria-expanded") !== "true";
        button.setAttribute("aria-expanded", String(open));
        content.hidden = !open;
        button.childNodes[0].textContent = open ? "Read less " : "Read more ";
      });
    });

  document.querySelectorAll(".faq-section details").forEach((details) => {
    details.addEventListener("toggle", () => {
      const icon = details.querySelector("summary span");
      if (icon) icon.textContent = details.open ? "−" : "+";
    });
  });

  const topButton = document.querySelector(".back-to-top");
  const updateScroll = () => {
    if (topButton) topButton.hidden = window.scrollY < 600;
    document
      .querySelector(".header")
      ?.classList.toggle("is-scrolled", window.scrollY > 20);
  };
  window.addEventListener("scroll", updateScroll, { passive: true });
  updateScroll();
  topButton?.addEventListener("click", () =>
    window.scrollTo({
      top: 0,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    }),
  );

  const notice = document.querySelector(".cookie-notice");
  const storageKey = "vvk-cookie-choice";
  let preference = null;
  try {
    preference = localStorage.getItem(storageKey);
  } catch {
    /* Storage may be disabled. */
  }
  if (notice)
    notice.hidden = ["essential", "acknowledged"].includes(preference);
  document.querySelectorAll("[data-cookie-choice]").forEach((button) =>
    button.addEventListener("click", () => {
      try {
        localStorage.setItem(storageKey, button.dataset.cookieChoice);
      } catch {
        /* The notice still closes for this page. */
      }
      if (notice) notice.hidden = true;
    }),
  );
  document
    .querySelector("[data-reset-cookies]")
    ?.addEventListener("click", () => {
      try {
        localStorage.removeItem(storageKey);
      } catch {
        /* Storage may be disabled. */
      }
      if (notice) {
        notice.hidden = false;
        notice.querySelector("button")?.focus();
      }
    });
})();
