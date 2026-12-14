#!/usr/bin/env python3
"""Accessibility structure checks for priority buyer pages."""

from __future__ import annotations

import hashlib
import html
import re
import unittest
from pathlib import Path


REPO_ROOT = Path(__file__).resolve().parents[3]
PAGES = (
    "capabilities.html",
    "gc.html",
    "for-general-contractors.html",
)
LANDMARK_ONLY_PAGES = (
    "impact-windows-doors.html",
    "multi-slide-bifold-doors.html",
    "privacy-policy.html",
    "terms-of-use.html",
)
# Rebaselined 2026-09-09 (second pass). The CTA label was unified sitewide:
# "Send Us Plans for Bid" became "Send Us Plans" on these two pages, which moves
# hrefs and visible. 1,435 pages already used the short label.
#
# Rebaselined 2026-09-09. Four digests moved for two deliberate reasons:
#   head     impact-windows-doors.html and multi-slide-bifold-doors.html had a
#            twitter:title copied from another page. impact-windows-doors.html
#            was advertising itself to social as "Reviews | ACG Commercial
#            Glazing Contractor". Corrected to match each page's own title.
#   hrefs    privacy-policy.html and terms-of-use.html gained the Security link
#   visible  added beside Privacy and Terms in the sitewide footer.
# The contract is unchanged: these pages are landmark-only and may not drift
# without someone noticing. This drift was intended.
# Rebaselined 2026-09-09 (third pass). Only "hrefs" moved, on these two pages
# only, and only because the footer LinkedIn link was normalised from
# /company/american-commercial-glass-inc (a 301) to /company/acglass (the 200).
# The site carried three LinkedIn company URLs, one of them a 404, which split
# the entity. head, jsonld, scripts and visible are byte-identical, which is the
# evidence that nothing but the href changed.
# 2026-09-21: refresh only two href hashes for shipped commit 63d46e78e,
# which consolidated WPB/Tampa links onto existing storefront keeper URLs.
# Other fingerprints and all accessibility assertions remain unchanged.
# 2026-09-24: head/jsonld/scripts rebaselined after the reviews-template leak
# was removed from og:description, twitter:description, and BreadcrumbList.
# Visible text on impact-windows-doors.html already moved in the HVHZ county
# pass; this pin matches that body. hrefs are unchanged.
# 2026-09-28: multi-slide-bifold-doors.html "hrefs" only, for #225 (efce010a5).
# Its featured-case card now links the live Ocean Prime keeper
# /ocean-prime-ft-lauderdale.html instead of the noindex /projects/ alias.
# That single href is the whole diff; head, jsonld, scripts and visible are
# unchanged, which is the evidence nothing else moved.
# 2026-10-01: head/scripts/hrefs/visible rebaselined for the sitewide architectural chrome
# (new header, menu and footer; css/acg-arch-chrome.css + js/acg-arch-chrome.js). Verified
# byte-identical outside the replaced header/footer and the two include tags; jsonld unchanged.
# 2026-11-22: rebaselined for the site-wide ownership wording update. Only the changed digests were replaced; counts and all other fragments are unchanged.
# visible fingerprints rebaselined on the 2026-11-29 trust audit (Connor, ~/acg/seo-audit-2026-11-29/AUDIT.md): the footer
# "Not affiliated with AGC Inc or ACG Glass & Metals" line now appears on About and Contact only,
# and the "Luxury Residential" / "Post-Hurricane Rebuilds" market pills were removed (commercial-only, no service work).
# head, jsonld, scripts and hrefs are unchanged (checked before rebaselining).
LANDMARK_ONLY_FINGERPRINTS = {
    "impact-windows-doors.html": {
        # hrefs and visible rebaselined 2026-12-14 (menu and footer relink to the rebuilt hubs): only link targets in the shared menu and footer changed, plus three added footer links; every other fingerprint is unchanged (verified against 0dd57120e).
        # head rebaselined 2026-10-01 (interior redesign): legacy stylesheet links and <style>
        # blocks swapped for acg-arch-interior.css; head is otherwise identical (verified by
        # stripping stylesheet links/style blocks from both versions). Other digests unchanged.
        # head/scripts rebaselined 2026-10-10: blocking interior CSS moved behind a small
        # critical sheet; the full sheet loads on window load. jsonld/hrefs/visible unchanged.
        # head/scripts rebaselined 2026-10-11: cache-bust and apply the full sheet on the
        # second frame after load. jsonld/hrefs/visible unchanged.
        # 2026-10-21: rebaselined for #380, already on main. Title, description, and
        # WebPage name now say commercial hurricane glass. A body section and a
        # /send-plans.html link were added, and the Haines City card dropped "HVHZ".
        # Non-JSON-LD scripts are unchanged; the scripts digest moves because it
        # includes the JSON-LD script blocks.
        "head": "e1f3833433e925d584276eb1bef8ac4a8d5b985346c73da731f23d4d581b1c64",
        "jsonld": "9cca91a3813350532d7b76d649816e1cf67bbe4641520c37b42c0cbc5a700da8",
        "scripts": "af714a7ef64cc8095c1c6a822919f96a91822196c22778d1edd16508358f8f2f",
        # Rebaselined 2026-09-03 after batch-2 RFQ primary moved to /send-plans.html.
        # hrefs rebaselined 2026-10-21 with the #380 /send-plans.html link above.
        # hrefs rebaselined 2026-10-26: footer Gulfside Twelve link now points at
        # /case-study-gulfside-twelve.html. head, jsonld, scripts, visible unchanged.
        "hrefs": "fa10698c4785ce2f1bb12b76207f03e4c566192749e40260ce74a803dc7ed15c",
        # visible rebaselined 2026-10-01: sitewide footer line "Led by Rielly Walsh, CEO and majority owner." added; nothing else changed.
        # visible rebaselined 2026-10-02: footer WBENC line now "WBENC-certified" (Connor confirmed certification).
        # visible rebaselined 2026-10-21 with the #380 hurricane-glass section and Haines City wording.
        # visible rebaselined 2026-10-26: H2 "Authorized on the impact windows & doors"
        # became "Installed on the ...". head, jsonld, scripts, and hrefs unchanged.
        # 2026-12-14: trust-audit branch carried onto the rebuilt site. This value reflects both the 2026-11-29 trust-fix text change and the 2026-12-14 menu and footer relink; no other fragment moved.
        "visible": "987e522b36ffe4b4786114e8a9b4bede134943d65b3db7b0212a4a6f642d3ebb",
    },
    "multi-slide-bifold-doors.html": {
        # hrefs and visible rebaselined 2026-12-14 (menu and footer relink to the rebuilt hubs): only link targets in the shared menu and footer changed, plus three added footer links; every other fingerprint is unchanged (verified against 0dd57120e).
        # Rebaselined 2026-08-27 (second pass, first-party authorization sweep):
        # "Authorized Euro-Wall ..." removed from the Service JSON-LD
        # description in <head>, the "Authorized on the ..." H2 became
        # "Installed on the ...", and "installed by an authorized Florida
        # installer" became "installed by a Florida commercial installer".
        # head/jsonld/scripts move because the edited JSON-LD block lives in
        # <head>. hrefs/visible moved again 2026-09-03 when the RFQ primary
        # went to /send-plans.html.
        # Digests recomputed with this module's own _fingerprints() helper.
        # head rebaselined 2026-10-01 (interior redesign): legacy stylesheet links and <style>
        # blocks swapped for acg-arch-interior.css; head is otherwise identical (verified by
        # stripping stylesheet links/style blocks from both versions). Other digests unchanged.
        # head/scripts rebaselined 2026-10-10: critical sheet plus deferred interior CSS.
        # head/scripts rebaselined 2026-10-11: cache-bust and second-frame interior apply.
        "head": "0acc101388e798dca1c12676f3fe42c5bd6a65a2cfdad4f9eb614cb327107808",
        "jsonld": "ad79a685eece44118a1212057a51bb2d3ac0224561f209e3672e234bccb7e2a7",
        "scripts": "de9b739ecd4243355a973ac3bda14a16934bf388d7e92b9c642dbb5376ce9533",
        # Rebaselined 2026-09-03 after batch-2 RFQ primary moved to /send-plans.html.
        # Visible digest updated 2026-09-03 when the Ocean Prime featured card
        # was pulled back to one Euro-Wall door/opening.
        # hrefs rebaselined 2026-10-21 for #380: the existing "Euro-Wall systems"
        # words are now a link to /euro-wall.html. head, jsonld, scripts, and
        # visible are unchanged.
        # hrefs rebaselined 2026-10-26: footer Gulfside Twelve link now points at
        # /case-study-gulfside-twelve.html. Other digests unchanged.
        "hrefs": "25e8c4d6bc78232f81b2b613efe18169674651cfee1b05af8cd3a7001a8794fd",
        # visible rebaselined 2026-10-01: sitewide footer line "Led by Rielly Walsh, CEO and majority owner." added; nothing else changed.
        # visible rebaselined 2026-10-02: footer WBENC line now "WBENC-certified" (Connor confirmed certification).
        # 2026-12-14: trust-audit branch carried onto the rebuilt site. This value reflects both the 2026-11-29 trust-fix text change and the 2026-12-14 menu and footer relink; no other fragment moved.
        "visible": "0374e443a216a710e0009de0e09165c24e0d52c49286f34df844cefeff38dd42",
    },
    "privacy-policy.html": {
        # hrefs and visible rebaselined 2026-12-14 (menu and footer relink to the rebuilt hubs): only link targets in the shared menu and footer changed, plus three added footer links; every other fingerprint is unchanged (verified against 0dd57120e).
        # head rebaselined 2026-10-01 (interior redesign): legacy stylesheet links and <style>
        # blocks swapped for acg-arch-interior.css; head is otherwise identical (verified by
        # stripping stylesheet links/style blocks from both versions). Other digests unchanged.
        # head/scripts rebaselined 2026-10-10: critical sheet plus deferred interior CSS.
        # head/scripts rebaselined 2026-10-11: cache-bust and second-frame interior apply.
        "head": "3dd0eaf5a1c6960e450d26f2af79cedb39fde5449b0b2a4c7bc88f2d20edc8f3",
        "jsonld": "cf57f2ef73c50d9fdb040a2ff489b1a7e1eaab9bd91e44b065ad2661507ff42d",
        "scripts": "963eafbfa8513bd14dfad0f3f38c1e891acdd0d9368ba988c5b9d63bd73d936a",
        # hrefs rebaselined 2026-10-26: footer Gulfside Twelve link now points at
        # /case-study-gulfside-twelve.html. Other digests unchanged.
        "hrefs": "1dc5b2b630fbf62709714f1f907bd523bf4089f61240f4ffceff62c5c3172940",
        # visible rebaselined 2026-10-01: sitewide footer line "Led by Rielly Walsh, CEO and majority owner." added; nothing else changed.
        # visible rebaselined 2026-10-02: footer WBENC line now "WBENC-certified" (Connor confirmed certification).
        # 2026-12-14: trust-audit branch carried onto the rebuilt site. This value reflects both the 2026-11-29 trust-fix text change and the 2026-12-14 menu and footer relink; no other fragment moved.
        "visible": "39555f0685f2c31ebd348e47b123dd4e6cbc49817f18a5e0c0e421cc5bc6d72b",
    },
    "terms-of-use.html": {
        # hrefs and visible rebaselined 2026-12-14 (menu and footer relink to the rebuilt hubs): only link targets in the shared menu and footer changed, plus three added footer links; every other fingerprint is unchanged (verified against 0dd57120e).
        # head rebaselined 2026-10-01 (interior redesign): legacy stylesheet links and <style>
        # blocks swapped for acg-arch-interior.css; head is otherwise identical (verified by
        # stripping stylesheet links/style blocks from both versions). Other digests unchanged.
        # head/scripts rebaselined 2026-10-10: critical sheet plus deferred interior CSS.
        # head/scripts rebaselined 2026-10-11: cache-bust and second-frame interior apply.
        "head": "bc205e86ef4b324f9250ce3d4157b9703ed0d315c33280c2681f6b921305a29a",
        "jsonld": "e0dda3641a0aacd968c4d7fc5fccdf294bd27c72e1d4d04fe9e4f9ba02f5e6d1",
        "scripts": "c735be55b3414e20be6f2949383558c7575e0b36b1fe63a6b969eef2e30401a0",
        # hrefs rebaselined 2026-10-26: footer Gulfside Twelve link now points at
        # /case-study-gulfside-twelve.html. Other digests unchanged.
        "hrefs": "1dc5b2b630fbf62709714f1f907bd523bf4089f61240f4ffceff62c5c3172940",
        # visible rebaselined 2026-10-01: sitewide footer line "Led by Rielly Walsh, CEO and majority owner." added; nothing else changed.
        # visible rebaselined 2026-10-02: footer WBENC line now "WBENC-certified" (Connor confirmed certification).
        # 2026-12-14: trust-audit branch carried onto the rebuilt site. This value reflects both the 2026-11-29 trust-fix text change and the 2026-12-14 menu and footer relink; no other fragment moved.
        "visible": "af744da46d1d4498ebecdbe9b7d00c1dd919fa4df6165278393d82406fb5fdc3",
    },
}


