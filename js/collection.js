const collator = new Intl.Collator('uk-UA');

export function normalize(text) {
  return text.trim().toLocaleLowerCase('uk-UA');
}

export function matchesQuery(item, query) {
  const needle = normalize(query);
  if (needle === '') {
    return true;
  }
  return [item.title, ...item.specs].some((text) => normalize(text).includes(needle));
}

export function filterByQuery(items, query) {
  return items.filter((item) => matchesQuery(item, query));
}

export function filterByCategory(items, category) {
  return items.filter((item) => category === 'all' || item.category === category);
}

export function compareByTitle(a, b) {
  return collator.compare(a.title, b.title);
}

export function compareByPriceAsc(a, b) {
  return a.price - b.price;
}

export function compareByYearDesc(a, b) {
  return b.releaseYear - a.releaseYear;
}

export function compareByDateDesc(a, b) {
  return b.addedAt.localeCompare(a.addedAt);
}

const COMPARATORS = {
  'title-asc': compareByTitle,
  'price-asc': compareByPriceAsc,
  'price-desc': (a, b) => compareByPriceAsc(b, a),
  'year-desc': compareByYearDesc,
  'date-desc': compareByDateDesc,
};

export function getComparator(sortKey) {
  return COMPARATORS[sortKey] ?? compareByTitle;
}

export function applyFilters(items, state) {
  return filterByCategory(filterByQuery(items, state.query), state.category)
    .toSorted(getComparator(state.sort));
}