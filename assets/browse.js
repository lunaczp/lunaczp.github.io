const browser = document.querySelector('[data-browser]');
const directoryToggle = browser.querySelector('[data-toggle-directory]');
const directories = [...browser.querySelectorAll('[data-directory]')];
const tags = [...browser.querySelectorAll('[data-tag]')];
const notes = [...browser.querySelectorAll('[data-note]')].map((element) => ({
  element,
  topic: element.dataset.topic,
  subtopic: element.dataset.subtopic,
  tags: JSON.parse(element.dataset.tags),
}));
const expand = browser.querySelector('[data-expand]');
const clearTag = browser.querySelector('[data-clear-tag]');
const results = browser.querySelector('[data-results]');
const searchForm = document.querySelector('[data-search-form]');
const searchInput = searchForm.elements.q;
const clearSearch = searchForm.querySelector('[data-clear-search]');
const catalog = browser.querySelector('[data-catalog]');
const searchResults = browser.querySelector('[data-search-results]');
const searchScope = browser.querySelector('[data-search-scope]');
const clearSearchTag = browser.querySelector('[data-clear-search-tag]');
const searchInstance = window.PagefindComponents?.getInstanceManager().getInstance('default');
const home = directories[0].href;
const previewSize = 24;
let expanded = false;
let searchTimer;
let lastSearch;

function inDirectory(note, { topic, subtopic }) {
  return (!topic || note.topic === topic) && (!subtopic || note.subtopic === subtopic);
}

function selection() {
  const url = new URL(location.href);
  const topic = url.searchParams.get('topic') || '';
  const subtopic = url.searchParams.get('subtopic') || '';
  const directory = directories.find(({ dataset }) => dataset.topic === topic && dataset.subtopic === subtopic)
    || directories.find(({ dataset }) => dataset.topic === topic && !dataset.subtopic)
    || directories[0];
  let tag = '';
  try {
    tag = decodeURIComponent(url.hash.slice(1));
  } catch {
    // Ignore malformed tag links.
  }
  return { topic: directory.dataset.topic, subtopic: directory.dataset.subtopic, tag };
}

function filterUrl({ topic, subtopic, tag }) {
  const url = new URL(home);
  if (topic) url.searchParams.set('topic', topic);
  if (subtopic) url.searchParams.set('subtopic', subtopic);
  const query = searchInput.value.trim();
  if (query) url.searchParams.set('q', query);
  if (tag) url.hash = encodeURIComponent(tag);
  return url;
}

function renderSearch({ topic, subtopic, tag, query }) {
  catalog.hidden = Boolean(query);
  searchResults.hidden = !query;
  clearSearch.hidden = !query;
  clearSearchTag.hidden = !tag;
  clearSearchTag.href = filterUrl({ topic, subtopic });
  const scope = [topic, subtopic, tag && `#${tag}`].filter(Boolean);
  searchScope.textContent = scope.join(' · ');
  searchScope.hidden = !scope.length;

  const filters = {};
  if (topic) filters['分类'] = [topic];
  if (subtopic) filters['子目录'] = [subtopic];
  if (tag) filters['标签'] = [tag];
  const key = JSON.stringify(query ? [query, filters] : []);
  if (key === lastSearch) return;
  lastSearch = key;
  clearTimeout(searchTimer);
  if (query) {
    searchTimer = setTimeout(() => searchInstance?.triggerSearchWithFilters(query, filters), 250);
  }
}

