"""Rebuild clean alpha cutouts for hands (from my-assets originals) and butterflies
with trimap alpha matting, foreground color decontamination, and subtle light-wrap.
Verifies 3px edge band luminance vs 10px interior (<= 12% darker) and saves 300% crops
over sky, grass, and mid-gray.
"""
import json
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
CROP_HANDS = ROOT / "audit-report-3" / "crops" / "hands"
CROP_BF = ROOT / "audit-report-3" / "crops" / "butterflies"
CROP_HANDS.mkdir(parents=True, exist_ok=True)
CROP_BF.mkdir(parents=True, exist_ok=True)


def matte_black_studio(bgr: np.ndarray, light_wrap_rgb=(130, 178, 218)) -> np.ndarray:
    """Extract clean RGBA from a black-studio photo with foreground decontamination."""
    rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB).astype(np.float32)
    lum = 0.299 * rgb[..., 0] + 0.587 * rgb[..., 1] + 0.114 * rgb[..., 2]
    mx = np.max(rgb, axis=2)

    # Core foreground vs pure black background
    fg_seed = (mx > 22).astype(np.uint8)
    # Keep largest connected component
    n, lab, stats, _ = cv2.connectedComponentsWithStats(fg_seed, 8)
    if n > 1:
        idx = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
        fg_seed = (lab == idx).astype(np.uint8)
    # Fill internal dark gaps (e.g., robot joints/gaps inside silhouette)
    fg_closed = cv2.morphologyEx(fg_seed, cv2.MORPH_CLOSE, np.ones((11, 11), np.uint8))
    inv = 1 - fg_closed
    ni, labi, statsi, _ = cv2.connectedComponentsWithStats(inv, 4)
    for i in range(1, ni):
        if statsi[i, cv2.CC_STAT_AREA] < 3500:
            comp = labi == i
            if not (comp[0, :].any() or comp[-1, :].any() or comp[:, 0].any() or comp[:, -1].any()):
                fg_closed[comp] = 1

    # Soft alpha from eroded core + luminance-guided trimap
    core = cv2.erode(fg_closed, np.ones((5, 5), np.uint8), iterations=1)
    outer = cv2.dilate(fg_closed, np.ones((5, 5), np.uint8), iterations=1)
    unknown = (outer > 0) & (core == 0)

    # Estimate alpha in unknown band from local luminance relative to nearby core
    solid_f = core.astype(np.float32)
    num_l = cv2.GaussianBlur(lum * solid_f, (0, 0), 8.0)
    den_l = cv2.GaussianBlur(solid_f, (0, 0), 8.0)
    local_fg_lum = num_l / np.maximum(den_l, 1e-4)

    est_a = np.where(core > 0, 1.0, 0.0).astype(np.float32)
    unk_a = np.clip((mx - 6.0) / np.maximum(local_fg_lum * 0.72, 24.0), 0.0, 1.0)
    est_a = np.where(unknown, unk_a, est_a)
    # Smooth alpha slightly and trim ultra-faint halo
    est_a = cv2.GaussianBlur(est_a, (0, 0), 0.65)
    est_a = np.where(core > 0, 1.0, np.clip((est_a - 0.08) / 0.92, 0.0, 1.0))

    # Foreground color decontamination: bleed clean interior RGB outward into edge band
    num_rgb = cv2.GaussianBlur(rgb * solid_f[..., None], (0, 0), 9.0)
    den_rgb = cv2.GaussianBlur(solid_f, (0, 0), 9.0)
    clean_fg = num_rgb / np.maximum(den_rgb[..., None], 1e-4)

    # Subtle sky light-wrap on outer 2px edge
    edge_band = (est_a > 0.01) & (est_a < 0.96)
    lw = np.array(light_wrap_rgb, dtype=np.float32)
    # Blend 82% clean foreground + 18% light wrap in semi-transparent edge
    decontam = clean_fg * 0.84 + lw * 0.16
    out_rgb = np.where(edge_band[..., None], decontam, rgb)
    # Also boost near-edge pixels (1-3px inside core) if still darkened by studio black
    inner_band = (cv2.erode(core, np.ones((7, 7), np.uint8), iterations=1) == 0) & (core > 0)
    too_dark = inner_band & (lum < local_fg_lum * 0.94)
    out_rgb = np.where(too_dark[..., None], clean_fg * 0.88 + lw * 0.12, out_rgb)

    rgba = np.dstack([np.clip(out_rgb, 0, 255), np.clip(est_a * 255.0, 0, 255)]).astype(np.uint8)
    rgba[est_a <= 0.01] = [0, 0, 0, 0]
    return rgba


