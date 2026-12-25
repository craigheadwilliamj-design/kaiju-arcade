# Making the painted look's pictures

What San Francisco was made with, kept as the pattern for the next city. Python 3 with Pillow and numpy; PixelLab through `tools/pixellab_animate.py`.

| File | What it does |
|---|---|
| `gen.py` | Asks PixelLab: `sprites` (1 generation each), `paintings` (1 each), `layers` (splits a painting into parallax rows, **75 each**) |
| `cut.py` | Trims, lengthens a tower by repeating its best-matching rows (`ext`), cuts colours, finds windows (`wins`) |
| `sfo/ask.py` | Every description used for San Francisco |
| `sfo/pack.py` | Fits each picture to its hit shape and packs `city-sfo.png`; `save` also writes `SFO_CELLS` and the windows into `src/look.ts` |
| `sfo/backdrops.py` | Turns the split layers into `sky/far/middle/near-sfo-*.png`, with the hand mending |
| `sfo/*.png` | The pictures that were chosen, before cutting |

Run the `sfo` scripts from inside `tools/look-art/sfo`. Re-running `pack.py save` and `backdrops.py` gives the shipped pictures exactly
(`src/look.ts` may list the windows in another order, which changes nothing).

For a new city: copy `sfo/` to, say, `nyc/`, empty out the pictures, rewrite `ask.py`, then the fitting calls in `pack.py`. The two markers
`/*sfo*/` and `/*mex*/` in `src/look.ts` bound the San Francisco windows; a new city needs its own marker.

What worked and what didn't:

- Three tries of each sprite, then pick by eye. About one in six needed rewording.
- Corner views and side walls are the usual failure. "Front facade ... flat 2D rectangle facade texture seen perfectly straight on, no corner, no side
  face, not isometric" fixed the towers.
- Paint each neighbourhood once at 512x288 and look at it as a whole **before** paying 75 to split it. Say "strictly flat side view elevation, no
  vanishing point", or streets come out in perspective.
- The bottom row of a painting becomes the `near` row, right behind the street. Ask for it dark and low.
