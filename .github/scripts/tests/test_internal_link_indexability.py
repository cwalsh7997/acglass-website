#!/usr/bin/env python3
"""Focused tests for indexability-aware internal link checks."""

from __future__ import annotations

import importlib.util
import tempfile
import unittest
from pathlib import Path
from unittest import mock

SCRIPTS_DIR = Path(__file__).resolve().parents[1]


def _load_audit():
    spec = importlib.util.spec_from_file_location(
        "internal_link_audit", SCRIPTS_DIR / "internal-link-audit.py"
    )
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


audit = _load_audit()


class MetaParsingTests(unittest.TestCase):
    def test_detects_directives_regardless_of_order_case_or_quoting(self):
        doc = """
        <META CONTENT='NONE, follow' NAME='GoogleBot'>
        <meta content=0;url=/new.html HTTP-EQUIV=Refresh>
        """
        self.assertEqual((True, True), audit.page_indexing_flags(doc))

    def test_index_and_ordinary_metadata_remain_indexable(self):
        doc = """
        <meta name="robots" content="index, follow">
        <meta name="description" content="Refresh glass system documentation">
        """
        self.assertEqual((False, False), audit.page_indexing_flags(doc))


class IndexableLinkTargetTests(unittest.TestCase):
    def setUp(self):
        self.tempdir = tempfile.TemporaryDirectory()
        self.root = Path(self.tempdir.name)

    def tearDown(self):
        self.tempdir.cleanup()

    def page(self, url: str, head: str = "") -> Path:
        path = self.root / (url.strip("/") or "index.html")
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(f"<html><head>{head}</head><body></body></html>", encoding="utf-8")
        return path

    def run_gate(
        self,
        pages,
        inbound,
        redirects=None,
        frozen=None,
        held_edges=None,
    ):
        results = []
        with mock.patch.object(
            audit,
            "HELD_INDEXABILITY_EDGE_HASHES",
            held_edges or {},
        ):
            audit.check_indexable_link_targets(
                results,
                inbound,
                pages,
                redirects or {},
                frozen or set(),
            )
        return {result.name: result for result in results}

    def test_blocks_noindex_refresh_and_known_redirect_targets(self):
        pages = {
            "/source.html": self.page("/source.html"),
            "/hidden.html": self.page(
                "/hidden.html", '<meta name="robots" content="noindex, follow">'
            ),
            "/refresh.html": self.page(
                "/refresh.html", '<meta http-equiv="refresh" content="0; url=/new.html">'
            ),
        }
        inbound = {
            "/hidden.html": {"/source.html": ["Hidden"]},
            "/refresh.html": {"/source.html": ["Old route"]},
            "/old.html": {"/source.html": ["Redirect source"]},
        }
        results = self.run_gate(
            pages, inbound, redirects={"/old.html": "/new.html"}
        )

        self.assertFalse(results["Indexable pages do not link to noindex pages"].ok)
        self.assertFalse(results["Indexable pages do not link to meta-refresh stubs"].ok)
        self.assertFalse(results["Indexable pages do not link to known redirect sources"].ok)
        self.assertIn("/source.html", results["Indexable pages do not link to noindex pages"].detail)

    def test_thin_city_templates_and_gc_alias_are_allowed_noindex_targets(self):
        for url in (
            "/gc.html",
            "/commercial-glazing-apopka.html",
            "/commercial-glazing-tamarac.html",
            "/impact-windows-anna-maria-island.html",
            "/impact-windows-miami.html",
            "/impact-windows-sarasota.html",
            "/impact-windows-fort-myers.html",
            "/impact-windows-siesta-key.html",
            "/impact-windows-longboat-key.html",
            "/impact-windows-lakewood-ranch.html",
            "/impact-windows-marco-island.html",
            "/impact-windows-port-st-lucie.html",
            "/volusia-county/",
            "/walton-county/",
            "/commercial-glazing-winter-park.html",
            "/winter-park/winter-park-park-ave/",
            "/miami/wynwood-miami/",
            "/tampa/hyde-park-tampa/",
            "/tampa/water-street-tampa/",
            "/tampa/channelside-tampa/",
            "/tampa/davis-islands-tampa/",
            "/west-palm-beach/clematis-street-west-palm-beach/",
            "/west-palm-beach/rosemary-square-west-palm-beach/",
            "/doral/downtown-doral/",
            "/miami/coconut-grove-miami/",
            "/aventura/aventura-mall-area/",
            "/coral-gables/coral-gables-miracle-mile/",
            "/tampa/westshore-tampa/",
            "/orlando/lake-nona-orlando/",
            "/hotel-glazing-contractor-fort-lauderdale/",
            "/hotel-glazing-contractor-sarasota/",
            "/hotel-glazing-contractor-jacksonville/",
            "/miami/brickell-miami/",
            "/miami/brickell-key-miami/",
            "/commercial-glazing-brickell.html",
            "/commercial-glazing-gainesville.html",
            "/commercial-glazing-ocala.html",
            "/commercial-glazing-daytona-beach.html",
            "/commercial-glazing-central-florida.html",
            "/commercial-glazing-southwest-florida.html",
            "/commercial-glazing-treasure-coast.html",
            "/commercial-glazing-brandon-riverview.html",
            "/commercial-glazing-wesley-chapel.html",
            "/commercial-glazing-south-tampa.html",
            "/commercial-glazing-doral.html",
            "/commercial-glazing-hialeah.html",
            "/commercial-glazing-hollywood-fl.html",
            "/commercial-glazing-pembroke-pines.html",
            "/commercial-glazing-plantation-fl.html",
            "/commercial-glazier-boca-raton/",
            "/commercial-glazier-coral-springs/",
            "/commercial-glazier-wellington/",
            "/healthcare-glazing-tampa/",
            "/religious-glazing-miami/",
            "/multifamily-glazing-orlando/",
            "/emergency-commercial-glass-repair-miami/",
            "/emergency-commercial-glass-repair-orlando/",
            "/emergency-commercial-glass-repair-tampa/",
            "/commercial-glazing-key-west.html",
            "/commercial-glazing-boca-raton.html",
            "/commercial-glazing-panama-city.html",
        ):
            self.assertIn(url, audit.ALLOWED_NOINDEX_LINK_TARGETS)

    def test_wave2_noindex_targets_are_allowed_link_destinations(self):
        self.assertFalse(audit.is_wave2_noindex_target("/storefront-glazier-stuart-florida/"))
        self.assertTrue(audit.is_wave2_noindex_target("/aventura/commercial-storefronts/"))
        self.assertFalse(audit.is_wave2_noindex_target("/storefront-glazier-boca-raton-florida/"))
        self.assertFalse(audit.is_wave2_noindex_target("/storefront-glazier-saint-petersburg-florida/"))
        self.assertTrue(audit.is_wave2_noindex_target("/aventura/all-glass-entrances/"))
        self.assertTrue(audit.is_wave2_noindex_target("/winter-park/"))
        self.assertTrue(audit.is_wave2_noindex_target("/wynwood/"))
        self.assertFalse(audit.is_wave2_noindex_target("/storefront-glazier-florida/"))
        self.assertFalse(audit.is_wave2_noindex_target("/storefront-glazier-miami-florida/"))
        self.assertFalse(audit.is_wave2_noindex_target("/all-glass-entrances/"))
        self.assertFalse(audit.is_wave2_noindex_target("/dealer/login.html"))
        self.assertIn("/miami/", audit.CONTAINED_CITY_ROOT_DUPLICATES)
        self.assertIn("/boca-raton/", audit.CONTAINED_CITY_ROOT_DUPLICATES)
        self.assertIn("/sanford/", audit.CONTAINED_CITY_ROOT_DUPLICATES)
        self.assertNotIn(
            "/storefront-glazier-miami-florida/", audit.CONTAINED_CITY_ROOT_DUPLICATES
        )
        self.assertNotIn("/florida-commercial-glazing/", audit.CONTAINED_CITY_ROOT_DUPLICATES)
        pages = {
            "/source.html": self.page("/source.html"),
            "/aventura/commercial-storefronts/": self.page(
                "/aventura/commercial-storefronts/",
                '<meta name="robots" content="noindex,follow">',
            ),
        }
        inbound = {
            "/aventura/commercial-storefronts/": {"/source.html": ["Aventura storefronts"]}
        }
        results = self.run_gate(pages, inbound)
        self.assertTrue(results["Indexable pages do not link to noindex pages"].ok)

    def test_contained_city_root_duplicates_remain_allowed_link_targets(self):
        pages = {
            "/locations.html": self.page("/locations.html"),
            "/miami/": self.page(
                "/miami/", '<meta name="robots" content="noindex,follow">'
            ),
        }
        inbound = {"/miami/": {"/locations.html": ["Miami"]}}
        results = self.run_gate(pages, inbound)
        self.assertTrue(results["Indexable pages do not link to noindex pages"].ok)
        self.assertEqual(len(audit.CONTAINED_CITY_ROOT_DUPLICATES), 93)
        self.assertIn("/plant-city/", audit.CONTAINED_CITY_ROOT_DUPLICATES)
        self.assertIn("/coconut-grove/", audit.CONTAINED_CITY_ROOT_DUPLICATES)
        self.assertIn("/bal-harbour-village/", audit.CONTAINED_CITY_ROOT_DUPLICATES)
        self.assertIn("/manalapan/", audit.CONTAINED_CITY_ROOT_DUPLICATES)
        self.assertIn("/sanibel/", audit.CONTAINED_CITY_ROOT_DUPLICATES)
        self.assertIn("/gainesville/", audit.CONTAINED_CITY_ROOT_DUPLICATES)
        self.assertIn("/ocala/", audit.CONTAINED_CITY_ROOT_DUPLICATES)
        self.assertIn("/daytona-beach/", audit.CONTAINED_CITY_ROOT_DUPLICATES)
        self.assertIn("/temple-terrace/", audit.CONTAINED_CITY_ROOT_DUPLICATES)
        self.assertIn("/jacksonville/", audit.CONTAINED_CITY_ROOT_DUPLICATES)
        self.assertIn("/stuart/", audit.CONTAINED_CITY_ROOT_DUPLICATES)
        self.assertIn("/sanford/", audit.CONTAINED_CITY_ROOT_DUPLICATES)
        self.assertIn("/kissimmee-tourism/", audit.CONTAINED_CITY_ROOT_DUPLICATES)
        self.assertIn("/port-orange/", audit.CONTAINED_CITY_ROOT_DUPLICATES)
        self.assertIn("/st-augustine/", audit.CONTAINED_CITY_ROOT_DUPLICATES)
        self.assertIn("/ponte-vedra-beach/", audit.CONTAINED_CITY_ROOT_DUPLICATES)
        self.assertNotIn("/winter-park/", audit.CONTAINED_CITY_ROOT_DUPLICATES)

    def test_noindex_and_refresh_sources_are_not_treated_as_indexable(self):
        pages = {
            "/hidden-source.html": self.page(
                "/hidden-source.html", '<meta name="robots" content="noindex">'
            ),
            "/refresh-source.html": self.page(
                "/refresh-source.html", '<meta http-equiv="refresh" content="0; url=/new.html">'
            ),
            "/hidden-target.html": self.page(
                "/hidden-target.html", '<meta name="robots" content="noindex">'
            ),
        }
        inbound = {
            "/hidden-target.html": {
                "/hidden-source.html": ["Hidden"],
                "/refresh-source.html": ["Hidden"],
            },
            "/old.html": {
                "/hidden-source.html": ["Old"],
                "/refresh-source.html": ["Old"],
            },
        }
        results = self.run_gate(
            pages, inbound, redirects={"/old.html": "/new.html"}
        )

        self.assertTrue(all(result.ok for result in results.values()))

    def test_frozen_indexable_source_remains_excluded(self):
        pages = {
            "/frozen.html": self.page("/frozen.html"),
            "/hidden.html": self.page(
                "/hidden.html", '<meta name="robots" content="noindex">'
            ),
        }
        inbound = {"/hidden.html": {"/frozen.html": ["Hidden"]}}
        results = self.run_gate(pages, inbound, frozen={"/frozen.html"})

        self.assertTrue(all(result.ok for result in results.values()))

    def test_indexable_target_passes(self):
        pages = {
            "/source.html": self.page("/source.html"),
            "/target.html": self.page("/target.html"),
        }
        inbound = {"/target.html": {"/source.html": ["Target"]}}
        results = self.run_gate(pages, inbound)

        self.assertTrue(all(result.ok for result in results.values()))

    def test_noindex_auth_target_is_allowed(self):
        pages = {
            "/source.html": self.page("/source.html"),
            "/dealer/login.html": self.page(
                "/dealer/login.html", '<meta name="robots" content="noindex">'
            ),
        }
        inbound = {
            "/dealer/login.html": {"/source.html": ["Dealer sign in"]}
        }
        results = self.run_gate(pages, inbound)

        self.assertTrue(all(result.ok for result in results.values()))

    def test_exact_held_edge_is_allowed_but_new_source_is_blocked(self):
        held_source = "/scope-engine.html"
        new_source = "/new-source.html"
        held_target = "/commercial-glazing-nashville-tn.html"
        pages = {
            held_source: self.page(held_source),
            new_source: self.page(new_source),
            held_target: self.page(
                held_target, '<meta name="robots" content="noindex">'
            ),
        }

        held_anchors = ["Nashville, TN (Q3 2026)"]
        held_map = {
            (held_source, held_target): audit.edge_fingerprint(held_anchors)
        }
        held_only = self.run_gate(
            pages,
            {held_target: {held_source: held_anchors}},
            held_edges=held_map,
        )
        self.assertTrue(all(result.ok for result in held_only.values()))

        with_new_source = self.run_gate(
            pages,
            {
                held_target: {
                    held_source: held_anchors,
                    new_source: ["New destination"],
                }
            },
            held_edges=held_map,
        )
        result = with_new_source[
            "Indexable pages do not link to noindex pages"
        ]
        self.assertFalse(result.ok)
        self.assertIn(new_source, result.detail)

    def test_changed_held_anchor_is_not_allowed(self):
        held_source = "/scope-engine.html"
        held_target = "/commercial-glazing-nashville-tn.html"
        pages = {
            held_source: self.page(held_source),
            held_target: self.page(
                held_target, '<meta name="robots" content="noindex">'
            ),
        }
        held_map = {
            (held_source, held_target): audit.edge_fingerprint(
                ["Nashville, TN (Q3 2026)"]
            )
        }
        results = self.run_gate(
            pages,
            {held_target: {held_source: ["Changed anchor"]}},
            held_edges=held_map,
        )
        self.assertFalse(
            results[
                "held indexability edges match exact anchor and count fingerprints"
            ].ok
        )