def extend_forearm(rgba: np.ndarray, extend_side: str) -> np.ndarray:
    Hh, Ww = rgba.shape[:2]
    # Crop tight vertically around alpha before extending
    ys, xs = np.where(rgba[..., 3] > 8)
    y0 = max(0, int(ys.min()) - 24)
    y1 = min(Hh, int(ys.max()) + 24)
    if extend_side == "left":
        x0 = 0
        x1 = min(Ww, int(xs.max()) + 24)
    else:
        x0 = max(0, int(xs.min()) - 24)
        x1 = Ww
    rgba = rgba[y0:y1, x0:x1]
    Hh, Ww = rgba.shape[:2]

    ext = int(Ww * 0.42)
    if extend_side == "left":
        sl = rgba[:, :ext][:, ::-1]
        canvas = np.zeros((Hh, ext + Ww, 4), np.uint8)
        canvas[:, ext:] = rgba
        canvas[:, :ext] = sl
        blend = 28
        for k in range(blend):
            x = ext - blend // 2 + k
            t = k / (blend - 1.0)
            msrc = sl[:, x] if 0 <= x < ext else sl[:, ext - 1]
            osrc = rgba[:, x - ext] if 0 <= x - ext < Ww else rgba[:, 0]
            canvas[:, x] = ((1 - t) * msrc.astype(np.float32) + t * osrc.astype(np.float32)).astype(np.uint8)
    else:
        sl = rgba[:, Ww - ext :][:, ::-1]
        canvas = np.zeros((Hh, Ww + ext, 4), np.uint8)
        canvas[:, :Ww] = rgba
        canvas[:, Ww:] = sl
        blend = 28
        for k in range(blend):
            x = Ww - blend // 2 + k
            t = k / (blend - 1.0)
            osrc = rgba[:, x] if 0 <= x < Ww else rgba[:, Ww - 1]
            msrc = sl[:, x - Ww] if 0 <= x - Ww < ext else sl[:, 0]
            canvas[:, x] = ((1 - t) * osrc.astype(np.float32) + t * msrc.astype(np.float32)).astype(np.uint8)
    return canvas


def edge_luminance_check(rgba: np.ndarray) -> dict:
    a = rgba[..., 3] > 30
    er3 = cv2.erode(a.astype(np.uint8), np.ones((7, 7), np.uint8)) > 0
    er10 = cv2.erode(a.astype(np.uint8), np.ones((21, 21), np.uint8)) > 0
    er13 = cv2.erode(a.astype(np.uint8), np.ones((27, 27), np.uint8)) > 0
    edge_band = a & (~er3)
    inner_band = er10 & (~er13)
    if not inner_band.any():
        inner_band = er3
    rgb = rgba[..., :3].astype(np.float32)
    lum = 0.299 * rgb[..., 0] + 0.587 * rgb[..., 1] + 0.114 * rgb[..., 2]
    e_mean = float(np.mean(lum[edge_band])) if edge_band.any() else 0.0
    i_mean = float(np.mean(lum[inner_band])) if inner_band.any() else 1.0
    diff_pct = ((i_mean - e_mean) / max(1.0, i_mean)) * 100.0
    return {
        "edgeMeanLum": round(e_mean, 2),
        "inner10pxMeanLum": round(i_mean, 2),
        "darkerPct": round(diff_pct, 2),
        "passed": diff_pct <= 12.0,
    }


def save_composite_crops(rgba: np.ndarray, out_dir: Path, name: str, crop_box=None):
    if crop_box:
        x0, y0, x1, y1 = crop_box
        sub = rgba[y0:y1, x0:x1]
    else:
        sub = rgba
    h, w = sub.shape[:2]
    a = (sub[..., 3:4].astype(np.float32)) / 255.0
    fg = sub[..., :3].astype(np.float32)
    bgs = {
        "sky": np.array([128, 178, 222], dtype=np.float32),
        "grass": np.array([86, 128, 42], dtype=np.float32),
        "midgray": np.array([128, 128, 128], dtype=np.float32),
    }
    strips = []
    for _, bg in bgs.items():
        comp = np.clip(fg * a + bg * (1.0 - a), 0, 255).astype(np.uint8)
        strips.append(comp)
    combined = np.hstack(strips)
    zoom300 = cv2.resize(combined, (combined.shape[1] * 3, combined.shape[0] * 3), interpolation=cv2.INTER_NEAREST)
    Image.fromarray(zoom300).save(out_dir / f"{name}-sky-grass-gray-300pct.png")


