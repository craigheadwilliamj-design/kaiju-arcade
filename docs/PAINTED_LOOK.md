# Painted look: Mexico City test scene

Status: **test, waiting for the designer's call.** Off everywhere in the real game. One scene only: the classic Mexico City arena
(`mex-classic`, block 5, Mogurodon Stage 2 against Tlézcatl).

- **See it:** `npm run build`, serve `dist/`, open `/?look=mex`. It opens straight on the fight. **V** (or the COMPARE ART button)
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

Still the old art: cars, troops, street props, HUD, flame shapes.

## Assets (`public/assets/look/`)

PixelLab. Fronts: `/create-image-pixen` (1 generation each) at up to 768 px tall, on a "plain flat pure magenta background", then
flood-filled out from the border. Backdrop: one 512x288 Pixen painting split by `/create-parallax-background` with `image` (75 generations;
90 from a description). Its layers download from `backblaze.pixellab.ai`, which the environment's network must allow.
