"""Pre-compute meadow sway map (R=sway weight, G=per-flower phase, B=stem pivot offset)
and export flower perch anchors for butterflies.
Run: python scripts/build-sway-map.py
"""
import json
from pathlib import Path
import cv2
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
CLEAN_PATH = ROOT / "scripts" / "meadow-cleaned-2688.jpg"
OUT_PNG = ROOT / "public" / "assets" / "meadow-sway-map.png"
OUT_PERCHES = ROOT / "public" / "assets" / "flower-perches.json"


def main():
    bgr = cv2.imread(str(CLEAN_PATH))
    if bgr is None:
        raise FileNotFoundError(CLEAN_PATH)
    H, W = bgr.shape[:2]
    hsv = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV)
    b, g, r = cv2.split(bgr)

    # 1) Sky vs Meadow segmentation: blue/bright sky in upper region
    is_sky_color = (b.astype(np.int32) > g.astype(np.int32) + 8) & (b.astype(np.int32) > r.astype(np.int32) + 18)
    is_bright_cloud = (b > 170) & (g > 170) & (r > 165) & (np.arange(H)[:, None] < H * 0.56)
    sky = ((is_sky_color | is_bright_cloud) & (np.arange(H)[:, None] < H * 0.65)).astype(np.uint8)
    sky = cv2.morphologyEx(sky, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
    sky = cv2.morphologyEx(sky, cv2.MORPH_OPEN, np.ones((9, 9), np.uint8))

    # Smooth horizon mask
    meadow_mask = 1.0 - cv2.GaussianBlur(sky.astype(np.float32), (0, 0), 5.0)
    # Depth gradient from ~0.40 down to 1.0
    yy = np.linspace(0.0, 1.0, H, dtype=np.float32)[:, None]
    depth_grad = np.clip((yy - 0.36) / 0.64, 0.0, 1.0)
    # Emphasize grass tips via local vertical luminance gradient
    gray = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255.0
    hp = np.clip(np.abs(cv2.Laplacian(gray, cv2.CV_32F)) * 3.0, 0.0, 0.35)
    sway_r = np.clip(meadow_mask * (0.18 + 0.72 * (depth_grad ** 1.15) + hp * 0.25), 0.0, 1.0)
    # Zero out upper sky cleanly
    sway_r[yy[:, 0] < 0.32] = 0.0

    # 2) Flower head segmentation (white, pink, blue, yellow)
    h_ch, s_ch, v_ch = cv2.split(hsv)
    in_meadow = (meadow_mask > 0.6) & (yy > 0.44)
    white_fl = (s_ch < 48) & (v_ch > 205) & in_meadow
    pink_fl = ((h_ch >= 140) | (h_ch <= 8)) & (s_ch > 55) & (v_ch > 135) & in_meadow
    blue_fl = (h_ch >= 95) & (h_ch <= 130) & (s_ch > 65) & (v_ch > 120) & in_meadow
    yellow_fl = (h_ch >= 18) & (h_ch <= 34) & (s_ch > 110) & (v_ch > 155) & in_meadow

    flowers_raw = (white_fl | pink_fl | blue_fl | yellow_fl).astype(np.uint8)
    flowers_raw = cv2.morphologyEx(flowers_raw, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    flowers_raw = cv2.morphologyEx(flowers_raw, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))

    n_comp, labels, stats, centroids = cv2.connectedComponentsWithStats(flowers_raw, 8)
    phase_g = np.zeros((H, W), np.uint8)
    pivot_b = np.zeros((H, W), np.uint8)

    rng = np.random.default_rng(42)
    perches = []
    for cid in range(1, n_comp):
        area = int(stats[cid, cv2.CC_STAT_AREA])
        if 28 <= area <= 2600:
            comp_mask = labels == cid
            phase_val = int(rng.integers(16, 255))
            cx, cy = float(centroids[cid][0]), float(centroids[cid][1])
            # Pivot 40..120px below flower head depending on depth (cy / H)
            depth_t = np.clip((cy / H - 0.45) / 0.55, 0.0, 1.0)
            pivot_px = 40.0 + 80.0 * depth_t
            pivot_u8 = int(np.clip(round((pivot_px / 140.0) * 255.0), 1, 255))
            phase_g[comp_mask] = phase_val
            pivot_b[comp_mask] = pivot_u8
            if area >= 80 and 0.08 * W < cx < 0.92 * W and 0.48 * H < cy < 0.92 * H:
                perches.append({
                    "x": round(cx / W, 4),
                    "y": round(cy / H, 4),
                    "area": area,
                    "phase": phase_val,
                })

    # Keep top 16 well-distributed flower perches
    perches.sort(key=lambda p: p["area"], reverse=True)
    selected_perches = []
    for p in perches:
        if all(np.hypot(p["x"] - q["x"], p["y"] - q["y"]) > 0.07 for q in selected_perches):
            selected_perches.append({"x": p["x"], "y": p["y"], "phase": p["phase"]})
        if len(selected_perches) >= 14:
            break

    # Downsample 2x to 1344x756 (R smooth, G/B nearest)
    tw, th = W // 2, H // 2
    r_u8 = np.clip(sway_r * 255.0, 0, 255).astype(np.uint8)
    r_small = cv2.resize(r_u8, (tw, th), interpolation=cv2.INTER_AREA)
    g_small = cv2.resize(phase_g, (tw, th), interpolation=cv2.INTER_NEAREST)
    b_small = cv2.resize(pivot_b, (tw, th), interpolation=cv2.INTER_NEAREST)

    # OpenCV saves BGR
    sway_bgr = np.dstack([b_small, g_small, r_small])
    cv2.imwrite(str(OUT_PNG), sway_bgr, [cv2.IMWRITE_PNG_COMPRESSION, 9])
    OUT_PERCHES.write_text(json.dumps(selected_perches, indent=2), encoding="utf-8")
    print(f"Saved {OUT_PNG} ({tw}x{th}), {len(selected_perches)} flower perches -> {OUT_PERCHES}")


if __name__ == "__main__":
    main()
