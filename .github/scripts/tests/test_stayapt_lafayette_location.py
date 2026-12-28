"""StayAPT Lafayette is in Louisiana. The blog post must not call it Florida."""

from __future__ import annotations

import json
import re
import unittest
from pathlib import Path


REPO = Path(__file__).resolve().parents[3]
POST = "blog/stayapt-suites-lafayette-glazing.html"
KEEPER = "stayapt-suites-lafayette.html"
FALSE_PLACE = "Lafayette, FL"
HERO = "images/projects/stayapt-lafayette/hero.jpg"
INFOGRAPHIC = "infographic-stayapt-suites-lafayette-glazing"
FROZEN_TITLES = {
    "index.html": "Commercial Glazing Contractor Florida | ACG",
    "florida-commercial-glazing/index.html": (
        "Commercial Storefront Installer Florida | Bid in 48 Hrs"
    ),
    "storefront-glazier-west-palm-beach-florida/index.html": (
        "Commercial Storefront Installer West Palm Beach | 48-Hr Bids"
    ),
    "storefront-glazier-naples-florida/index.html": (
        "Commercial Storefront Installer Naples | 48-Hr Bids"
    ),
    "storefront-glazier-tampa-florida/index.html": (
        "Commercial Storefront Installer Tampa | 48-Hr Bids"
    ),
}
TITLE = re.compile(r"<title[^>]*>(.*?)</title>", re.I | re.S)


class StayaptLafayetteLocationTests(unittest.TestCase):
    def test_blog_post_names_louisiana_and_drops_the_false_claims(self):
        html = (REPO / POST).read_text(encoding="utf-8")
        self.assertIn("Lafayette, LA", html)
        self.assertIn("Lafayette, Louisiana", html)
        self.assertNotIn(FALSE_PLACE, html)
        self.assertNotIn("Lafayette LA County", html)
        self.assertNotIn("150 mph", html)
        self.assertNotIn("atlantic-fields-hero", html)
        self.assertNotIn(INFOGRAPHIC, html)
        self.assertIn(HERO, html)
        self.assertIn(
            'rel="canonical" href="https://acglass.com/blog/stayapt-suites-lafayette-glazing.html"',
            html,
        )
        self.assertNotIn("noindex", html.lower())

    def test_public_citations_do_not_call_the_project_florida(self):
        surfaces = [
            POST,
            "blog/index.html",
            "feed.xml",
            "search-index.json",
            "infographics-index.html",
            "sitemap-images.xml",
            KEEPER,
        ]
        for rel in surfaces:
            text = (REPO / rel).read_text(encoding="utf-8")
            self.assertNotIn(FALSE_PLACE, text, rel)
            self.assertNotIn(INFOGRAPHIC, text, rel)

    def test_keeper_stays_lafayette_louisiana(self):
        html = (REPO / KEEPER).read_text(encoding="utf-8")
        self.assertIn("Lafayette, LA", html)
        self.assertNotIn(FALSE_PLACE, html)

    def test_sitemap_still_lists_the_post_and_frozen_titles_hold(self):
        sitemap = (REPO / "sitemap.xml").read_text(encoding="utf-8")
        locs = re.findall(r"<loc>\s*([^<\s]+)\s*</loc>", sitemap)
        # 725 after the 2026-10-05 hotel-city template soft-merge
        # (728 before: Fort Lauderdale, Sarasota, and Jacksonville removed).
        # 728 after the 2026-10-05 neighborhood stub soft-merge
        # (734 before: six thin neighborhood pages removed).
        # 734 after the 2026-10-02 retirement of three duplicate case-study URLs
        # (two Wild Blue, one Aspen; now forwards to their project pages); 737 after the
        # 2026-10-02 Plant City / Coconut Grove / Bal Harbour /
        # Manalapan / Sanibel city-dir soft-merge
        # (742 before: five thin city directories removed).
        # 2026-10-06: -4 remote county soft-merge
        # 2026-10-06: -1 Florida glass statistics soft-merge
        # 2026-10-13: +2 Boca Raton and St. Petersburg storefront keepers
        # 2026-10-20: -30 thin-page soft-merge (722 before).
        # 2026-10-21: -1 best-storefront-contractor-florida.html soft-merge (692 before).
        # 2026-10-21: +1 Division 08 glazing guide, now self-canonical (691 before).
        # 2026-10-26: -8 thin/duplicate soft-merge (693 before).
        # 2026-10-29: +1 ENR Top 600 news post (685 before).
        # 2026-11-16: -5 soft-merged thin pages (686 before).
        # 2026-11-29: trust audit (Connor's answers, ~/acg/seo-audit-2026-11-29/AUDIT.md): 681 to 645 (36 removed pages left the sitemap).
        # 2026-12-14: carried onto the rebuilt site, where main lists 725: 725 minus the same 36 removed pages is 689.
        # 2026-12-28: +3 shop buying guides (table top measure, tempered thickness, Adams Rite 4510).
        self.assertEqual(len(set(locs)), 692)
        self.assertIn(
            "https://acglass.com/blog/stayapt-suites-lafayette-glazing.html",
            locs,
        )
        for rel, title in FROZEN_TITLES.items():
            html = (REPO / rel).read_text(encoding="utf-8")
            found = re.sub(r"\s+", " ", TITLE.search(html).group(1)).strip()
            self.assertEqual(found, title, rel)


if __name__ == "__main__":
    unittest.main()