class KeeperLinkTests(unittest.TestCase):
    """Hubs must point at indexable money keepers, not the noindex /stuart/ root."""

    ROOT = Path(__file__).resolve().parents[3]
    STUART = "/storefront-glazier-stuart-florida/"
    OFFICE_CITIES = (
        "/office-building-glazier-fort-lauderdale/",
        "/office-building-glazier-jacksonville/",
        "/office-building-glazier-miami/",
        "/office-building-glazier-naples/",
        "/office-building-glazier-orlando/",
        "/office-building-glazier-sarasota/",
        "/office-building-glazier-tampa/",
    )

    def _read(self, rel: str) -> str:
        return (self.ROOT / rel).read_text(encoding="utf-8")

    def test_indexable_hubs_link_the_stuart_storefront_keeper(self):
        for rel in (
            "services.html",
            "glazing-contractor-florida.html",
            "commercial-glazing-treasure-coast.html",
            "impact-windows-stuart.html",
            "martin-county/index.html",
            "locations.html",
        ):
            html = self._read(rel)
            self.assertIn(self.STUART, html, rel)
            self.assertNotIn('href="/stuart/"', html, rel)
        # 2026-12-13: the rebuilt homepage does not link the Stuart keeper. It
        # still must not link the noindex /stuart/ root, in either href form.
        home = self._read("index.html")
        self.assertNotIn('href="/stuart/"', home)
        self.assertNotIn('href="stuart/"', home)

    def test_office_hub_links_each_indexable_city_keeper(self):
        html = self._read("office-building-glazier-florida/index.html")
        for url in self.OFFICE_CITIES:
            self.assertIn(f'href="{url}"', html, url)
        locations = self._read("locations.html")
        for url in self.OFFICE_CITIES:
            self.assertIn(f'href="{url}"', locations, url)

    def test_stuart_keeper_links_impact_eswindows_eurowall_office_and_bid(self):
        html = self._read("storefront-glazier-stuart-florida/index.html")
        for url in (
            "/impact-windows-stuart.html",
            "/impact-windows-doors-florida.html",
            "/es-windows.html",
            "/euro-wall.html",
            "/office-building-glazier-florida/",
            "/bid.html",
        ):
            self.assertIn(f'href="{url}"', html, url)
        self.assertNotIn("48-hour", html.lower())


if __name__ == "__main__":
    unittest.main(verbosity=2)
