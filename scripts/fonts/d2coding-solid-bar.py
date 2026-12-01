"""Draws D2Coding Web's "|" (U+007C) as one solid bar.

D2Coding 1.4.0 draws the vertical bar in two pieces with a gap in the
middle, so in the editor "|" looks like "¦" (U+00A6, a different key).
Table rows then read as if they used the wrong character. This replaces the
two contours of the `bar` glyph with one rectangle over the same horizontal
span and the same top and bottom, so the advance width (and every column
of a Markdown table) stays the same. "¦" keeps its own broken glyph.

The files are already a renamed, subset modification ("D2Coding Web") under
the SIL OFL 1.1; see public/fonts/README.md.

Run (needs fonttools and brotli):
    python3 scripts/fonts/d2coding-solid-bar.py public/fonts/d2coding/*.woff2
"""
import sys

from fontTools.pens.recordingPen import RecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont


def solidify(path: str) -> None:
    font = TTFont(path)
    name = font.getBestCmap()[0x7C]
    glyf = font["glyf"]
    glyph = glyf[name]
    if glyph.numberOfContours == 1:
        print(f"{path}: {name} is already one contour")
        return
    for other in glyf.keys():
        if glyf[other].isComposite() and name in glyf[other].getComponentNames(glyf):
            raise SystemExit(f"{path}: {other} uses {name} as a component")
    glyph.recalcBounds(glyf)
    x0, y0, x1, y1 = glyph.xMin, glyph.yMin, glyph.xMax, glyph.yMax
    pen = TTGlyphPen(font.getGlyphSet())
    pen.moveTo((x0, y0))
    pen.lineTo((x0, y1))
    pen.lineTo((x1, y1))
    pen.lineTo((x1, y0))
    pen.closePath()
    glyf[name] = pen.glyph()
    glyf[name].recalcBounds(glyf)
    font.save(path)
    check = RecordingPen()
    TTFont(path).getGlyphSet()[name].draw(check)
    print(f"{path}: {name} -> {check.value}")


for target in sys.argv[1:]:
    solidify(target)
