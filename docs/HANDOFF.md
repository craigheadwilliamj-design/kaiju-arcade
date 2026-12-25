# Handoff: the painted look

**Where it stands (25 December 2026).** The painted look is on `main` and in the owner's private artifact for **Mexico City** and **San Francisco** (ten
levels each), all eight kaiju, the menus, intro and endings. The last change made floating names and call-outs readable in every city (PR #220).
New York, Paris, Sydney, Hong Kong and Tokyo still have the old art.

**Next: New York.** The plan is at the end of this page. How everything works is in [PAINTED_LOOK.md](PAINTED_LOOK.md); how the art is made is in
[tools/look-art/README.md](../tools/look-art/README.md).

## What the owner has asked for

- **Drawing only.** No change to hit shapes, timing, damage or saves.
- **Foreground must match the backdrop**: chunky, flat, few colours, plum outlines. The first try had a painted backdrop with near-realistic buildings,
  vehicles and people in front, and it was sent back.
- **Effects must line up with the animation.** The first claw swipe and heavy slam effects didn't sit on the paws, and were sent back. Look at the actual frames.
- The epilogues are still to be written; the note beside `ENDINGS` in `src/presentation.ts` says not to invent final lore.
- Open a pull request, merge, or update the artifact only when asked. A yes covers that one time.
- Show pictures of each step.

## Checks

| What | How | Expect |
|---|---|---|
| Build and syntax | `npm run build && npm run check` | clean |
| Tests | `tools/test_parallel.sh` (about 10 min) | 1,140 pass |
| Types | `npx tsc --noEmit --allowImportingTsExtensions --target es2022 --lib es2022,dom,dom.iterable --module esnext --moduleResolution bundler --skipLibCheck src/game.ts \| grep -c "error TS"` | 178, all old. More means you added one |
| Pictures, fights, frame rate | `tools/look_shot.mjs` (`CITY='New York'` and so on), `tools/look_grid.py` to see several at once | about 60 fps |
| A missing file | `BLOCK=city-sfo.png node tools/look_shot.mjs shot 0:9000` | the whole city in the old art, never half |

The tests draw on a stand-in canvas with no real transform or measured text. Drawing code that reads those needs a fallback (`tag` and `drawTags` have one).

## Updating the artifact

`https://claude.ai/artifact/Dw2yZSxmdRt2JsFdmDooqQ`, private to the owner, 94 files.

1. `node build-artifact.mjs`, then `node tools/artifact_check.mjs`. The second one also adds the page head from `tools/artifact-head.html`, which the
   build leaves out. Add a city's name to the description there, and to the script's list, once it is painted.
2. Publish only the files that changed, as a new version of the same artifact (`publish_files` with the current version as `base_version`). For a
   change to code or CSS that is just `index.html`; for a new city, its pictures too.

## New York: what it needs

Roughly 700 PixelLab generations by San Francisco's count; 2,084 were left on 25 December. New York's kaiju is Kaiban and its boss is Tlézcatl, both already painted.
Nothing has been generated or decided yet. The mood is the first thing to settle with the owner: Mexico City is a burning sunset, San Francisco a lavender
blue hour, and New York should be neither. The levels carry their own time of day (`moodRamp`, and Times Square is `night`), which no painted city has had to follow yet.

| # | Level | Buildings and landmarks | Has to be drawn for it |
|---|---|---|---|
| 1 | The Battery | Whitehall Terminal, SeaGlass carousel, Staten Island Ferry, seawall; target **Castle Clinton** (`fort`) | harbour, police boats, trees |
| 2 | Wall Street | **Trinity Church** (`twin`), Federal Reserve vault; target **NYSE** (`exchange`) | Charging Bull; towers up to 286 x 1260 |
| 3 | SoHo and Canal Street | cast-iron and brick rows with roof tanks, market stalls | steam vents, Holland Tunnel `portal`, crystal |
| 4 | Times Square | **One Times Square** | the only night level; signs, power poles, substations |
| 5 | Grand Central | **Chrysler** (266 x 854), **Met Life**; target **Grand Central** (`terminal`) | viaduct, main concourse |
| 6 | Central Park | **Belvedere Castle**, Bethesda Terrace, Wollman Rink, Gapstow Bridge, zoo, subway entrance | park hills, lakes, carriages, zoo animals, about 70 trees |
| 7 | Hudson Yards | **The Vessel** (`lattice`) | High Line, rail-yard deck that falls away, geysers |
| 8 | Herald Square | **Macy's**, Penn Station; target **Madison Square Garden** (`arena`) | parade balloons and floats |
| 9 | Empire State | **Empire State Building**, 1500 x 2100, climbed in five steps with a boss fight on it | the biggest single job: far taller than anything painted so far |
| 10 | Coney Island (secret) | **Parachute Jump** (`lattice`), Franks, arcade, pavilion, Stillwell Terminal, lifeguard tower | Wonder Wheel that rolls, coaster track and train, boardwalk, surf |

Bold names are the 9 landmarks and 4 targets, which must be fitted to their own hit shapes. Sizes are world pixels.

**Fronts.** Street buildings come in these sizes: 112x210, 134x179, 157x336, 182x462, 210x588, 185x616, then the tall ones, 185x728, 246x728, 210x896,
246x980 to 246x1064 and 286x1260. The first five match San Francisco's. The tall ones are taller than any front so far: they are lengthened by repeating floors
(`ext` in `cut.py`), so check the crown and lobby don't repeat, and check memory and frame rate on Wall Street first.

**Street pieces.** Already painted: trees, NEWS stands, barriers, and the hot dog cart (on San Francisco's sheet, so copy it over). Still to paint: the `kiosk`, `cart`,
`cab`, `trash`, `stall` and `scaffold` props, and the parade `float`.

**Backdrops** (75 generations each to split): harbour, downtown canyon, midtown (day and night), park, shore, perhaps the west side.

### Suggested order

1. Paint 4 or 5 candidate backdrops (1 generation each), show them, settle the mood.
2. Take "before" pictures of all ten levels: `CITY='New York' node tools/look_shot.mjs shot 0,1,2,3`, and so on.
3. Fronts and level 2 (Wall Street) first, because of the tall towers. Then levels 1, 3, 4, 5.
4. Central Park, Hudson Yards, Herald Square. Then Empire State, then Coney Island.

### Where a city is wired in

- `src/game.ts`: `PAINTED` (turns the city on), `sfo()` and every place it is used (`grep -n "sfo()" src/game.ts`), `SFO_DECO` (which picture each kind of
  building gets), `LOOK_MARKS` (landmarks, by name), `lookFront` just below them, and `drawObjectiveArt` for the four targets. Leave `PAINTED` alone until the city is whole.
- `src/look.ts`: `SFO_LIGHT`, `SFO_CELLS`, `SFO_LEVELS`, `STREETS`, `setLookLevel`, `sheetOf`/`cellOf` and `loadCity`. These currently choose between
  "San Francisco" and "Mexico City"; a third city is the moment to turn that into a table by city.
- A new file for shapes drawn in code, like `src/look-sfo.ts`. **Add it to `build.mjs` and to `check` in `package.json`**, or the game won't start.

## Smaller things left open

- Floating names have been looked at in San Francisco, Mexico City and New York; not yet in Paris, Sydney, Hong Kong and Tokyo, nor the rarer boss call-outs.
- When an Ultimate fires, its name shows twice: over the kaiju, and in the line at the top.
- Damage lands on the key press, while the painted hit star waits for the claw to connect. Making the damage wait too was offered; it changes how the game plays.
- The epilogues are still to be written. A draft was offered.
