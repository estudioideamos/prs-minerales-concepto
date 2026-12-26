const search = document.querySelector('#search');
const category = document.querySelector('#category');
const results = document.querySelector('#results');
const normalize = (value) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

const materials = [...document.querySelectorAll('#cards .card')].map((card) => ({
  card,
  category: card.dataset.category,
  keywords: normalize(card.textContent + ' ' + (card.dataset.originAlias || '')),
}));

function filterCatalog() {
  const terms = normalize(search.value).trim().split(/\s+/);
  let visible = 0;
  for (const material of materials) {
    const matchesCategory = !category.value || category.value === material.category;
    const matchesTerms = terms.every((term) => material.keywords.includes(term));
    material.card.hidden = !matchesCategory || !matchesTerms;
    if (!material.card.hidden) visible++;
  }
  results.textContent = visible
    ? visible + ' de ' + materials.length + ' materiales'
    : 'No encontramos materiales para esa búsqueda.';
}

search.addEventListener('input', filterCatalog);
category.addEventListener('change', filterCatalog);
filterCatalog();
