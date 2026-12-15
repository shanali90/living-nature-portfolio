"""Build 2D triangulated skinned meshes + skeleton config for human & robot hands.
Outputs:
  - src/config/handSkeletons.ts
  - public/assets/hand-human-mesh.json
  - public/assets/hand-robot-mesh.json
"""
import json
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
from scipy.spatial import Delaunay

ROOT = Path(__file__).resolve().parent.parent

# Annotated normalized (0..1) skeleton joints per hand
# Bone 0 = wrist/palm (root), then thumb (2 joints), index/middle/ring/pinky (3 joints each)
SKELETONS = {
    "human": {
        "bones": [
            # 0: wrist / palm root
            {"id": "wrist", "parent": -1, "x": 0.48, "y": 0.56, "tipX": 0.34, "tipY": 0.44, "finger": "palm"},
            # 1-2: thumb (2 joints)
            {"id": "thumb_1", "parent": 0, "x": 0.39, "y": 0.50, "tipX": 0.30, "tipY": 0.52, "finger": "thumb"},
            {"id": "thumb_2", "parent": 1, "x": 0.30, "y": 0.52, "tipX": 0.21, "tipY": 0.51, "finger": "thumb"},
            # 3-5: index (3 joints -> tip at 0.011, 0.148)
            {"id": "index_1", "parent": 0, "x": 0.27, "y": 0.22, "tipX": 0.17, "tipY": 0.19, "finger": "index"},
            {"id": "index_2", "parent": 3, "x": 0.17, "y": 0.19, "tipX": 0.09, "tipY": 0.17, "finger": "index"},
            {"id": "index_3", "parent": 4, "x": 0.09, "y": 0.17, "tipX": 0.011, "tipY": 0.148, "finger": "index"},
            # 6-8: middle (3 joints)
            {"id": "middle_1", "parent": 0, "x": 0.28, "y": 0.30, "tipX": 0.21, "tipY": 0.29, "finger": "middle"},
            {"id": "middle_2", "parent": 6, "x": 0.21, "y": 0.29, "tipX": 0.16, "tipY": 0.28, "finger": "middle"},
            {"id": "middle_3", "parent": 7, "x": 0.16, "y": 0.28, "tipX": 0.13, "tipY": 0.27, "finger": "middle"},
            # 9-11: ring (3 joints)
            {"id": "ring_1", "parent": 0, "x": 0.31, "y": 0.38, "tipX": 0.25, "tipY": 0.38, "finger": "ring"},
            {"id": "ring_2", "parent": 9, "x": 0.25, "y": 0.38, "tipX": 0.20, "tipY": 0.37, "finger": "ring"},
            {"id": "ring_3", "parent": 10, "x": 0.20, "y": 0.37, "tipX": 0.17, "tipY": 0.36, "finger": "ring"},
            # 12-14: pinky (3 joints)
            {"id": "pinky_1", "parent": 0, "x": 0.35, "y": 0.45, "tipX": 0.29, "tipY": 0.45, "finger": "pinky"},
            {"id": "pinky_2", "parent": 12, "x": 0.29, "y": 0.45, "tipX": 0.25, "tipY": 0.44, "finger": "pinky"},
            {"id": "pinky_3", "parent": 13, "x": 0.25, "y": 0.44, "tipX": 0.22, "tipY": 0.44, "finger": "pinky"},
        ],
    },
    "robot": {
        "bones": [
            # 0: wrist / palm root
            {"id": "wrist", "parent": -1, "x": 0.62, "y": 0.56, "tipX": 0.74, "tipY": 0.60, "finger": "palm"},
            # 1-2: thumb (2 joints)
            {"id": "thumb_1", "parent": 0, "x": 0.74, "y": 0.47, "tipX": 0.81, "tipY": 0.48, "finger": "thumb"},
            {"id": "thumb_2", "parent": 1, "x": 0.81, "y": 0.48, "tipX": 0.87, "tipY": 0.50, "finger": "thumb"},
            # 3-5: index (3 joints -> tip at 0.989, 0.661)
            {"id": "index_1", "parent": 0, "x": 0.77, "y": 0.58, "tipX": 0.85, "tipY": 0.61, "finger": "index"},
            {"id": "index_2", "parent": 3, "x": 0.85, "y": 0.61, "tipX": 0.92, "tipY": 0.635, "finger": "index"},
            {"id": "index_3", "parent": 4, "x": 0.92, "y": 0.635, "tipX": 0.989, "tipY": 0.661, "finger": "index"},
            # 6-8: middle (3 joints)
            {"id": "middle_1", "parent": 0, "x": 0.76, "y": 0.68, "tipX": 0.82, "tipY": 0.70, "finger": "middle"},
            {"id": "middle_2", "parent": 6, "x": 0.82, "y": 0.70, "tipX": 0.86, "tipY": 0.72, "finger": "middle"},
            {"id": "middle_3", "parent": 7, "x": 0.86, "y": 0.72, "tipX": 0.89, "tipY": 0.74, "finger": "middle"},
            # 9-11: ring (3 joints)
            {"id": "ring_1", "parent": 0, "x": 0.74, "y": 0.77, "tipX": 0.80, "tipY": 0.80, "finger": "ring"},
            {"id": "ring_2", "parent": 9, "x": 0.80, "y": 0.80, "tipX": 0.84, "tipY": 0.82, "finger": "ring"},
            {"id": "ring_3", "parent": 10, "x": 0.84, "y": 0.82, "tipX": 0.87, "tipY": 0.84, "finger": "ring"},
            # 12-14: pinky (3 joints)
            {"id": "pinky_1", "parent": 0, "x": 0.71, "y": 0.85, "tipX": 0.77, "tipY": 0.88, "finger": "pinky"},
            {"id": "pinky_2", "parent": 12, "x": 0.77, "tipY": 0.90, "y": 0.88, "tipX": 0.81, "finger": "pinky"},
            {"id": "pinky_3", "parent": 13, "x": 0.81, "y": 0.90, "tipX": 0.84, "tipY": 0.93, "finger": "pinky"},
        ],
    },
}