def _sha256(value: str) -> str:
    return hashlib.sha256(value.encode("utf-8")).hexdigest()


def _fingerprints(source: str) -> dict[str, str]:
    head = re.search(r"<head\b[^>]*>.*?</head>", source, re.I | re.S)
    body = re.search(r"<body\b[^>]*>(.*?)</body>", source, re.I | re.S)
    assert head is not None
    assert body is not None
    jsonld = re.findall(
        r'<script\b[^>]*type=["\']application/ld\+json["\'][^>]*>.*?</script>',
        source,
        re.I | re.S,
    )
    scripts = re.findall(r"<script\b[^>]*>.*?</script>", source, re.I | re.S)
    hrefs = re.findall(r'<a\b[^>]*\bhref=["\']([^"\']*)["\']', source, re.I)
    visible = re.sub(
        r"<(?:script|style)\b[^>]*>.*?</(?:script|style)>",
        " ",
        body.group(1),
        flags=re.I | re.S,
    )
    visible = " ".join(html.unescape(re.sub(r"<[^>]+>", " ", visible)).split())
    return {
        "head": _sha256(head.group(0)),
        "jsonld": _sha256("\n".join(jsonld)),
        "scripts": _sha256("\n".join(scripts)),
        "hrefs": _sha256("\n".join(hrefs)),
        "visible": _sha256(visible),
    }