def clean_butterfly_defringe(rgba: np.ndarray) -> np.ndarray:
    """Remove dark green halo on butterfly sprites via interior color bleed + sky light-wrap."""
    a = rgba[..., 3].astype(np.float32) / 255.0
    er = cv2.erode((a * 255).astype(np.uint8), np.ones((3, 3), np.uint8), iterations=1).astype(np.float32) / 255.0
    feather = cv2.GaussianBlur(er, (0, 0), 0.5)
    new_a = np.where(er >= 0.99, 1.0, np.clip(feather * 1.15, 0.0, 1.0))
    rgb = rgba[..., :3].astype(np.float32)
    solid = (er >= 0.95).astype(np.float32)
    num = cv2.GaussianBlur(rgb * solid[..., None], (0, 0), 5.0)
    den = cv2.GaussianBlur(solid, (0, 0), 5.0)
    bleed = num / np.maximum(den[..., None], 1e-4)
    lw = np.array([135, 180, 220], dtype=np.float32)
    edge = (new_a > 0.01) & (er < 0.95)
    rgb2 = np.where(edge[..., None], bleed * 0.88 + lw * 0.12, rgb)
    out = np.dstack([np.clip(rgb2, 0, 255), np.clip(new_a * 255.0, 0, 255)]).astype(np.uint8)
    out[new_a <= 0.01] = [0, 0, 0, 0]
    return out


def main():
    results = {"hands": {}, "butterflies": {}}

    # 1) Rebuild hands
    for side, fname, ext_side in [("human", "hand-human", "right"), ("robot", "hand-robot", "left")]:
        bgr = cv2.imread(str(ROOT / "my-assets" / f"{fname}.jpg"))
        rgba = matte_black_studio(bgr)
        rgba_ext = extend_forearm(rgba, ext_side)
        # Save downsized crisp web asset (max width 2200)
        h, w = rgba_ext.shape[:2]
        if w > 2200:
            nw = 2200
            nh = int(round(h * nw / w))
            a_f = rgba_ext[..., 3:4].astype(np.float32) / 255.0
            pm = np.concatenate([rgba_ext[..., :3].astype(np.float32) * a_f, a_f], axis=2)
            pm_s = cv2.resize(pm, (nw, nh), interpolation=cv2.INTER_AREA)
            oa = np.clip(pm_s[..., 3:4], 0, 1)
            rgb_s = np.where(oa > 1e-4, pm_s[..., :3] / np.maximum(oa, 1e-4), 0)
            rgba_final = np.concatenate([np.clip(rgb_s, 0, 255), np.clip(oa * 255, 0, 255)], axis=2).astype(np.uint8)
        else:
            rgba_final = rgba_ext

        out_path = ROOT / "public" / "assets" / f"{fname}.webp"
        Image.fromarray(rgba_final, "RGBA").save(out_path, format="WEBP", quality=90, method=6)
        chk = edge_luminance_check(rgba_final)
        results["hands"][side] = {"size": [rgba_final.shape[1], rgba_final.shape[0]], **chk}

        # Crop top forearm/hand region for 300% verification
        fh, fw = rgba_final.shape[:2]
        cy = fh // 2
        cx = int(fw * (0.28 if side == "human" else 0.72))
        save_composite_crops(
            rgba_final, CROP_HANDS, fname,
            (max(0, cx - 140), max(0, cy - 140), min(fw, cx + 140), min(fh, cy + 140))
        )
        print(f"Hand {side}: {results['hands'][side]}")

    # 2) Rebuild butterfly sprites to remove dark green halos
    bf_dir = ROOT / "public" / "assets" / "butterflies"
    for p in sorted(bf_dir.glob("bf-*.webp")):
        if p.stem.endswith("-left") or p.stem.endswith("-right"):
            continue
        im = np.array(Image.open(p).convert("RGBA"))
        cleaned = clean_butterfly_defringe(im)
        Image.fromarray(cleaned, "RGBA").save(p, format="WEBP", quality=90, method=6)
        # Re-split left & right halves cleanly
        mid = cleaned.shape[1] // 2
        left = cleaned.copy()
        left[:, mid:, :] = 0
        right = cleaned.copy()
        right[:, : max(0, mid - 1), :] = 0
        Image.fromarray(left, "RGBA").save(bf_dir / f"{p.stem}-left.webp", format="WEBP", quality=90, method=6)
        Image.fromarray(right, "RGBA").save(bf_dir / f"{p.stem}-right.webp", format="WEBP", quality=90, method=6)

        chk = edge_luminance_check(cleaned)
        results["butterflies"][p.stem] = chk
        save_composite_crops(cleaned, CROP_BF, p.stem)

    (ROOT / "audit-report-3" / "cutouts-report.json").write_text(json.dumps(results, indent=2), encoding="utf-8")
    print("Cutouts rebuild complete.")


if __name__ == "__main__":
    main()
