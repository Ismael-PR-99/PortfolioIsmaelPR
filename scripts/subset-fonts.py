"""Trim the self-hosted fonts in src/assets/fonts from the @fontsource files.

Lighthouse CI simulates a slow phone and counts every byte loaded before the
first paint, and the full font files pushed FCP and LCP over the budget.

  uv run --with fonttools --with brotli python scripts/subset-fonts.py

Caveat keeps only the glyphs of its phrases: run this again after changing
the hero greeting (src/i18n/ui.ts) or the pour caption (Pour.astro).
"""

from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = Path(__file__).resolve().parent.parent
NM = ROOT / "node_modules"
OUT = ROOT / "src" / "assets" / "fonts"

CAVEAT_TEXT = "Hola, soy" "Hi, I'm" "¿Un café y hablamos?" "Coffee and a chat?"
ASCII = "".join(chr(c) for c in range(0x20, 0x7F))
SPANISH = "¿¡áéíóúüñÁÉÍÓÚÜÑ‘’“”…–—€"


def save(font: TTFont, name: str) -> None:
    font.flavor = "woff2"
    path = OUT / name
    font.save(path)
    print(f"{name}: {path.stat().st_size} B")


def subset_font(font: TTFont, text: str) -> TTFont:
    opts = subset.Options()
    opts.layout_features = ["*"]
    opts.notdef_outline = True
    sub = subset.Subsetter(opts)
    sub.populate(text=text)
    sub.subset(font)
    return font


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    # The site sets 'SOFT' 100 everywhere, so pinning the axis drops data it never uses.
    fraunces = TTFont(NM / "@fontsource-variable/fraunces/files/fraunces-latin-soft-normal.woff2")
    save(instancer.instantiateVariableFont(fraunces, {"SOFT": 100}), "fraunces-soft100-latin.woff2")

    caveat = TTFont(NM / "@fontsource/caveat/files/caveat-latin-600-normal.woff2")
    save(subset_font(caveat, CAVEAT_TEXT), "caveat-600-phrases.woff2")

    courier = TTFont(NM / "@fontsource/courier-prime/files/courier-prime-latin-400-normal.woff2")
    save(subset_font(courier, ASCII + SPANISH), "courier-prime-400-basic.woff2")


if __name__ == "__main__":
    main()
