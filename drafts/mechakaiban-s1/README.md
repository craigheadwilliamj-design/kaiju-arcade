# MechaKaiban Mark I drafts

Approved and in the game: combo A as the idle (`public/assets/mechakaiban-s1-idle.png`), the walk
(`public/assets/mechakaiban-s1-walk.png`) and the light combo picks (`public/assets/mechakaiban-s1-light{1,2,3}.png`). The rest stay here for reference.

Not registered in `SPRITES`; each waits for the designer's OK before it moves to `public/assets/` and gets wired in
(docs/MECHAKAIBAN_KIT.md workflow). GIFs are 2x on a slate backdrop.

- `idle.png` / `idle.gif`: 8 frames at 8 fps, PixelLab seed 0. Rejected: he breathes and flexes like flesh.
- `idle-rig.png` / `idle-rig.gif`: 16 frames at 8 fps, rigged from the base (`tools/mechakaiban_s1_idle_rig.py`): 1px suspension settle,
  reactor pulse, fin stripes lighting in sequence, eye flicker. Nothing flexes.
- `idle-machine-pixellab-s1.png`: PixelLab re-roll, seed 1, prompted as a rigid robot (8 frames). It still redraws him a little each frame.
- `idle-A-pixellab-lights.*`: combo A, that re-roll looped twice (16 frames, 8 fps) with the rig's lights on top
  (`mechakaiban_s1_idle_rig.py --motion`).
- `idle-B-rig-parts.*`: combo B, the rig (`--parts`) plus stiff 1px moves: the head ticks up then forward, then each fist clenches.
- `walk.png` / `walk.gif` (designer: "SO good"): 24 frames at 20 fps, PixelLab seed 4, `--last` the base so it loops.

## Light combo (picks approved and in the game)

PixelLab, 8 frames each from the base shifted to x=20 (106 px in front for the punches), `--last` the shifted base so each ends in
stance. Reactor fixed with `tools/mechakaiban_reactor.py --at 101,95`. Game timing as every kaiju's combo: 24 / 21 / 20 fps.

- Picks, in `light-combo.gif` (game speed) and `light-combo-slow.gif` (8 fps): `light1-seed3` (straight piston jab, back and elbow
  thrusters), `light2-seed3` (overhand: the rear arm swings up and over and drives down), `light3-seed0` (both fists overhead, slammed
  down in front, thruster flames on impact).
- Alternates: `light1-seed0` (the forearm becomes a piston ram; `light1-seed0-piston.gif`), `light2-seed2` (straight cross with a big
  impact star), `light3-seed1` (a lower two-fisted slam).
- Rejected: the first prompt said "hammer punch" and PixelLab handed him a sledgehammer (light 1 seed 1, light 2 seeds 0 and 1). The
  re-prompt says bare fists, no weapons.

## Thruster Stampede (heavy), first try: rejected

Designer: none of these read as a shoulder ram; it should be a lowered-shoulder football tackle. Kept for reference.

