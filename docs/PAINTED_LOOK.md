# Painted look: Mexico City and San Francisco

Status: **on in the real game for Mexico City and San Francisco** (ten levels each), campaign and Free Play. Every other city keeps the old art, and so do drills.
Picking this up? Start with [HANDOFF.md](HANDOFF.md). How the pictures are made: [tools/look-art](../tools/look-art/README.md).

- **When it shows:** `looking()` in `src/game.ts`. All the shared art (`CORE` in `src/look.ts`) must have loaded first; until then, or if a file
  fails, the old art draws, never half of each. The game fetches it 3 seconds after the title appears, and again on entering a Mexico City level.
- **To turn it off:** make `on` start as `!!lookScene` in `src/look.ts`; the test scene keeps working.
- **Kaiju:** all eight have portraits (`faceKey`, cells in `city.png`), painted attacks and hit stars timed to their own strikes, as the player and as
  rivals. Rivals' and the army's warning marks are painted too (`src/look-street.ts`). Kaiban and Mogurodon as rivals use their own Stage 3 sprites in
  every city (`plainAnim` in `src/game.ts`): each telegraph is timed so the strike frame shows as the windup runs out.

The test scene still exists: the arena (`mex-classic`, block 5) and any route level, without touching saves.

- **See it:** `npm run build`, serve `dist/`, open `/?look=mex`. It opens straight on the arena fight; pick a route level from the list
  at the top (on a phone: while paused), or add `&level=1` to `10`. **V** (or the COMPARE ART button)
  flips between the painted look and the current art. The scene never reads or writes saves.
- **Shareable page:** `node build-artifact.mjs --look` builds `dist-artifact/` as a page that opens on the scene.
- **Drawing only.** Hitboxes, breakable cells, timing and tuning are untouched. Code: `src/look.ts`, called from `src/game.ts` behind `looking()`.

## What it adds

- **Backdrop:** four looping parallax layers (`sky`, `far`, `middle`, `near`), smoothed with two Scale2x passes, hazier the further back.
- **Building fronts:** one picture per building size (`FRONTS`). `body` is the part that covers the hitbox; crowns and flags overhang it.
  The breakable-cell drawing clips the front exactly as it clips the old facade, so damage, dropped floors and leaning work as before.
- **Light:** fire, jets, lava and explosions glow, light the street, and light the side of the kaiju facing them; both kaiju get a sunset
  rim and a contact shadow. Burning buildings, dust and embers are redrawn.
- **Speed:** everything large is baked once at screen scale and then only blitted. A full-screen bloom was tried and dropped: it more than
  halved the frame rate.

- **Vehicles, troops, people, street furniture:** one sheet (`props.png`; cells in `CELLS`, world px per art px in `SIZE`), every picture
  facing right. `paintProp` bakes each one per size and state (lit, wreck, white hit flash). Game side: `lookVehicle`, `lookUnit`,
  `lookWreck`, `lookShot`, `lookCivilian`, `lookCrystal`. Sprites overhang their hitboxes a little (a tank is 73 px drawn on a 59 px box).
  People run on 8 frames stepped by distance covered, so feet don't slide.
- **HUD:** `hud()` sets `skin`, and while it is on `rect()` and `text()` take the plum and amber colours (`SKIN`) and the pixel font. The top
  bar, block panel, boss bar and meters have their own drawings (`lookTop`, `lookBlock`, `lookBoss`, `paintBar`), with portraits cut from
  the kaiju's own sprites. Same information, same places, desktop and touch.

Vehicles special to other cities have no painted version yet.

## The Mexico City route

![All ten levels](screenshots/painted-look-mex-route.png)

Everything here is in one sheet, `city.png` (cells and body boxes in `CITY_CELLS`).

