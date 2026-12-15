#!/usr/bin/env python3
"""Give each project page's lead photo smaller copies for small screens.

usage: python3 .github/scripts/add-lead-photo-sizes.py [--write]

For the one image marked fetchpriority="high" on each projects/<slug>/index.html, writes
800 and 1200 pixel wide copies beside the original (needs cwebp) and adds srcset and sizes.
The original file and its src stay as they are. Idempotent.
"""
import pathlib
import re
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
WRITE = "--write" in sys.argv
IMG = re.compile(r'<img src="(\.\./photos/([a-z0-9-]+)\.webp)" width="(\d+)" height="(\d+)" fetchpriority="high"(?! srcset)')
# Up to 720px wide the photo box is taller than the photo (case.css), so the cover crop draws it about 1.3 times wider than the screen.
SIZES = "(max-width: 720px) 130vw, 100vw"
pages = made = 0
for page in sorted(ROOT.glob("projects/*/index.html")):
    old = page.read_bytes().decode("utf-8")
    hits = IMG.findall(old)
    if not hits:
        continue
    assert len(hits) == 1, f"{page}: expected one lead photo, found {len(hits)}"
    src, name, width, _ = hits[0]
    original = ROOT / "projects/photos" / f"{name}.webp"
    assert original.is_file(), original
    parts = []
    for w in (800, 1200):
        if w >= int(width):
            continue
        small = original.with_name(f"{name}-{w}.webp")
        if WRITE and not small.exists():
            subprocess.run(["cwebp", "-quiet", "-q", "80", "-resize", str(w), "0", str(original), "-o", str(small)], check=True)
            made += 1
        parts.append(f"../photos/{name}-{w}.webp {w}w")
    parts.append(f"{src} {width}w")
    new = IMG.sub(lambda m: m.group(0) + f' srcset="{", ".join(parts)}" sizes="{SIZES}"', old)
    pages += 1
    if WRITE:
        page.write_bytes(new.encode("utf-8"))
print(f"{'changed' if WRITE else 'would change'}: {pages} pages; new image files: {made}")