PixelLab, from the base shifted to x=40 (room to brace behind and lunge in front). Reactor fixed with
`tools/mechakaiban_reactor.py --at 121,95`. Timing as Kaiban's heavy: rear 5 frames at 20 fps (once), hold 4 at 10 (loop), check 8 at
16 (once; the strip's 9th frame, the closing base, is dropped). The check's slide forward is the game's (`mkCheck`), not the art's.

- Picks, in `heavy.gif` / `heavy-slow.gif`: rear `heavy-rear-seed1` (wide brace, back and boot thrusters igniting; its last frame is
  the hold pose), hold `heavy-hold-seed0` (flames swell and flicker, he strains in place; `--last` the hold pose so it loops),
  check `heavy-check-seed1` (head down, shoulder-first ram, then plants and straightens; `--last` the shifted base).
- Alternates: rear seeds 0 and 2, hold seed 1, check seed 0 (`heavy-alt-check0-slow.gif`: more of a shove).

## Thruster Stampede (heavy), second try: the football tackle

The first tackle (now `tackle-v1/`) had him too low with the head tucked under. Designer: body up about 40%, head less tucked,
the lead arm out more. The files below are the third try (approved and in the game as `public/assets/mechakaiban-s1-heavy-{rear,hold,slam}.png`); the notes describe both.

Skeleton-posed (`tools/mechakaiban_s1_heavy_poses.py`, PixelLab `/animate-with-skeleton-v3` via `tools/pixellab_skeleton.py`, seed 0;
seed 1 dissolved into noise on two recovery frames). The base at x=40, padded to 256x256 for the skeleton (estimate:
`tools/mechakaiban-s1-skeleton.json`), cropped back to 256x192 (nothing goes above row 64). One 13-frame generation cut into
`tackle-rear` (5 frames: he sinks into a lineman's stance, leaning in, knees deep, front forearm tucked, head down) and
`tackle-check` (8: he drives off the rear leg into a near-horizontal lunge, head tucked behind the lead shoulder, thrusters
firing, then straightens up). `tackle-hold` is a 4-frame PixelLab loop from the check's first frame (flames swell, he strains in
place; seed 0). `tackle.gif` / `tackle-slow.gif` play rear, three holds, check. Same timing as Kaiban's heavy (5 at 20 fps, 4 at
10, 8 at 16).

Third try: every lean 0.6x (peak 57 -> 34 degrees), head tuck about a third, and the front arm out ahead (elbow forward, forearm
driving) instead of folded to the chest. Skeleton seed 0 (seed 1 broke up on frame 9 again); hold seed 1 (bigger flame build).

## Minigun burst (Ranged tap), first try: one arm

Designer liked it but asked for both arms firing; the one-arm files are in `guns-v1-single/`.

Mark I shows no guns, so a rotary barrel slides out of the front forearm. PixelLab from the base at x=20 (seed 0: the arm comes up
level, the barrel extends over the fist, five firing frames with muzzle flashes; seeds 1 and 2 are alternates, 1 mostly flash at the
fist, 2 a chunkier gun). None lowered the arm, so `guns-lower-seed1` is a 4-frame PixelLab ending from the gun-out frame to the
base (one last shot, the barrel retracts, the arm drops). (Was briefly in the game as 10 frames at 20 fps, muzzle (205,97).)

## Twin miniguns (approved, in the game)

Same recipe, both arms: PixelLab seed 0 raises both arms level, one above the other, a gatling barrel out of each forearm, six
frames of both firing (seeds 1 and 2: thinner pistol-like guns). `twinguns-lower-seed1` is the ending (a last volley, then the arms
drop and the barrels retract). In the game as `public/assets/mechakaiban-s1-guns.png`: seed 0 frames 1-8, then the ending's frames
1-3; 11 frames at 20 fps. Muzzles (frame px): upper (194,77) as the strip's `mouth`, lower (180,112) as `MK_GUN2` in `src/game.ts`;
the rounds alternate between them.

## Missile lock, first try: one big pod (`missile-v1/`)

A launcher pod rising off the back over the shoulder (A-D). Designer: all too large; wanted naval-style batteries on each shoulder.

## Missile lock: naval shoulder batteries (`missile-v2/`, approved I and J, in the game)

Rises from the base at x=40: prompt 1 (`up-p0-*`, cell grids tilting up) and prompt 2 (`up-p1-*`, armoured boxes whose fronts open
on rows of missile tips). Salvos (`fire-<rise>-f<seed>`) are 8-frame PixelLab runs off each rise's last frame; GIFs E-J pair them
(E/F `p0-s1`, G/H `p0-s2`, I/J `p1-s1`). Designer picked I and J: `public/assets/mechakaiban-s1-missile-rise.png` is `up-p1-s1`
frames 1-4, `-missile-fire.png` is `fire-p1-s1-f0` frames 1-8 plus the rise's frames 3-1 (the fold), `-missile-fire2.png` the same
from `fire-p1-s1-f1` (frames 1-7). All reactor-fixed with `--at 121,95`.

