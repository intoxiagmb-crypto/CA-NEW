(() => {
  const toolbar = document.querySelector(".insight-tools");
  if (!toolbar) return;
  const section = toolbar.parentElement;
  const cards = [...section.querySelectorAll(".insight-card")];
  const buttons = [...toolbar.querySelectorAll(".filter-tabs button")];
  const search = toolbar.querySelector("input");
  const status = section.querySelector("[aria-live]");
  let category = "All insights";
  const empty = document.createElement("div");
  empty.className = "empty-state";
  empty.hidden = true;
  empty.innerHTML =
    '<h2>No insights found.</h2><p>Try a different search or category.</p><button type="button" class="button outline">Clear filters</button>';
  section.querySelector(".insight-grid").after(empty);

  function filter() {
    const term = search.value.trim().toLocaleLowerCase();
    cards.forEach((card) => {
      const cardCategory = card
        .querySelector(".insight-image span")
        .textContent.trim();
      card.hidden =
        (category !== "All insights" && category !== cardCategory) ||
        !card.textContent.toLocaleLowerCase().includes(term);
    });
    buttons.forEach((button) => {
      const active = button.textContent.trim() === category;
      button.classList.toggle("selected", active);
      button.setAttribute("aria-pressed", String(active));
    });
    const count = cards.filter((card) => !card.hidden).length;
    if (status)
      status.textContent = `${count} ${count === 1 ? "article" : "articles"} found`;
    empty.hidden = count !== 0;
  }
  buttons.forEach((button) =>
    button.addEventListener("click", () => {
      category = button.textContent.trim();
      filter();
    }),
  );
  search.addEventListener("input", filter);
  empty.querySelector("button").addEventListener("click", () => {
    category = "All insights";
    search.value = "";
    filter();
    search.focus();
  });
})();
