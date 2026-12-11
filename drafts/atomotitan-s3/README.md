# Atomotitan Stage 3 drafts (awaiting review)

Not registered in `SPRITES`; each waits for the designer's OK before it moves to `public/assets/` (docs/ATOMOTITAN_KIT.md workflow).
All on the 106x81 base at x=75 (`AT3_NATIVE={scale:106/256,anchor:75+128*106/256}`).

- `idle.png` / `idle.gif`: 8-frame PixelLab breathing loop at 8 fps (seed 0). Breath specks off the jaws removed (`remove_specks.py`
  max 20), eye restored (`fix_eye.py --ref atomotitan-s3.png --region 105,135,150,190 --radius 8`), pinholes filled.
- `walk.png` / `walk.gif`: 24-frame PixelLab two-step cycle at 20 fps (seed 4, `--last` the base). Eye restored as the idle
  (`--radius 10`), pinholes filled, bottom-aligned. No added body bob yet (Stage 1 and 2 got one with their bob tools once the
  designer saw the plain walk).