Designer: remove the drawn missiles as soon as they launch (the game flies its own). `fire-p1-s1-f*-clean.png`: first
`tools/mechakaiban_strip_missiles.py <fire> aim-p1-s1 <out> 3` (drops anything not attached to the robot and anything right of the
front battery), then `tools/mechakaiban_clean_trails.py <that> aim-p1-s1 <out> 3` (from frame 3 on, puts the aim pose back over
anything changed outside the two battery boxes except smoke puffs; the boxes are hard-coded for this rise). The game strips are
built from these; `missile-I-clean.gif` / `missile-J-clean.gif` preview them.

## Rocket boots (`boots-v1/`, approved K, in the game)

The standing base padded to 256x256 (feet still on row 191, 64 empty rows under them for the jets). Ignites (`ig-p<prompt>-s<seed>`):
prompt 0 straightens the legs and spreads the arms, prompt 1 keeps the hunch. Hover loops (`loop-*`) are 4-frame PixelLab closed loops
off each ignite's last frame. GIFs: K `p0-s1`, L `p1-s0`, M `p1-s1`, N `p1-s2`. Designer picked K: `mechakaiban-s1-boots-ignite.png`
is `ig-p0-s1` frames 1-4, `-boots-fly.png` is `loop-p0-s1`; soles on row 196 (`feet:196`). Reactor fixed at 144,95.

## Chest Beam Cannon (`cannon-v1/`, approved P, in the game)

From the standing base. Charges (`ch-p<prompt>-s<seed>`, 8 frames): prompt 0 opens the plates and plants him wide, prompt 1 unfolds
the chest around a charging core. Blasts (`fire-*`) and pulse loops (`hold-*`) are 4-frame PixelLab runs off each charge's last
frame (the pulse a closed loop). GIFs: P `p0-s1`, Q `p0-s2`, R `p1-s0`, S `p1-s1`. Designer picked P: `mechakaiban-s1-cannon-charge`
is `ch-p0-s1` frames 1-8, `-blast` `fire-p0-s1` frames 1-3, `-fire` `hold-p0-s1` frames 0-3, `-close` the charge's frames 8,6,4,2.
No reactor fix: the glowing core is meant to be magenta.

## Jump and fall (`jump-v1/`, approved U, in the game)

Rises (`up-p<prompt>-s<seed>`, 8 frames from the standing base): prompt 0 tucks the legs and spreads the arms; prompt 1 (fists up by
the head) shrank him mid-jump and was dropped. Fall loops (`air-*`, 4-frame closed loops) and landings (`land-*`, 8 frames ending on
the base) run off each rise's last frame. GIFs: T `p0-s0`, U `p0-s1`, V `p0-s2`. Designer picked U: `mechakaiban-s1-jump-rise` is
`up-p0-s1` frames 1-8, `-air` `air-p0-s1`, `-land` `land-p0-s1` frames 4-8 (from the touchdown).

## Run (`run-v1/` approved Run 1, in the game; `run-v2/` not used)

`run-v1`: 16-frame PixelLab runs from the standing base, closed on it. Runs 1-3 (`run-p0-*`) an upright sprint, 4-6 (`run-p1-*`) a
knuckle-gallop. Designer: the gallops are fun but stutter (each loop goes stand, gallop, stand). `run-v2`: 8-frame closed gallop
cycles off mid-gallop key poses (`keys.png`); smoother, but they changed his body too much. Designer picked Run 1 (`run-p0-s0`):
`mechakaiban-s1-run.png` is its frames 1-12, `loop:[4,11]` (frames 5 and 13 of the source match, an 8-frame stride).

## Rocket dive (`dive-v1/`, approved Dive 2, in the game)

