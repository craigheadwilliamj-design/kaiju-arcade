"""Per 256-wide frame, find MechaKaiban's chest reactor and set its hue back to the base's purple (~278 deg; PixelLab drifts it to
~320 pink). The reactor is the blob of saturated pink/purple pixels (at least 20 px) nearest where it sits on the base, inside a chest
window round that point.

Usage: python3 -I tools/mechakaiban_reactor.py in.png out.png [--at X,Y]
  --at: the reactor on the strip's base frame; default 144,95 (the standing base at x=63). Attack strips start from the base shifted
        to x=20, so their reactor is at 101,95."""
import argparse, numpy as np
from PIL import Image
from scipy import ndimage as nd
ap = argparse.ArgumentParser(); ap.add_argument('src'); ap.add_argument('out'); ap.add_argument('--at', default='144,95')
a = ap.parse_args(); RX, RY = map(int, a.at.split(',')); TGT = int(278 * 256 / 360)
im = Image.open(a.src).convert('RGBA'); P = np.asarray(im).copy()
H = np.asarray(im.convert('RGB').convert('HSV')).astype(int); A = P[..., 3]; d = H[..., 0] * 360 / 256
cand = (A > 127) & (H[..., 1] > 120) & (H[..., 2] > 60) & (d >= 265) & (d < 345)
Hn = H.copy(); Hn[..., 0] = TGT; rgb = np.asarray(Image.fromarray(Hn.astype(np.uint8), 'HSV').convert('RGB'))
for i in range(im.width // 256):
    w = np.zeros_like(cand); w[max(0, RY - 45):RY + 45, i * 256 + max(0, RX - 50):i * 256 + min(256, RX + 50)] = True
    lab, k = nd.label(nd.binary_closing(cand & w, np.ones((3, 3))), np.ones((3, 3)))
    sz = nd.sum(cand & w, lab, range(1, k + 1)) if k else []; cs = nd.center_of_mass(cand & w, lab, range(1, k + 1)) if k else []
    ok = [j for j in range(k) if sz[j] >= 20]
    if not ok: print(i, 'no reactor'); continue
    big = min(ok, key=lambda j: (cs[j][0] - RY) ** 2 + (cs[j][1] - i * 256 - RX) ** 2) + 1
    reg = nd.binary_dilation(lab == big, iterations=1) & cand
    P[reg, :3] = rgb[reg]; print(i, 'reactor px', reg.sum())
Image.fromarray(P, 'RGBA').save(a.out)
