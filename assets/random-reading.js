async function enableRandomReading(section) {
  const list = section.querySelector('.article-list');
  const button = section.querySelector('button');
  let articles;
  try {
    const response = await fetch(section.dataset.readingIndex);
    if (!response.ok) return;
    articles = await response.json();
  } catch {
    return;
  }

  const size = Math.min(6, articles.length);
  if (!size) return;
  let previous = new Set();

  function showGroup() {
    const alternatives = articles.filter(article => !previous.has(article.url));
    const pool = alternatives.length >= size ? alternatives : [...articles];
    for (let i = 0; i < size; i++) {
      const pick = i + Math.floor(Math.random() * (pool.length - i));
      [pool[i], pool[pick]] = [pool[pick], pool[i]];
    }

    const selected = pool.slice(0, size);
    previous = new Set(selected.map(article => article.url));
    list.replaceChildren(...selected.map(article => {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = article.url;
      link.textContent = article.title;
      item.append(link);
      if (article.date) {
        const time = document.createElement('time');
        time.dateTime = article.date;
        time.textContent = article.date;
        item.append(time);
      }
      return item;
    }));
  }

  showGroup();
  button.hidden = articles.length <= size;
  button.addEventListener('click', showGroup);
}

enableRandomReading(document.querySelector('[data-reading-index]'));