class PriorityAccessibilityTests(unittest.TestCase):
    def test_pages_have_one_skip_target_and_one_main_landmark(self):
        for rel in PAGES:
            with self.subTest(rel=rel):
                source = (REPO_ROOT / rel).read_text(encoding="utf-8")
                self.assertEqual(
                    1,
                    source.count('<main id="main-content" tabindex="-1">'),
                )
                self.assertEqual(1, source.count("</main>"))
                self.assertEqual(
                    1,
                    source.count(
                        '<a class="skip-link" href="#main-content">'
                    ),
                )
                self.assertLess(source.index("<main"), source.index("<h1"))
                self.assertLess(source.index("</header>"), source.index("<main"))
                self.assertLess(source.index("</main>"), source.index("<footer"))

    def test_primary_service_hubs_have_one_main_without_content_drift(self):
        for rel in LANDMARK_ONLY_PAGES:
            with self.subTest(rel=rel):
                source = (REPO_ROOT / rel).read_text(encoding="utf-8")
                self.assertEqual(
                    1,
                    source.count('<main id="main-content" tabindex="-1">'),
                )
                self.assertEqual(1, source.count("</main>"))
                self.assertEqual(1, source.count('id="main-content"'))
                self.assertEqual(
                    1,
                    source.count('<a class="skip-link" href="#main-content">'),
                )
                self.assertLess(source.index("</header>"), source.index("<main"))
                self.assertLess(source.index("<main"), source.index("<h1"))
                self.assertLess(source.index("<h1"), source.index("</main>"))
                self.assertLess(source.index("</main>"), source.index("<footer"))
                self.assertEqual(0, len(re.findall(r"<form\b", source, re.I)))
                self.assertEqual(
                    LANDMARK_ONLY_FINGERPRINTS[rel],
                    _fingerprints(source),
                )

    def test_main_content_heading_levels_do_not_skip(self):
        for rel in PAGES:
            with self.subTest(rel=rel):
                source = (REPO_ROOT / rel).read_text(encoding="utf-8")
                main = source.split("<main", 1)[1].split("</main>", 1)[0]
                levels = [
                    int(level)
                    for level in re.findall(r"<h([1-6])\b", main, re.I)
                ]
                self.assertTrue(levels)
                self.assertEqual(1, levels[0])
                for previous, current in zip(levels, levels[1:]):
                    self.assertLessEqual(current, previous + 1)

    def test_smooth_scroll_excludes_skip_links(self):
        source = (REPO_ROOT / "js/main.js").read_text(encoding="utf-8")
        self.assertIn(
            'document.querySelectorAll(\'.skip-link[href^="#"]\')',
            source,
        )
        self.assertIn(
            "window.setTimeout(() => target.focus({ preventScroll: true }), 0);",
            source,
        )
        self.assertIn(
            'document.querySelectorAll(\'a[href^="#"]:not(.skip-link)\')',
            source,
        )
        self.assertNotIn(
            'document.querySelectorAll(\'a[href^="#"]\')',
            source,
        )

    def test_general_contractor_skip_link_is_visible_above_fixed_header(self):
        source = (REPO_ROOT / "for-general-contractors.html").read_text(
            encoding="utf-8"
        )
        # 2026-10-01 interior redesign: the page's <style> block moved into the shared
        # acg-arch-interior.css, so the contract is checked on the page plus that sheet.
        self.assertIn('href="/css/acg-arch-interior.css?v=20261011"', source)
        source += (REPO_ROOT / "css" / "acg-arch-interior.css").read_text(encoding="utf-8")
        self.assertRegex(
            source,
            r"\.skip-link\{[^}]*position:fixed;[^}]*top:-100px;"
            r"[^}]*z-index:10000;",
        )
        self.assertIn(".skip-link:focus{top:0;", source)

    def test_service_worker_cache_version_releases_updated_shared_script(self):
        source = (REPO_ROOT / "sw.js").read_text(encoding="utf-8")
        self.assertIn("const CACHE = 'acg-navigation-v1-2026-08-12';", source)
        self.assertNotIn("const CACHE = 'acg-v1-2026-06-06';", source)

    def test_priority_pages_request_current_shared_script(self):
        for rel in ("capabilities.html", "gc.html"):
            with self.subTest(rel=rel):
                source = (REPO_ROOT / rel).read_text(encoding="utf-8")
                self.assertEqual(
                    1,
                    source.count('src="js/main.js?v=20260811d"'),
                )


if __name__ == "__main__":
    unittest.main(verbosity=2)
