#!/usr/bin/env python3
"""Point the shared menu and footer on the older pages at the rebuilt hubs.

usage: python3 .github/scripts/relink-rebuilt-hubs.py [--write]

Only link targets inside <div id="ax-navigation"> and <footer class="ax-footer">
change, plus three added footer links. Idempotent. Without --write it only counts.
Left alone on purpose: /contact.html, /send-plans.html (lead path) and the legal links.
"""
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
# Pages whose primary-URL status is frozen in .github/seo/url-primaries.json.
SKIP = {"commercial-glazier-near-me-west-palm-beach/index.html", "impact-windows-palm-beach.html"}

MENU = {
    "/portfolio.html": "/projects/",
    "/services.html": "/systems/",
    "/about.html": "/about/",
    "/qualifications.html": "/qualifications/",
}
# The menu's Resources item stays on /resources.html: that page is the only link path to
# ten older guides. The footer's "Technical resources" goes to the rebuilt /resources/.
FOOTER = {
    "/portfolio.html": "/projects/",
    "/about.html": "/about/",
    "/qualifications.html": "/qualifications/",
    "/resources.html": "/resources/",
    "/atlantic-fields-golf-house.html": "/projects/atlantic-fields/",
    "/case-study-gulfside-twelve.html": "/projects/gulfside-twelve/",
    "/eau-palm-beach-resort.html": "/projects/eau-palm-beach-resort-spa/",
    "/cudjoe-key-fire-station.html": "/projects/cudjoe-key-fire-station-11/",
    "/case-study-haines-city-eoc.html": "/projects/haines-city-eoc/",
}
ANCHOR = '<a href="/government-public-sector-glazing.html">Government &amp; public sector</a>'
ADDED = ('<a href="/federal/">Federal Division</a>'
         '<a href="/private/">Private Division</a>'
         '<a href="/materials/">Materials only</a>')
BLOCKS = (
    (re.compile(r'<div id="ax-navigation".*?</nav>', re.S), MENU),
    (re.compile(r'<footer class="ax-footer">.*?</footer>', re.S), FOOTER),
)

for target in set(MENU.values()) | set(FOOTER.values()) | {"/federal/", "/private/", "/materials/"}:
    assert (ROOT / target.strip("/") / "index.html").is_file(), f"link target missing: {target}"


def relink(text):
    for pattern, hrefs in BLOCKS:
        def swap(m, hrefs=hrefs):
            block = m.group(0)
            for old, new in hrefs.items():
                block = block.replace(f'href="{old}"', f'href="{new}"')
            if block.startswith("<footer") and ANCHOR in block and ADDED not in block:
                block = block.replace(ANCHOR, ANCHOR + ADDED)
            return block
        text = pattern.sub(swap, text)
    return text


changed = seen = 0
for path in sorted(ROOT.rglob("*.html")):
    rel = path.relative_to(ROOT).as_posix()
    if rel.startswith((".", "_")) or "node_modules" in rel or rel in SKIP:
        continue
    old = path.read_bytes().decode("utf-8")  # bytes keep line endings as they are
    if 'id="ax-navigation"' not in old and 'class="ax-footer"' not in old:
        continue
    seen += 1
    new = relink(old)
    assert relink(new) == new, f"not idempotent: {rel}"
    if new != old:
        changed += 1
        if "--write" in sys.argv:
            path.write_bytes(new.encode("utf-8"))
print(f"pages with the shared menu or footer: {seen}; {'changed' if '--write' in sys.argv else 'would change'}: {changed}")
