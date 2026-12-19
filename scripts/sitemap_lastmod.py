#!/usr/bin/env python3
"""Update <lastmod> in sitemap.xml for the pages that actually changed in a push.

Usage: git diff --name-only <range> | python3 scripts/sitemap_lastmod.py YYYY-MM-DD

Only the <loc> entries whose page file changed get today's date; every other
lastmod is left alone, so the dates stay meaningful to crawlers.
"""
import re
import sys

def page_to_url(path: str) -> str | None:
    path = path.strip()
    if not path.endswith('.html'):
        return None
    if path.startswith('news/'):
        return None
    base = 'https://mufeedo-site.github.io/'
    if path == 'index.html':
        return base
    if path.endswith('/index.html'):
        return base + path[:-len('index.html')]
    return base + path

def main() -> int:
    if len(sys.argv) != 2:
        print('usage: sitemap_lastmod.py YYYY-MM-DD', file=sys.stderr)
        return 2
    today = sys.argv[1]
    changed = {u for u in (page_to_url(p) for p in sys.stdin) if u}
    if not changed:
        print('no html pages changed')
        return 0
    with open('sitemap.xml', encoding='utf-8') as fh:
        xml = fh.read()
    updated = []
    for url in sorted(changed):
        pattern = re.compile(r'(<loc>' + re.escape(url) + r'</loc>)(<lastmod>[^<]*</lastmod>)?')
        def repl(m: re.Match) -> str:
            return m.group(1) + '<lastmod>' + today + '</lastmod>'
        new_xml, n = pattern.subn(repl, xml, count=1)
        if n:
            xml = new_xml
            updated.append(url)
    with open('sitemap.xml', 'w', encoding='utf-8') as fh:
        fh.write(xml)
    print('updated lastmod for %d page(s):' % len(updated))
    for u in updated:
        print('  ' + u)
    return 0

if __name__ == '__main__':
    raise SystemExit(main())
