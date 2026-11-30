import sys, numpy as np
from PIL import Image, ImageSequence
from scipy import ndimage as nd

def clear_frame(rgba, bg, tol_in=34, tol_out=60):
    a = np.asarray(rgba.convert('RGBA')).astype(np.float32)
    rgb = a[..., :3]
    d = np.sqrt(((rgb - bg) ** 2).sum(-1))
    cand = d < tol_out
    lab, n = nd.label(cand)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bgmask = np.isin(lab, list(edge))
    alpha = np.full(d.shape, 255, np.float32)
    # soft edge: inside bg region, alpha ramps with distance from bg colour
    soft = np.clip((d - tol_in) / (tol_out - tol_in), 0, 1) * 255
    alpha[bgmask] = soft[bgmask]
    # erode halo: pixels adjacent to bg get slightly reduced alpha
    out = a.copy(); out[..., 3] = alpha
    return Image.fromarray(out.astype(np.uint8), 'RGBA')

# Output goes to public/mascot/<name>-calm.webp. The /mascot/* path is cached `immutable` for a year, so a
# re-encode must get a NEW file name (bump the suffix) or every returning device keeps the old pace.
def run(src, dst, bg):
    im = Image.open(src)
    frames, durs = [], []
    for fr in ImageSequence.Iterator(im):
        durs.append(fr.info.get('duration') or 100)  # keep the source pace; 40ms made Lexi flicker
        frames.append(clear_frame(fr, np.array(bg, np.float32)))
    frames[0].save(dst, save_all=True, append_images=frames[1:], duration=durs, loop=0, lossless=False, quality=88, method=6, exact=True)

if __name__ == '__main__':
    src, dst = sys.argv[1], sys.argv[2]
    bg = Image.open(src).convert('RGB').getpixel((1, 1))
    run(src, dst, bg)
