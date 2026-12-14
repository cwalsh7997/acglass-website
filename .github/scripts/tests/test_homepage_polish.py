#!/usr/bin/env python3
"""Homepage conversion and accuracy outcomes for the Florida-GC landing page."""

from __future__ import annotations

import json
import re
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[3]
HOME = (ROOT / "index.html").read_text(encoding="utf-8")
# 2026-12-13: the rebuilt homepage keeps its systems carousel text here.
SYSTEMS = (ROOT / "systems.js").read_text(encoding="utf-8")
CSS = (ROOT / "css" / "acg-architectural.css").read_text(encoding="utf-8")


def _ocean_prime_record(rel: str) -> str:
    script = (ROOT / rel).read_text(encoding="utf-8")
    records, _ = json.JSONDecoder().raw_decode(script, script.index("["))
    (record,) = [r for r in records if r["name"] == "Ocean Prime"]
    return json.dumps(record, ensure_ascii=False)


def _visible(html: str) -> str:
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", html))


class HomepagePolishTests(unittest.TestCase):
    def test_ocean_prime_is_one_opening_not_full_facade(self):
        # 2026-12-13: the rebuilt homepage names Ocean Prime in its systems
        # carousel and no longer links the case study. The noindex alias must
        # still never be linked, in either href form.
        self.assertNotIn('href="/projects/ocean-prime-ft-lauderdale.html"', HOME)
        self.assertNotIn('href="projects/ocean-prime-ft-lauderdale.html"', HOME)
        self.assertIn("one Euro-Wall opening", SYSTEMS)
        for source in (
            HOME,
            SYSTEMS,
            (ROOT / "projects/ocean-prime/index.html").read_text(encoding="utf-8"),
            _ocean_prime_record("projects/projects.js"),
            _ocean_prime_record("private/work.js"),
        ):
            self.assertNotIn("full façade", source)
            self.assertNotIn("full facade package", source.lower())

    def test_midway_tn_is_marked_supply_only(self):
        # The 2026-10-01 redesign dropped the project-geography map. If Midway,
        # TN returns to the homepage it must still be marked supply-only.
        if "Midway, TN" in HOME:
            self.assertIn("Supply-only window package", HOME)
        self.assertNotIn("Tennessee installation", HOME)

    def test_hero_is_the_company_name_and_omits_office_cities(self):
        # 2026-12-13: the rebuilt hero is the company name over the film. The
        # 48-hour line is retired. Office cities still stay out of the hero.
        h1 = re.search(r"<h1\b[^>]*>(.*?)</h1>", HOME, re.S).group(1)
        h1_text = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", h1)).strip()
        self.assertEqual("American Commercial Glass", h1_text)
        start = HOME.index('class="hero"')
        hero = _visible(HOME[start : HOME.index("</section>", start)])
        self.assertNotIn("West Palm Beach", hero)
        self.assertNotIn("Naples", hero)
        self.assertNotIn("Tampa", hero)

    def test_florida_proof_comes_before_federal_theater(self):
        # 2026-12-13: the rebuilt homepage orders its two divisions as cards
        # and menu links. Commercial (Private) comes before Federal in both.
        self.assertLess(
            HOME.index('<article id="private"'), HOME.index('<article id="federal"')
        )
        self.assertLess(HOME.index('href="private/"'), HOME.index('href="federal/"'))

    def test_invite_to_bid_is_the_hero_cta(self):
        # 2026-12-13: the rebuilt hero has one bid button and it goes to the
        # new contact page. The /send-plans.html hero button is retired.
        start = HOME.index('class="hero"')
        hero = HOME[start : HOME.index("</section>", start)]
        self.assertEqual(1, hero.count('class="invite"'))
        self.assertIn('<a class="invite" href="contact/">', hero)
        self.assertNotIn('class="btn btn-ghost"', hero)
        # The bid button is not repeated further down the page.
        self.assertEqual(1, HOME.count('class="invite"'))

    def test_social_description_is_florida_gc_not_federal_lead(self):
        # 2026-12-13: the rebuilt homepage carries one share description: the
        # meta description, og:description and twitter:description all match.
        og = re.search(
            r'property="og:description"[^>]*content="([^"]*)"', HOME
        ).group(1)
        meta = re.search(r'name="description"[^>]*content="([^"]*)"', HOME).group(1)
        self.assertEqual(og, meta)
        tw = re.search(
            r'name="twitter:description"[^>]*content="([^"]*)"', HOME
        ).group(1)
        self.assertEqual(og, tw)
        self.assertNotIn("Federal-ready", og)
        self.assertNotIn("SAM.gov", og)

    def test_tennessee_is_not_parked_under_florida_markets(self):
        # 2026-12-13: the rebuilt homepage lists its markets in one footer
        # block and has no Tennessee line. Tennessee stays out of that block.
        markets = HOME[
            HOME.index('aria-label="Florida markets"') :
            HOME.index('aria-label="Services and guides"')
        ]
        self.assertIn("<a ", markets)
        self.assertNotIn("Tennessee", markets)
        self.assertNotIn("Nashville", markets)

    def test_favicon_link_points_at_a_real_file(self):
        # 2026-12-13: the rebuilt homepage uses its own SVG icon, so the
        # root-relative PNG links are retired. The icon it names must exist.
        href = re.search(r'<link rel="icon"[^>]*href="([^"]+)"', HOME).group(1)
        self.assertTrue((ROOT / href.lstrip("/")).is_file(), href)

    def test_cgc_blurb_does_not_name_a_qualifier(self):
        self.assertIn("CGC #1531993", HOME)
        self.assertNotIn("owner-operator who runs the work", HOME)
        self.assertNotIn("Jeffrey", HOME)
        # 2026-12-13: the licence now sits in the footer legal line.
        at = HOME.index("Florida CGC #1531993")
        licensed = HOME[at - 200 : at + 400]
        self.assertNotIn("Connor", licensed)

    def test_project_and_geo_cards_have_spaced_accessible_names(self):
        # 2026-12-13: the rebuilt hero has one project card. Its name and
        # byline sit in bare spans, so the spoken label is written out.
        start = HOME.index('class="deck"')
        strip = HOME[start : HOME.index("</section>", start)]
        self.assertNotRegex(strip, r"</span><h[34]>")
        self.assertIn('aria-label="View Atlantic Fields Golf House project"', strip)
        if "geo-projects" in HOME:
            geo = HOME[HOME.index("geo-projects") : HOME.index("geo-foot")]
            self.assertNotIn("</span><b>", geo)

    def test_sticky_header_has_scroll_padding(self):
        self.assertIn("scroll-padding-top", CSS)
        self.assertIn("6.25rem", CSS)


if __name__ == "__main__":
    unittest.main(verbosity=2)