- **Fronts**: 14 more. `STREETS` lists which fronts each area uses; `frontFor` picks by hitbox size, so the same building always gets the same picture.
- **Landmarks**: ten, each cut row by row to its own hit shape (domes, twin towers, El Ángel's column), so what you see is what you can hit.
- **Backdrops**: `middle-<area>.png` and `near-<area>.png` for Reforma, park, campus, colonia, stadium and canal. Sky and mountains are shared.
  A missing file falls back to the city layers. `SMALLER` brings down ones painted at too close a range.
- **Popocatépetl**: `volcanoSky` and `volcanoPlume` follow the level's own wake state, from quiet to erupting; `duskColor` darkens the street to match.
- **Ground**: `paintStreet` follows hills and pits; `paintWater`, `paintStone` (ruins, lava rock, garden soil), `paintSeats`, `paintAcid`.
- **Raised roads**: `paintDeck` (freeway spans, falling spans and ramps), `paintPier`, `paintJam` (stopped cars), `paintRim` (stadium walkway, shut or
  open) and `paintMast` (floodlights) are drawn in code on a 3 px grid, so they fit any length. Walking surfaces are where they were.
- **Level select** exists only in the test scene. It starts the level directly and never touches a save.

## The San Francisco route

![Six of the ten levels](screenshots/painted-look-sfo.png)

Its own mood: blue hour over the bay, lavender sky, teal water, rolling fog. `SFO_LIGHT` in `src/look.ts` holds the haze, sun, street and water colours
(`MEX_LIGHT` is Mexico City's); `setLookLevel` picks the set. Shared fire, effects, people and HUD come from the Mexico City files.

- **Sheet**: `city-sfo.png`, cells in `SFO_CELLS`. `cellOf` looks there first, so a San Francisco piece can reuse a Mexico City name.
- **Backdrops**: `SFO_LEVELS` lists far, middle, near and street for each level. An empty near row is on purpose: the bridges stand in open water.
- **Drawn in code** (`src/look-sfo.ts`), because they must fit lengths and hit shapes that vary: bridge towers, cables, trusses and piers, the wooden pier,
  the roof park, the starting tunnel's slab, lanterns, hydrants and fog banks. Kaiban in the fog (`paintGhost`) is his real sprite in one flat violet.
- **Ships**: the cutter and the carrier sit with their painted decks on the game's own deck height, and sink by its numbers.
- If the sky or the sheet fails to load, the whole city keeps the old art. If one backdrop layer fails, only that layer is missing.

### What another city needs

About 14 fronts, up to 10 landmarks, 25 small pieces and 5 or 6 backdrops: roughly 700 PixelLab generations, two thirds of it backdrops (75 each).
The drawing code, fire, collapses, attacks and HUD carry over. The hand work is fitting landmarks to their hit shapes, and any ground or
hazard the city has that no painted one does yet.

## Floating names (every city, old art too)

Names over objectives, bosses and crystals, and call-outs like WINDED, go through `tag()` in `src/game.ts`, not `text()`. The world is drawn at about half
size, and `tag()` only notes the place; `drawTags()` writes them all after the world, at one size, outlined, clear of the HUD and each other. `outlined()`
is the same for the HUD lines that lie over the scene. `label()` is for lettering on a wall, which should shrink with the building.

## Fire and effects

![Buildings on fire](screenshots/painted-look-mex-fire.png)

Frames are in `fx.png` (three flames, a strip of street fire, an explosion that ends in smoke, three dust puffs), placed by `src/look.ts`. `WINDOWS` lists where
each front's windows are; **a new front needs its windows listed there or it won't show flames.**

- **Buildings**: `fireSites` picks which windows burn from the game's own heat (0..1). It starts in one room, climbs, works down last, and
  breaks out of the roof past .6. `paintScorch` draws the burning rooms and soot on the wall, so they break with it; `drawFires` in `game.ts`
  draws flames, smoke and sparks in front, following each room as its cells drop, lean or go.
- **Street and vehicles**: `paintGroundFire` for fire pools, `paintBurn` for burning vehicles and wrecks.
- **Explosions, debris, stage change**: `paintBoom`, `paintLump`, `lookMorph`.
- **Collapses**: every landing goes through `dustWall`, which here starts a `Cloud`: `paintDust` (three banks of dust behind the fighters, a
  low skirt in front), `paintSparks` and `paintSmoulder` if the building was alight. `burnt` remembers a fire for 5 seconds after the rules
  put it out, so falling sections keep burning (`drawFallingFire`) and a building that drops but stands burns down gently. Smouldering
  rubble is only a picture: it doesn't hurt anyone or spread.

![A burning tower coming down](screenshots/painted-look-mex-collapse.png)

- **Touch buttons**: `body.painted` rules at the end of `public/style.css`; the class is only set while the painted look is on.

All of it is drawing: when buildings catch, spread and take damage is unchanged.

## Attacks

![Breath, rupture, claws, heavy, Stage 3 claws, tremor](screenshots/painted-look-mex-attacks.png)

Frames are in `attacks.png` and `swings.png`. The hit stars were drawn by script; the fire puffs are the dust puffs recoloured.

- **Swings**: one trail per animation frame in `swings.png`, registered to the kaiju's own strip and drawn in his own space (`paintSwing`), so a trail
  is always on the paw. Most are cut from the trail already in his art and recoloured as three claws. If a strip is redrawn, redraw its cells.
- **Hits**: the game settles a hit on the key press, but `landBlow` holds the star and dust until the frame in `CONTACT`, at the paws or jaws.
- **Breath**: `paintBreath` runs puffs and flames along the game's own stream. `jaws` skips from the rules' mouth point to the mouth in his art.
- **Shockwaves**: `paintCrest`, rock for Tremor Slam, crystal for Seismic Rupture. Spikes rise as the wave passes and sink behind it.
- **Lava, super, quill, charging up**: `paintGlob`, `paintLava`, `paintAura`, `paintQuill`, `paintGather`.

### The other seven kaiju

![Eruption, acid, Swarm, Verdant Eruption, Atom Rave, chest cannon](screenshots/painted-look-mex-kits.png)

`src/look-fx.ts` paints their kits from two rows of `attacks.png` (stars and puffs), recoloured in code by hue: `gem` (Atomotitan, MechaKaiban's cannon),
`acid` (Belial), `venom` (Myrmex), `kelp` and `foam` (Sargathoth), `steel` (rival MechaKaiban's cannon), `fire`. The game calls each painter from the old
draw function, behind `looking()`, with the same position and size, so what you see is the hit shape: a beam's `r` is the beam's half width, a blast's `R` its radius.

`src/look-hits.ts` holds the contact frame and strike points of each blow, `[frame, [x forward of the feet, y (up is negative)], ...]` at draw size 1. If a kaiju's
sprite changes, look at the frames again and change its row; a blow with no row shows its star at once. Sargathoth's Undertow and Atomotitan's tail swing hit late,
on their crash frame, and their stars follow. MechaKaiban's shoulder check marks the spot where it meets the rival.

A new `src/look*.ts` file has to be added to the list in `build.mjs`, or the browser gets a 404 and the game does not start.

## Keeping it one style

The backdrop sets the style: about 3 world px per art px, big flat shapes, few colours, heavy plum outlines, large windows. The first fronts
and vehicles were about 1 world px per art px with thin lines, and looked like another game. Rule for new art: draw buildings at 60-75 art px
wide (Pixen, `detail: low detail`, `outline: single color outline`, "strict flat front elevation, few LARGE windows, 3 tones per colour"),
cut to 20 colours, then Scale2x twice like the backdrop. Vehicles and people: the detailed drawings cut to a half or a third of their
size, 8-9 flat colours (16 for the kiosk), a plum outline, Scale2x once. The kaiju keep their finer detail on purpose: they are the stars.

## Assets (`public/assets/look/`)

PixelLab. Fronts: `/create-image-pixen` (1 generation each, `no_background`). Backdrop: one 512x288 Pixen painting split by `/create-parallax-background` with `image` (75 generations;
90 from a description). Its layers download from `backblaze.pixellab.ai`, which the environment's network must allow.

Props: Pixen at about twice the drawn size, then `/remove-background`; run cycles from `/animate-with-text-v3` (8 frames, first and last frame
the same). 1 generation each. Car, van and bus colours are recoloured copies. HUD font: Jersey 15 (SIL Open Font License,
`hud-font-LICENSE.txt`); Pixelify Sans was tried first, but its 5 reads as an 8.

## The street: hazards, dressing, warning marks and pop-ups

![Acid burst, water main, bunting, awnings, crystal formation, rocket lock, warning marks](screenshots/painted-look-mex-street.png)

`src/look-street.ts` paints what is left of a Mexico City street, each from the size the game gives it: `paintSpout` (acid seeps, water and gas mains,
steam vents), `paintGrate`, `paintFault` and `paintHole` (sinkholes), `paintDrain` and `paintRaft` (Estadio Azteca), `paintFlag`/`paintCord` (papel
picado), `paintAwning` (market tarps), `paintBanner3`/`paintPole`/`paintSteps` (the Zócalo's flag), `paintCluster` (crystal formations),
`paintAxolotl`, `paintExit`.

Warning marks share four shapes with a dark rim, in the attack's own colour: `paintZone` (a ring where something lands, a second one closing on it),
`paintLane` (the stretch of street an attack covers, chevrons running its way), `paintSight` (an aim line) and `paintFan` (a sweep). Their centres and reach
are the numbers the old marks used. MechaKaiban's lock-on draws over the kaiju instead of behind it.

The paused, moves, block cleared and game over panels are styled in `public/style.css` under `body.painted`, which `touchFrame` sets only while the
painted level is on screen.

## The menus

![Title, City Conquered, kaiju choice, Free Play](screenshots/painted-look-menus.png)

`src/look-menu.ts` paints one picture behind the main menus and the City Conquered screen, for every city: the sunset skyline burning, and the kaiju being
chosen or played standing on a heap of rubble (`MENU_STANCE` in `src/game.ts` fits the heap to wide stances). City Conquered has a taller heap, more fires
and the stage the kaiju won at. The panels are `body.in-menu` in `public/style.css`.

It loads on the title screen and needs only the shared backdrop, street and effect sheets (`MENU` in `src/look.ts`, about 260 KB). Until they arrive, or if
one fails, the old menu shows whole. The kaiju choice then fetches the rest for the portraits.

## The intro and the endings

![The four intro scenes](screenshots/painted-look-intro.png)
![The seven endings](screenshots/painted-look-endings.png)

`src/look-story.ts`. One 512x288 Pixen painting per scene (1 generation each), with fire, light and the real sprites drawn over it: the asteroid flies, the
impact shakes (only with screen shake on), the crystals light up, and Mogurodon passes through his three stages (`EVOLVE`). Each ending illustrates its title
only, with the kaiju at Stage 3; the epilogues are still to be written (`ENDINGS` in `src/presentation.ts`).

The twelve files are about 290 KB. Enlarged they are big, so `loadStory` keeps only the ones needed next: the intro's from the title screen, an ending's when
its screen opens or the last city falls. If one is missing the old scene shows whole.
