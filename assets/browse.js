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
const home = directories[0].href;
const previewSize = 24;
let expanded = false;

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
  if (tag) url.hash = encodeURIComponent(tag);
  return url;
}

function render() {
  const { topic, subtopic, tag } = selection();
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
}

browser.addEventListener('click', (event) => {
  const link = event.target.closest('a[data-directory], a[data-tag], a[data-clear-tag]');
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

window.addEventListener('popstate', render);
window.addEventListener('hashchange', render);
render();