The standing base padded to 256x256 with 64 rows of headroom (feet on the bottom row). Dives (`dv-p<prompt>-s<seed>`, 4 frames):
prompt 0 a steep dive-bomb, prompt 1 an upside-down missile dive. Slams (`sl-*`, 8 frames) run off each dive's last frame and end
on the padded base. GIFs: 1 `p0-s1`, 2 `p0-s2`, 3 `p1-s1`, 4 `p1-s2`. Designer picked 2 (the head-first ones were awkward on the
landing): `mechakaiban-s1-dive.png` is `dv-p0-s2` frames 1-4, `-slam-land.png` `sl-p0-s2` frames 1-8. Reactor fixed at 144,159.

## Boots-down pound (`pound-v1/`, approved Pound 3, in the game)

12-frame PixelLab runs from the padded base (`dv/base-up`, 64 rows of headroom), closed on it. Prompt 0 a boot hop with the fists
raised, prompt 1 a longer hover with the fists clasped like a hammer. GIFs: 1 `pd-p0-s0`, 2 `pd-p0-s2`, 3 `pd-p1-s1` (the other
three seeds are in `pd-cmp.png`). Designer picked 3: `mechakaiban-s1-pound.png` is `pd-p1-s1` frames 1-11, impact on its frame 6
(source frame 7, the fists hitting the street).

## Grab, carry and throw (`carry-v1/`, approved set 1, in the game)

From the padded base (`base-up`, 64 rows of headroom). Lifts (`gr-p<prompt>-s<seed>`, 8 frames): prompts 0-1 turned him face-on
(`gr-cmp.png`), prompt 3 (a shoulder carry) drew a barrel and scrambled him, prompt 2 (an overhead lift in profile) kept him facing
right. Off prompt 2's last frames: `carry-*` (4-frame closed loop), `cwalk-*` (8-frame closed loop), `throw-*` (8 frames ending on
the base). GIFs draw a stand-in car at the hold points. Designer picked 1 (`p2-s0`): `mechakaiban-s1-grab.png` is `gr-p2-s0` frames
1-8, `-carry` `carry-p2-s0`, `-carry-walk` `cwalk-p2-s0`, `-throw` `throw-p2-s0` frames 1-8. Hold points: low in front (196,255)
while gripping, then the top of the fists (the mean x of the top 22 rows, the top row).

## Crouch (`crouch-v1/`, approved Crouch 4, in the game)

8-frame PixelLab drops from the standing base. Prompts 0-1 only got him to ~86% of his height (`cd-cmp.png`); prompts 2-3 went
lower (`cd2-cmp.png`): 2 a deep squat (79-85%), 3 a flat take-cover crouch (61-69%). Hold loops (`hold-*`, 4-frame closed) off each
last frame. GIFs: 1 `p3-s0`, 2 `p3-s1`, 3 `p3-s2`, 4 `p2-s0` (the dotted line is the crouched hitbox). Designer picked 4:
`mechakaiban-s1-crouch-down.png` is `cd-p2-s0` frames 1-8, `-crouch` `hold-p2-s0`, `-crouch-up` `cd-p2-s0` frames 7-0.

## Climb v1 (superseded by v3)

Three sets, one per grab seed (s0/s1/s2), each played as grab → climb loop ×2 → wall punch → climb → mantle. GIFs: `climb-v1/climb-{A,B,C}-{game,slow}.gif` (A=s0, B=s1, C=s2; slow is 2.5×). The brick strip is a stand-in for the building.

- **Grab** (5 frames): PixelLab animate from `base-up.png`, prompt "jumps up onto a tall vertical wall… (the wall itself is not drawn)". PixelLab still drew a thin wall edge, which `erase_wall.py` removed (thin vertical strokes ≥14 px tall).
- **Climb** (8 frames): a closed loop, cling to cling, hand over hand.
- **Punch** (8 frames): PixelLab keeps drawing the fist swinging *back* off the wall, not into it. Image-edit impact keys put him standing on the ground instead. These are the best of nine tries.
- **Mantle** (9 frames): from the cling to the standing base.

## Climb v2 (superseded by v3)

