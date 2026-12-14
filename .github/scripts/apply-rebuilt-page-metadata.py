#!/usr/bin/env python3
"""Write the titles and descriptions in .github/seo/rebuilt-page-metadata.json into the rebuilt pages.

usage: python3 .github/scripts/apply-rebuilt-page-metadata.py [--write]

Each page states its title and description four times (title tag, meta description,
Open Graph, JSON-LD). All four are set from the data file so they stay in step.
Nothing a visitor sees on the page changes. Idempotent.
"""
import html
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
DATA = json.loads((ROOT / ".github/seo/rebuilt-page-metadata.json").read_text(encoding="utf-8"))


def one(pattern, repl, text, what, rel):
    new, n = re.subn(pattern, lambda m: m.group(1) + repl + m.group(2), text, flags=re.S)
    assert n == 1, f"{rel}: expected one {what}, found {n}"
    return new


changed = 0
for url, page in DATA.items():
    rel = page["file"]
    title, desc = page["title"], page["description"]
    path = ROOT / rel
    old = path.read_bytes().decode("utf-8")
    head_end = old.index("</head>")
    head, rest = old[:head_end], old[head_end:]
    t_attr, d_attr = html.escape(title, quote=True), html.escape(desc, quote=True)
    # crawl-check counts a description as written in the HTML, so "&" counts as "&amp;".
    assert len(title) <= 60 and 80 <= len(d_attr) <= 155, f"{url}: title {len(title)}, description {len(d_attr)}"
    t_json, d_json = json.dumps(title, ensure_ascii=False)[1:-1], json.dumps(desc, ensure_ascii=False)[1:-1]
    head = one(r"(<title>).*?(</title>)", html.escape(title, quote=False), head, "title tag", rel)
    head = one(r'(<meta name="description" content=")[^"]*(")', d_attr, head, "meta description", rel)
    head = one(r'(<meta property="og:title" content=")[^"]*(")', t_attr, head, "og:title", rel)
    head = one(r'(<meta property="og:description" content=")[^"]*(")', d_attr, head, "og:description", rel)
    # The page's own JSON-LD node is the first one in the head; its name and description come first.
    head = one(r'(<script type="application/ld\+json">\{"@context": "https://schema.org", "@type": "[A-Za-z]+", "name": ")(?:[^"\\]|\\.)*(")', t_json, head, "JSON-LD name", rel)
    head = one(r'(<script type="application/ld\+json">\{"@context": "https://schema.org", "@type": "[A-Za-z]+", "name": "(?:[^"\\]|\\.)*", "description": ")(?:[^"\\]|\\.)*(")', d_json, head, "JSON-LD description", rel)
    new = head + rest
    if new != old:
        changed += 1
        if "--write" in sys.argv:
            path.write_bytes(new.encode("utf-8"))
print(f"pages in the data file: {len(DATA)}; {'changed' if '--write' in sys.argv else 'would change'}: {changed}")