function render() {
  const { topic, subtopic, tag } = selection();
  const query = new URL(location.href).searchParams.get('q')?.trim() || '';
  if (searchInput.value.trim() !== query) searchInput.value = query;
  const scope = notes.filter((note) => inDirectory(note, { topic, subtopic }));
  const counts = new Map();
  for (const note of scope) {
    for (const label of note.tags) counts.set(label, (counts.get(label) || 0) + 1);
  }

  const activeTag = counts.has(tag) ? tag : '';
  const ranked = tags.filter((link) => counts.has(link.dataset.tag))
    .sort((a, b) => counts.get(b.dataset.tag) - counts.get(a.dataset.tag));
  const visible = new Set(expanded ? ranked : ranked.slice(0, previewSize));
  for (const link of tags) {
    const label = link.dataset.tag;
    const count = counts.get(label) || 0;
    const active = activeTag === label;
    link.parentElement.hidden = !visible.has(link) && !active;
    link.style.setProperty('--tag-count', count);
    link.querySelector('small').textContent = count;
    link.setAttribute('aria-label', `${label}，${count} 篇`);
    if (active) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
    link.href = filterUrl({ topic, subtopic, tag: active ? '' : label });
  }
  expand.hidden = ranked.length <= previewSize;
  expand.textContent = expanded ? '收起标签' : `查看全部 ${ranked.length} 个标签`;
  expand.setAttribute('aria-expanded', expanded);

  for (const link of directories) {
    const { topic: directoryTopic, subtopic: directorySubtopic } = link.dataset;
    const directory = { topic: directoryTopic, subtopic: directorySubtopic };
    if (directory.topic === topic && directory.subtopic === subtopic) {
      link.setAttribute('aria-current', 'true');
      const group = link.closest('details');
      if (group) group.open = true;
    } else {
      link.removeAttribute('aria-current');
    }
    const keepsTag = activeTag && notes.some((note) => inDirectory(note, directory) && note.tags.includes(activeTag));
    link.href = filterUrl({ ...directory, tag: keepsTag ? activeTag : '' });
  }
  clearTag.hidden = !activeTag;
  clearTag.href = filterUrl({ topic, subtopic });

  let count = 0;
  for (const note of notes) {
    const matches = inDirectory(note, { topic, subtopic }) && (!activeTag || note.tags.includes(activeTag));
    note.element.hidden = !matches;
    if (matches) count += 1;
  }
  results.textContent = [...[topic, subtopic, activeTag && `#${activeTag}`].filter(Boolean), `${count} 篇文章`].join(' · ');
  renderSearch({ topic, subtopic, tag: activeTag, query });
}

browser.addEventListener('click', (event) => {
  const link = event.target.closest('a[data-directory], a[data-tag], a[data-clear-tag], a[data-clear-search-tag]');
  if (!link || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (link.href === location.href) return;
  if ('directory' in link.dataset) expanded = false;
  history.pushState(null, '', link.href);
  render();
});

directoryToggle.hidden = false;
directoryToggle.addEventListener('click', () => {
  directoryToggle.setAttribute('aria-expanded', directoryToggle.getAttribute('aria-expanded') === 'false');
});

expand.addEventListener('click', () => {
  expanded = !expanded;
  render();
});

function updateQuery() {
  const url = new URL(location.href);
  const query = searchInput.value.trim();
  if (query) url.searchParams.set('q', query);
  else url.searchParams.delete('q');
  history.replaceState(null, '', url);
  render();
}

function resetSearch() {
  searchInput.value = '';
  updateQuery();
  searchInput.focus();
}

searchForm.hidden = false;
if (!searchInstance) browser.querySelector('[data-search-fallback]').hidden = false;
searchInput.addEventListener('input', (event) => {
  if (!event.isComposing) updateQuery();
});
searchInput.addEventListener('compositionend', updateQuery);
searchInput.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !event.isComposing && searchInput.value) {
    event.preventDefault();
    resetSearch();
  }
});
searchForm.addEventListener('submit', (event) => {
  event.preventDefault();
  updateQuery();
});
clearSearch.addEventListener('click', resetSearch);

document.querySelector('[data-search-link]').addEventListener('click', (event) => {
  if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  searchInput.focus();
});
if (location.hash === '#site-search') searchInput.focus();

window.addEventListener('popstate', render);
window.addEventListener('hashchange', render);
render();
