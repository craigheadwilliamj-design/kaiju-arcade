# Atomotitan Stage 3 drafts (awaiting review)

Not registered in `SPRITES`; each waits for the designer's OK before it moves to `public/assets/` (docs/ATOMOTITAN_KIT.md workflow).
All on the 142x100 base at x=57 (`AT3_NATIVE={scale:142/256,anchor:57+128*142/256}`), the second render (orange plates with the
crystal row inside).

- `idle.png` / `idle.gif`: 8-frame PixelLab breathing loop at 8 fps (seed 0).
  Eye restored (`fix_eye.py --ref atomotitan-s3.png --region 88,118,165,205 --radius 8`), pinholes filled.
- `walk.png` / `walk.gif`: 24-frame PixelLab two-step cycle at 20 fps (seed 4, `--last` the base). Eye restored as the idle
  (`--radius 10`), pinholes filled, bottom-aligned. No added body bob yet (Stage 1 and 2 got one with their bob tools once the
  designer saw the plain walk).
