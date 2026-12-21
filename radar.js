(() => {
  const hub = document.querySelector('[data-radar]');
  if (!hub) return;
  const controls = hub.querySelector('[data-radar-filters]');
  const company = hub.querySelector('#radar-company');
  const category = hub.querySelector('#radar-category');
  const cards = Array.from(hub.querySelectorAll('[data-radar-card]'));
  const status = hub.querySelector('[data-radar-status]');
  const empty = hub.querySelector('[data-radar-empty]');
  const reset = hub.querySelector('[data-radar-reset]');
  function apply() {
    let visible = 0;
    cards.forEach(card => {
      const match = (!company.value || company.value === card.dataset.company) &&
        (!category.value || category.value === card.dataset.category);
      card.hidden = !match;
      if (match) visible++;
    });
    status.textContent = visible + ' dari ' + cards.length + ' update';
    empty.hidden = visible !== 0;
  }
  company.addEventListener('change', apply);
  category.addEventListener('change', apply);
  reset.addEventListener('click', () => {
    company.value = '';
    category.value = '';
    apply();
    company.focus();
  });
  controls.hidden = false;
  apply();
})();