Designer on v1: "These are all very gallop-y up the side of the building. He needs to go hand over hand." So the loop is no
longer free-prompted. `tools/mechakaiban_s1_climb_poses.py` rigs it on his skeleton (`climb_sheet.png`): the torso stays
upright and still, pushed up to the wall, and only the limbs move. One hand reaches high while the other pulls down at the
chest, and the opposite knee steps up. Loop: PixelLab skeleton-v3 from the base at x=40, seeds 2 and 3 (seed 1 dropped to a
standing frame). The punch uses the same rig (`punch_sheet.png`). He leans back off the wall holding on with the rear hand,
cocks the front fist, then drives it in at chest height; the skeleton stops PixelLab swinging it away from the wall. Its
alpha is thresholded (PixelLab ghosted the wind-up). Grab (base → loop frame 0) and mantle (loop frame 0 → base) are plain
animate. Drawn wall and ledge lines are erased with `tools/mechakaiban_erase_wall.py` and `tools/mechakaiban_erase_lines.py`.
GIFs `climb2-{2,3}-{game,slow}.gif`: grab → climb ×2 → punch → climb → mantle.

## Climb v3: fist-jam loop (concept check)

Designer: "what if he just jams his fists into the wall to pull himself up". `fist.json` from
`tools/mechakaiban_s1_climb_poses.py` (`fist_sheet.png`): the same steady body and stepping legs as v2. Each arm buries its fist
high, slides it down to the chest as he hauls up, rips it out and cocks it back, then jabs it in higher. The arms are half a
cycle apart. Skeleton-v3 seeds 2, 3 and 4 (seed 4 throws a little rubble). Loop-only GIFs `fist-{2,3,4}-{game,slow}.gif` on a
scrolling stand-in wall. Grab, punch and mantle get rebuilt on whichever loop is picked.

Picked: seed 4 ("option 3"). The full set on it is `fclimb-{game,slow}.gif` (grab → climb ×2 → punch → climb → mantle):
- grab (`grab.png`): animate from the base at x=40 to loop frame 0, seed 4. He leaps and punches a fist in high, with a spark.
- punch (`punch.png`): skeleton `punch.json` from loop frame 4, seed 5. He winds back, then drives the fist in at chest height
  and throws up rubble.
- mantle (`mantle.png`): animate from loop frame 0 to the base, seed 4.

## Swim v1 (picked: Plank 1)

Designer: "he of all characters do not need a 'swim'. arms to the sides, level like a plank body, thrusters from the feet,
subtle bob for effect". `plank.json` from `tools/mechakaiban_s1_swim_poses.py` (`plank_sheet.png`) is the standing skeleton turned
90 degrees: level, legs straight back, arms flat along his sides, with a +-2px bob and a +-1.5 degree pitch. PixelLab skeleton-v3
seeds 1-3 drew the boot flames. Each strip's last frame broke the pose (seed 1 stood up), so the GIFs loop the first 7.
`plank-{1,2,3}-{game,slow}.gif` show him with the stand-in water surface at frame row 148, which rides his back like a surfaced
sub. (Crawl, cruise and tread loops were tried before the designer's note and dropped.)

## Crouched minigun (`crouch-guns-v1/`, picked A: `strip-1.png`, in the game)

There was no crouched firing pose, so a minigun burst from the crouch stood him up into `rangedStand`. These start from the crouch
hold (`crouch.png` frame 0 moved left to x=20, like the standing guns, `MK1_LEFT`). PixelLab 8 frames: "staying low in a deep crouch"
he raises both arms level, a gatling slides out of each forearm, and both fire. Then a 4-frame ending ("one last burst, the
barrels retract, the arms drop") back to the crouch. 12 frames each, reactor-fixed at 101,95. Seed 0 stood nearly all the way up
(`rejected-seed0-stands-up.png`). Seeds 1 and 2 rise about 10px to aim (top row 49 to 36/39; standing is 11). GIFs
`cgun-{1,2}-{game,slow}.gif`: crouch hold, the strip at 20 fps, crouch hold.
