const materials = [
  ['Talco micro TA-325', 'Malla 325. Partícula laminar. Origen nacional.'],
  ['Talco micro TA-600', 'Malla 600. Partícula laminar. Origen nacional.'],
  ['Talco Mix 400', 'Malla 325. Mezcla de talco y pirofilita.'],
  ['Talco pirofilita micro SP-500', 'Malla 500. Partícula laminar. Origen nacional.'],
  ['Talco blanco Haicheng® Nº 1', 'Partícula laminar. Malla 325 y ultramicronizado a malla 1250. Origen China.'],
  ['Talco extra blanco indio', 'Partícula laminar. Mallas 325 y 400. Ultramicronizado a malla 1250. Origen India.'],
  ['Barita o baritina blanca (98 %)', 'Sulfato de bario natural extra blanco enriquecido por flotación. Malla 325. Origen China.'],
  ['Barita o baritina natural PQF-200', 'Malla 200. Origen nacional.'],
  ['Bentonita blanca expansible', 'Malla 325. Origen nacional.'],
  ['Bentonita sódica super expansible', 'Malla 325. Origen nacional.'],
  ['Blanco fijo (Blanc Fix)', 'Sulfato de bario precipitado. Malla 400. Origen China.'],
  ['Caolín calcinado ultramicronizado JY CK95', 'Malla 1250. Origen China.'],
  ['Carbonato de calcio precipitado', 'Pureza 99,5 %. Malla 400. Origen China.'],
  ['Carbonato de bario precipitado', 'Pureza 99,7 %. Malla 400. Origen China.'],
  ['Cuarzo molido', 'Distintos cortes de granulometría, desde malla 8 a 400 o volátil. Origen nacional.'],
  ['Arena molida', 'Cortes de granulometría en mallas 30/40, 40/48, 60/65 y 70/90.'],
  ['Antiespumantes', 'DQ-62: IBC de 850 kg, tambor de 170 kg y bidón de 17 kg. DQ-73: IBC y tambor de 170 kg y bidón de 17 kg. DQ-73 tiene mayor concentración y poder desespumante. Consultar por siliconados y opciones para otras industrias.', 'Aditivos'],
  ['Grafitos naturales', 'Distintas purezas y granulometrías. Origen China y Brasil.'],
  ['Mica blanca micronizada', 'Tipo muscovita (Muskovite). Malla 600. Origen China.'],
  ['Ferrites', 'Óxidos sintéticos de hierro en rojo, amarillo, negro, marrón, verde y azul. Malla 325. Origen China.', 'Pigmentos'],
  ['Óxidos de hierro naturales micronizados R02', 'Tipo rojo Málaga. Superfino® dispersable, micronizado a malla 800. Origen España.', 'Pigmentos'],
  ['Óxido de hierro micáceo', 'Micafer®. Origen España.', 'Pigmentos'],
  ['Óxido de magnesio', 'Magnesita calcinada. Malla 325. Origen Brasil.'],
  ['Óxidos de aluminio calcinados y tabulares', 'Mallas 150, 325 y 800. Origen EE. UU.'],
  ['Óxidos de zinc', 'Calidad farmacopea de Perú. Sello blanco industrial, sello rojo técnico y sello rojo industrial de origen nacional.'],
  ['Harina y arena de zirconio', 'Distintas granulometrías. Origen China.'],
  ['Fosfato de zinc', 'Malla 325. Origen nacional.', 'Aditivos'],
  ['Cromato de zinc', 'Malla 325. Origen nacional.', 'Aditivos'],
  ['Estearato de zinc', 'Origen China.', 'Aditivos'],
  ['Polvo de zinc sublimado', 'Malla 325. Origen nacional.'],
  ['Pigmento Litopon 29', 'Malla 325. Origen China.', 'Pigmentos'],
  ['Pigmento azul de ultramar U-456', 'Dispersable. Marca Nubiola®. Origen Colombia.', 'Pigmentos'],
  ['Pigmento verde de cromo', 'Dispersable. Origen China.', 'Pigmentos'],
  ['Verde de malaquita', 'Malla 325.', 'Pigmentos'],
  ['Trióxido de antimonio (ignífugo)', 'Malla 325. Origen Bolivia.', 'Aditivos'],
];
const search = document.querySelector('#search');
const category = document.querySelector('#category');
const cards = document.querySelector('#cards');
const results = document.querySelector('#results');
const normalize = (value) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
function renderCatalog() {
  const terms = normalize(search.value).trim().split(/\s+/);
  const visible = materials.filter(([name, description, group = 'Cargas minerales']) =>
    (!category.value || category.value === group) &&
    terms.every((word) => normalize([name, description, group].join(' ')).includes(word)));
  results.textContent = visible.length ? visible.length + ' de ' + materials.length + ' materiales' : 'No encontramos materiales para esa búsqueda.';
  const fragment = document.createDocumentFragment();
  for (const [name, description, group = 'Cargas minerales'] of visible) {
    const card = document.createElement('article');
    card.className = 'card';
    const type = document.createElement('p');
    type.className = 'card-category';
    type.textContent = group;
    const title = document.createElement('h3');
    title.textContent = name;
    const detail = document.createElement('p');
    detail.textContent = description;
    const contact = document.createElement('a');
    contact.href = 'https://wa.me/5491169913339?text=' + encodeURIComponent('Hola, quisiera consultar por ' + name + '.');
    contact.textContent = 'Consultar ↗';
    contact.setAttribute('aria-label', 'Consultar por ' + name);
    card.append(type, title, detail, contact);
    fragment.append(card);
  }
  cards.replaceChildren(fragment);
}
search.addEventListener('input', renderCatalog);
category.addEventListener('change', renderCatalog);
renderCatalog();
