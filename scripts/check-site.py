import json
import re
from collections import Counter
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
        self.canonical = None
        self.notes = Counter()
        self.directories = set()
        self.tags = set()
        self.giscus = None
        self.has_search_input = False

    def handle_starttag(self, tag, attributes):
        attributes = dict(attributes)
        self.has_indexable_body |= 'data-pagefind-body' in attributes
        self.has_search_input |= tag == 'input' and attributes.get('id') == 'site-search'
        if tag in {'script', 'iframe', 'object', 'form'}:
            self.active_tags.append((tag, attributes.get('src')))
        if tag == 'script' and attributes.get('src') == 'https://giscus.app/client.js':
            self.giscus = attributes
        if tag == 'link' and attributes.get('rel') == 'canonical':
            self.canonical = urlsplit(attributes['href']).path
        if 'data-note' in attributes:
            self.notes[attributes['data-topic'], attributes['data-subtopic']] += 1
            assert json.loads(attributes['data-tags'])
        if 'data-directory' in attributes:
            self.directories.add((attributes['data-topic'], attributes['data-subtopic']))
        if 'data-tag' in attributes:
            self.tags.add(attributes['data-tag'])
        for attribute in ('href', 'src'):
            if attribute in attributes and attributes[attribute]:
                self.links.append((tag, attributes[attribute]))


def parse(file):
    page = SitePage()
    page.feed(file.read_text(encoding='utf-8'))
    return page


root = Path('_site')
for entry in ('index.html', 'feed.xml', 'pagefind/pagefind.js',
              'pagefind/pagefind-component-ui.js', 'pagefind/pagefind-component-ui.css'):
    assert (root / entry).is_file(), entry
feed = ElementTree.parse(root / 'feed.xml')
articles = {}
home = parse(root / 'index.html')
for file in Path('_articles').glob('*.md'):
    metadata = file.read_text(encoding='utf-8').split('---\n', 2)[1]
    assert not re.search(r'^(source_url|source_path):', metadata, re.M), f'Private source metadata in {file}'
    permalink = re.search(r'^permalink: "?(/blog/\d{4}-\d{2}-\d{2}-[a-z0-9-]+/)"?$', metadata, re.M)
    assert permalink, f'Missing semantic article URL in {file}'
    url = permalink[1]
    assert url not in articles, f'Duplicate article URL {url}'
    articles[url] = root / url.lstrip('/') / 'index.html'
    page = parse(articles[url])
    assert page.has_indexable_body and page.canonical == url, url
    assert ('a', '/#site-search') in page.links, f'Missing homepage search link: {url}'
    assert page.active_tags == [('script', 'https://giscus.app/client.js')], url
    assert page.giscus['data-mapping'] == 'specific' and page.giscus['data-term'] == f'blog/{file.stem}/', url
    for tag, link in page.links:
        target_url = urlsplit(urljoin(url, link))
        if target_url.scheme or target_url.netloc:
            continue
        if target_url.path == '/' and target_url.fragment:
            assert unquote(target_url.fragment) in home.tags | {'site-search'}, f'Unknown homepage anchor: {url}: {link}'
        assert not target_url.path.startswith('/tags/'), f'Obsolete tag URL: {url}: {link}'
        if not target_url.path.startswith(('/blog/', '/assets/', '/media/')):
            continue
        target = root / unquote(target_url.path).lstrip('/')
        assert target.is_file() or (target / 'index.html').is_file(), f'Broken link: {url}: {link}'

assert articles
assert {f'/blog/{file.parent.name}/' for file in root.glob('blog/*/index.html')} == set(articles)
assert not (root / 'tags/index.html').exists()
assert not (root / 'blog/index.html').exists()
assert not (root / 'search/index.html').exists()

listed = [url for tag, url in home.links if tag == 'a' and url.startswith('/blog/')]
assert len(listed) == len(articles) and set(listed) == set(articles), 'Missing or duplicate articles on the homepage'
assert sum(home.notes.values()) == len(articles) and home.tags
assert home.directories == {('', '')} | {(topic, '') for topic, _ in home.notes} | set(home.notes)
assert all(topic and subtopic for topic, subtopic in home.notes)
assert any(tag == 'script' and src and urlsplit(src).path == '/assets/browse.js' for tag, src in home.active_tags)
assert ('script', '/pagefind/pagefind-component-ui.js') in home.active_tags
assert ('link', '/pagefind/pagefind-component-ui.css') in home.links
assert ('form', None) in home.active_tags and home.has_search_input

for link in feed.findall('.//{http://www.w3.org/2005/Atom}entry/{http://www.w3.org/2005/Atom}link'):
    assert urlsplit(link.attrib['href']).path in articles
entry = json.loads((root / 'pagefind/pagefind-entry.json').read_text())
assert entry['languages']['zh-cn']['page_count'] == len(articles), 'Mismatch between articles and indexed pages'
print(f'Validated {len(articles)} articles, homepage directories and tags, comments mapping, RSS, internal links and full-text index')
