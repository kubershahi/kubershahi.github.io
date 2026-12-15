#!/usr/bin/env python3
"""Shrink the icon fonts in a built site to the glyphs the site uses.

Run after PurgeCSS: the purged CSS keeps a rule only for icons that appear in
the pages, so the code points left in it are exactly the glyphs to keep. Every
other glyph is dropped from the font files in place. A new icon on any page is
picked up on the next build.

Usage: python .github/scripts/subset_icon_fonts.py [_site]
Needs: fonttools and brotli (pinned in .github/workflows/deploy.yml).
"""

import re
import sys
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

SITE = Path(sys.argv[1] if len(sys.argv) > 1 else "_site")

# (CSS file whose icon rules decide what to keep, font files to shrink, must find icons).
# Font Awesome always has icons (the theme toggle uses them), so finding none there means
# the CSS format changed; Academicons may legitimately end up unused.
ICON_SETS = [
    ("assets/css/main.css", ["assets/webfonts/fa-solid-900", "assets/webfonts/fa-brands-400", "assets/webfonts/fa-regular-400"], True),
    ("assets/css/academicons.min.css", ["assets/fonts/academicons"], False),
]
FORMATS = {".woff2": "woff2", ".woff": "woff", ".ttf": None}

# Icon rules look like `.fa-github{--fa:"\f09b"}` or `.ai-orcid:before{content:"\e9d9"}`,
# with the code point either escaped or written out as a private-use character.
ICON_VALUE = re.compile(r'(?:--fa|content)\s*:\s*"(\\[0-9a-fA-F]{2,6}|[\ue000-\uf8ff])')


def code_points(css: str) -> set[int]:
    points = set()
    for value in ICON_VALUE.findall(css):
        points.add(int(value[1:], 16) if value.startswith("\\") else ord(value))
    return points


def shrink(path: Path, points: set[int]) -> tuple[int, int]:
    before = path.stat().st_size
    font = TTFont(path)
    keep = points & set(font.getBestCmap())
    options = subset.Options()
    options.flavor = FORMATS[path.suffix]
    options.layout_features = []  # icons are looked up by code point only
    options.notdef_outline = True
    options.drop_tables += ["FFTM"]  # FontForge timestamp; fontTools cannot subset it
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=keep)
    subsetter.subset(font)
    font.flavor = options.flavor
    font.save(path)
    return before, path.stat().st_size


def main() -> int:
    for css_file, fonts, required in ICON_SETS:
        points = code_points((SITE / css_file).read_text(encoding="utf-8"))
        if required and not points:
            # Fail rather than ship empty fonts if the CSS format ever changes.
            print(f"error: no icon code points found in {css_file}", file=sys.stderr)
            return 1
        print(f"{css_file}: {len(points)} icons")
        for stem in fonts:
            for suffix in FORMATS:
                path = SITE / f"{stem}{suffix}"
                if path.exists():
                    before, after = shrink(path, points)
                    print(f"  {path.relative_to(SITE)}: {before / 1024:.0f} KB -> {after / 1024:.1f} KB")
    return 0


if __name__ == "__main__":
    sys.exit(main())