def dist_point_to_segment(px, py, ax, ay, bx, by):
    abx, aby = bx - ax, by - ay
    apx, apy = px - ax, py - ay
    ab2 = abx * abx + aby * aby
    if ab2 < 1e-8:
        return np.hypot(apx, apy), 0.0
    t = np.clip((apx * abx + apy * aby) / ab2, 0.0, 1.0)
    cx, cy = ax + t * abx, ay + t * aby
    return np.hypot(px - cx, py - cy), t


def build_mesh_for_hand(side: str, img_path: Path, grid_nx: int, grid_ny: int):
    im = np.array(Image.open(img_path).convert("RGBA"))
    h, w = im.shape[:2]
    alpha = im[..., 3] > 6
    # Dilate 12px so edge feather pixels are fully covered by triangles
    dil = cv2.dilate(alpha.astype(np.uint8), np.ones((25, 25), np.uint8)) > 0

    # Generate regular jittered grid + outer boundary points
    xs = np.linspace(0.0, 1.0, grid_nx)
    ys = np.linspace(0.0, 1.0, grid_ny)
    pts = []
    for iy, y in enumerate(ys):
        for ix, x in enumerate(xs):
            px = min(w - 1, int(round(x * (w - 1))))
            py = min(h - 1, int(round(y * (h - 1))))
            # Keep if inside dilated silhouette or near boundary
            if dil[py, px] or ix in (0, grid_nx - 1) or iy in (0, grid_ny - 1):
                pts.append([float(x), float(y)])

    pts_arr = np.array(pts, dtype=np.float32)
    tri = Delaunay(pts_arr)
    simplices = tri.simplices

    # Keep triangles whose centroid or any vertex is inside dilated silhouette
    kept_tris = []
    for a, b, c in simplices:
        cx = (pts_arr[a, 0] + pts_arr[b, 0] + pts_arr[c, 0]) / 3.0
        cy = (pts_arr[a, 1] + pts_arr[b, 1] + pts_arr[c, 1]) / 3.0
        px = min(w - 1, max(0, int(round(cx * (w - 1)))))
        py = min(h - 1, max(0, int(round(cy * (h - 1)))))
        va = dil[min(h - 1, int(pts_arr[a, 1] * (h - 1))), min(w - 1, int(pts_arr[a, 0] * (w - 1)))]
        vb = dil[min(h - 1, int(pts_arr[b, 1] * (h - 1))), min(w - 1, int(pts_arr[b, 0] * (w - 1)))]
        vc = dil[min(h - 1, int(pts_arr[c, 1] * (h - 1))), min(w - 1, int(pts_arr[c, 0] * (w - 1)))]
        if dil[py, px] or va or vb or vc:
            kept_tris.append([int(a), int(b), int(c)])

    # Compact vertices used by kept triangles
    used = sorted(set(v for t in kept_tris for v in t))
    remap = {old: new for new, old in enumerate(used)}
    verts = pts_arr[used]
    tris = np.array([[remap[a], remap[b], remap[c]] for a, b, c in kept_tris], dtype=np.int32)

    # Compute smooth LBS weights (top 2 bones per vertex)
    bones = SKELETONS[side]["bones"]
    aspect = w / float(h)
    bone_idx = np.zeros((len(verts), 2), dtype=np.int32)
    bone_w = np.zeros((len(verts), 2), dtype=np.float32)

    for vi, (vx, vy) in enumerate(verts):
        # Forearm & wrist region stays strictly locked to bone 0 (no stretching)
        in_forearm = (vx >= 0.44) if side == "human" else (vx <= 0.64)
        if in_forearm:
            bone_idx[vi] = [0, 0]
            bone_w[vi] = [1.0, 0.0]
            continue

        scores = []
        for bi, b in enumerate(bones):
            if bi == 0:
                d, _ = dist_point_to_segment(vx * aspect, vy, b["x"] * aspect, b["y"], b["tipX"] * aspect, b["tipY"])
                w_val = float(np.exp(-(d * d) / (2 * 0.14 * 0.14))) * 0.85
            else:
                d, _ = dist_point_to_segment(vx * aspect, vy, b["x"] * aspect, b["y"], b["tipX"] * aspect, b["tipY"])
                w_val = float(np.exp(-(d * d) / (2 * 0.055 * 0.055)))
            scores.append((w_val, bi))

        scores.sort(reverse=True)
        w0, b0 = scores[0]
        w1, b1 = scores[1]
        tot = w0 + w1
        if tot < 1e-6:
            bone_idx[vi] = [0, 0]
            bone_w[vi] = [1.0, 0.0]
        else:
            bone_idx[vi] = [b0, b1]
            bone_w[vi] = [round(w0 / tot, 4), round(w1 / tot, 4)]

    return {
        "width": int(w),
        "height": int(h),
        "vertexCount": int(len(verts)),
        "triangleCount": int(len(tris)),
        "positions": [round(float(v), 5) for v in verts.flatten()],
        "boneIndices": [int(x) for x in bone_idx.flatten()],
        "boneWeights": [round(float(x), 4) for x in bone_w.flatten()],
        "indices": [int(x) for x in tris.flatten()],
    }


