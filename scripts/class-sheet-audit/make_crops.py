#!/usr/bin/env python3
"""Builds crops of the tier blocks and option lines from the pdftoppm-300 renders, then runs the Swift crop tool.
Positions come from layer A (pdftotext lines, via options.py); the vertical/left extent of each option crop is the union of its
text lines and the checkbox shapes layer C assigned to it (so every box beside the option is included), +-1.2 pt margin.
Run: python3 scripts/class-sheet-audit/make_crops.py   -> .work/crops/<class>/tier-N*.png and crops/index.json"""
import json, os, subprocess, sys
sys.path.insert(0, "scripts/class-sheet-audit")
from norm import *
import options as O
S = 300 / 72
census = json.load(open(f"{W}/c-census.json"))["classes"]
jobs, index = [], []
def px(v): return v * S
for p, cls in CROP_PAGES.items():
    os.makedirs(f"{W}/crops/{cls}", exist_ok=True)
    src = f"{W}/renders/pdftoppm-300/page-{p:02d}.png"
    if p == 10:
        r = O.p10_options(); tiers = {1: {"colX": [340, 612], "options": r["options"]}}
    else: tiers = O.guide_options(p)
    cen = {(o["tier"], o["option"]): o for o in census[cls]["options"]}
    for t, v in tiers.items():
        tn = f"tier-{t}" if p != 10 else "training"
        opts = v["options"]
        top = min(l["yMin"] for o in opts for l in o); bot = max(l["yMax"] for o in opts for l in o)
        x0, x1 = v["colX"]
        ty0 = (v["headY"] - 28) if p != 10 else top - 40
        trect = [max(0, x0 - 4), ty0, x1 - x0 + 8, bot + 10 - ty0]
        dst = f"{W}/crops/{cls}/{tn}.png"
        jobs.append({"src": src, "dst": dst, "x": px(trect[0]), "y": px(trect[1]), "w": px(trect[2]), "h": px(trect[3]), "scale": 1})
        index.append({"kind": "tier", "class": cls, "page": p, "tier": t if p != 10 else "training", "option": None, "text": None,
                      "file": dst.replace(W + "/", ""), "rectPx300": [round(px(trect[0])), round(px(trect[1])), round(px(trect[2])), round(px(trect[3]))]})
        for k, o in enumerate(opts, 1):
            c = cen[(t if p != 10 else None, k)]
            xl = min([l["xMin"] for l in o] + [b["cx"] - b["w"] / 2 for b in c["boxes"]] + ([c["frame"]["x0"]] if c["frame"] else []))
            xr = max([l["xMax"] for l in o] + ([c["frame"]["x1"]] if c["frame"] else []))
            yt = min([l["yMin"] for l in o] + [b["cy"] - b["h"] / 2 for b in c["boxes"]] + ([c["frame"]["y0"]] if c["frame"] else []))
            yb = max([l["yMax"] for l in o] + [b["cy"] + b["h"] / 2 for b in c["boxes"]] + ([c["frame"]["y1"]] if c["frame"] else []))
            m = 1.2
            rect = [xl - m - 2, yt - m, xr - xl + 2 * m + 5, yb - yt + 2 * m]
            dst = f"{W}/crops/{cls}/{tn}-opt-{k:02d}.png"
            jobs.append({"src": src, "dst": dst, "x": px(rect[0]), "y": px(rect[1]), "w": px(rect[2]), "h": px(rect[3]), "scale": 2})
            index.append({"kind": "option", "class": cls, "page": p, "tier": t if p != 10 else "training", "option": k,
                          "text": O.opt_text(o), "file": dst.replace(W + "/", ""),
                          "rectPx300": [round(px(rect[0])), round(px(rect[1])), round(px(rect[2])), round(px(rect[3]))], "upscale": 2})
json.dump(jobs, open(f"{W}/crops/.jobs.json", "w"))
json.dump(index, open(f"{W}/crops/index.json", "w"), indent=1, ensure_ascii=False)
print(subprocess.run(["/tmp/crop_tool", f"{W}/crops/.jobs.json"], capture_output=True, text=True))
