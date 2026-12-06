# Atomotitan — kit design

Status: **Stage 1 art started; kit not implemented.** Stage 1 has a base still, idle and walk in the game (`SPRITES.Atomotitan`
in `src/presentation.ts`). Every other move still plays the shared M4 moveset and shows the idle frame until its strip lands.
The numbers below are provisional starting points in `src/config.ts` style; tune them in play.

## Identity (from the designer)

- **The brief:** "the classic tokusatsu experience. He hits hard and shoots a laser beam." He's the straightforward,
  iconic giant monster: heavy melee plus a charged atomic breath beam. No trap or swarm gimmick.
- **Look (Stage 1):** a low-slung green dinosaur with a long tail, rust-orange dorsal plates in two staggered rows, a tan
  ribbed belly, small clawed arms and a yellow eye (the designer's art, `public/assets/atomotitan-s1.png`).
- **Roster card:** ratings Damage 4 / Speed 3 / Resistance 4 / Range 4 (`ROSTER` in `src/presentation.ts`). The colour
  (`#93a2b4`) and the ending title (`'TBD'`) are still placeholders until the designer gives them.
- **Campaign:** Tokyo final boss (`tyo`, *Atomotitan Arena*), the final city and the final unlock.
- **Play pattern: charge and release.** Fighting builds charge in his dorsal plates (they light up from tail to head).
  He spends the charge on his big atomic moves. He's a final-boss all-rounder: no glaring weakness, nothing extreme.

## Status and hazard

The brief is classic tokusatsu, so he skips a bespoke status and trap like the others have (burning, corrosion, poison,
Tangled). **Open question for the designer:** should the beam leave anything behind? Options: nothing (pure damage), short
scorch marks that fade, or a light "irradiated" damage-over-time. Default until answered: **nothing**, so it's pure damage.

## Plate charge (core mechanic, proposed)

- `plateCharge` 0..1, shown as the plates glowing in segments from tail to head (an overlay on every strip, drawn by
  the game, so the art doesn't need lit variants).
- **Gains:** melee hits that connect (`chargePerHit`), buildings toppled (`chargePerBuilding`), and holding the beam
  wind-up (below).
- **Spent by:** the breath beam (scales with charge) and the Ultimate.

## Moveset (proposed; confirm before rigging)

| Input | Move | Notes |
|---|---|---|
| Light ×3 | **Claw–claw–tail** | Two claw rakes, then a spinning tail swipe behind and in front. Hits hard (Damage 4). |
| Heavy (hold) | **Stomp / body slam** | Rears up on the hind legs and slams down. Shockwave along the street; holding charges it (super armour while charging). |
| Ranged (hold) | **Atomic breath** | The signature move. The plates light rear to front during the wind-up, then a straight beam fires from the jaws. Holding longer widens it and makes it last longer; a full plate charge turns it into a sweep. |
| Crouch + light | **Ground pound** | The shared pound. |
| Dive | **Tail drop** | Air-to-ground slam with the tail. |
| Grab / carry / throw | Jaws or claws | Standard. |
| Ultimate | **Atomic pulse** | Plates flare, a roar, and a radial blast ring from his whole body. Then a full-power beam sweep if he has the charge. |

## Stage 1 art (in progress)

- **Workflow rule (designer):** send preview GIFs of every new strip and wait for approval *before* registering it in
  `SPRITES` or rigging it into the game. Nothing goes in unreviewed.

- **Base:** the designer's art keyed with `tools/key_render.py` (grid 10.355 x 9.810, the non-square measurement: it keeps
  the art's 2:1 proportions better than `--square`). A 165x84 sprite at x=45, feet on row 191 of a 256x192 frame:
  `AT1_NATIVE={scale:165/256,anchor:45+128*165/256}`.
- **Idle:** a 9-frame PixelLab breathing loop (`tools/pixellab_animate.py`, seed 0) at 8 fps: chest swell, head bob, slight jaw, tail sway.
- **Walk (approved):** a 24-frame PixelLab two-step cycle at 20 fps (seed 4, `--frames 24 --last` the base so it loops; the
  first 9-frame roll only stepped one leg and snapped back). Bottom-aligned with `tools/bottom_align.py`, then
  `tools/atomotitan_s1_bob.py --amp 2.5 --lift 0.5` adds the body bob the designer asked for: the body dips 3px just
  after each footfall (frames 1 and 13) and rises 2px at mid-stride, the legs flex between hip (row 160) and ground,
  and the head and tail trail by 1 and 2 frames.
- **Idle (approved).**
- **Clean-up on both:** PixelLab turned the yellow eye red after frame 0. `tools/fix_eye.py --ref atomotitan-s1.png
  --region 120,138,190,206 --radius 6` restores it. Then `fill_pinholes.py` and `remove_specks.py`.
- **Next strips** (once the designer has reviewed idle and walk): run, jump (rise, air, land), crouch (down, loop, up),
  light ×3, heavy (rear, hold, slam), breath (wind-up, loop, end, with a `mouth` point), climb (grab, loop, punch, mantle),
  grab, carry, throw, dive, slam-land, Ultimate. Attack strips need room in front of the snout, so they'll want a
  shifted or halved base like Sargathoth's `SG1_LEFT`.