def main():
    # Write TypeScript config with annotated skeletons
    ts_lines = [
        "export interface HandBoneSpec {",
        "  id: string;",
        "  parent: number;",
        "  x: number;",
        "  y: number;",
        "  tipX: number;",
        "  tipY: number;",
        "  finger: 'palm' | 'thumb' | 'index' | 'middle' | 'ring' | 'pinky';",
        "}",
        "",
        "export const HAND_SKELETONS: Record<'human' | 'robot', HandBoneSpec[]> = "
        + json.dumps({k: v["bones"] for k, v in SKELETONS.items()}, indent=2)
        + ";",
        "",
    ]
    (ROOT / "src" / "config" / "handSkeletons.ts").write_text("\n".join(ts_lines), encoding="utf-8")

    for side in ("human", "robot"):
        img_path = ROOT / "public" / "assets" / f"hand-{side}.webp"
        # Desktop (~1500-2200 tris) and Mobile (~450-650 tris)
        desktop_mesh = build_mesh_for_hand(side, img_path, grid_nx=56, grid_ny=26)
        mobile_mesh = build_mesh_for_hand(side, img_path, grid_nx=32, grid_ny=15)
        out = {"desktop": desktop_mesh, "mobile": mobile_mesh}
        out_path = ROOT / "public" / "assets" / f"hand-{side}-mesh.json"
        out_path.write_text(json.dumps(out), encoding="utf-8")
        print(
            f"{side} mesh -> desktop {desktop_mesh['triangleCount']} tris, "
            f"mobile {mobile_mesh['triangleCount']} tris ({out_path.stat().st_size // 1024} KB)"
        )


if __name__ == "__main__":
    main()
