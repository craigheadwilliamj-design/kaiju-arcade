# Atomotitan Stage 3 drafts (awaiting review)

Not registered in `SPRITES`; each waits for the designer's OK before it moves to `public/assets/` (docs/ATOMOTITAN_KIT.md workflow).

- `idle` — 8 PixelLab frames at 8 fps from `atomotitan-s3.png`, seed 2, `--last` the base (seeds 0 and 1 drifted off model: the
  belly ballooned and the tail flattened). Eye restored with `fix_eye.py --region 100,125,165,195`.
- `walk` — 24 PixelLab frames at 20 fps, seed 4, `--last` the base. Not bottom-aligned or bobbed yet. Eye restored where the head
  tracked (`--max-err 2500`); frames 5, 7, 9, 17, 19 and 22 still need it painted.
