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
