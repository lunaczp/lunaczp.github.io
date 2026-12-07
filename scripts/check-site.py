import json
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit
from xml.etree import ElementTree


class SitePage(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
        self.has_indexable_body = False
        self.active_tags = []

    def handle_starttag(self, tag, attributes):
        attributes = dict(attributes)
        self.has_indexable_body |= 'data-pagefind-body' in attributes
        if tag in {'script', 'iframe', 'object', 'form'}:
            self.active_tags.append((tag, attributes.get('src')))
        for attribute in ('href', 'src'):
            if attribute in attributes and attributes[attribute]:
                self.links.append((tag, attributes[attribute]))


def parse(file):
    page = SitePage()
    page.feed(file.read_text(encoding='utf-8'))
    return page


root = Path('_site')
for entry in ('index.html', 'blog/index.html', 'tags/index.html', 'search/index.html', 'feed.xml', 'pagefind/pagefind.js', 'pagefind/pagefind-ui.js'):
    assert (root / entry).is_file(), entry
ElementTree.parse(root / 'feed.xml')
source = {file.stem for file in Path('_articles').glob('*.md')}
articles = {file.parent.name: file for file in root.glob('blog/*/index.html')}
assert source and set(articles) == source, 'Mismatch between Markdown and generated articles'
listed = {url.split('/')[2] for _, url in parse(root / 'blog/index.html').links if url.startswith('/blog/') and len(url.split('/')) == 4}
assert listed == source, 'Missing articles in the timeline'
entry = json.loads((root / 'pagefind/pagefind-entry.json').read_text())
assert entry['languages']['zh-cn']['page_count'] == len(articles), 'Mismatch between articles and indexed pages'
for slug, file in articles.items():
    page = parse(file)
    assert page.has_indexable_body, file
    assert all(pair == ('script', 'https://giscus.app/client.js') for pair in page.active_tags), f'Unexpected active content in {file}'
    for tag, link in page.links:
        url = urlsplit(urljoin(f'/blog/{slug}/', link))
        if url.scheme or url.netloc or not url.path.startswith(('/blog/', '/assets/', '/media/')):
            continue
        target = root / unquote(url.path).lstrip('/')
        assert target.is_file() or (target / 'index.html').is_file(), f'Broken link: {file}: {link}'
print(f'Validated {len(articles)} articles, timeline, RSS, internal links and Chinese full-text index')
