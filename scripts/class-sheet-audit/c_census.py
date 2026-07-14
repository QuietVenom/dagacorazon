#!/usr/bin/env python3
"""Layer C: vector census of checkbox shapes from pdftocairo SVGs, assigned to option lines from layer A.
Run: python3 scripts/class-sheet-audit/c_census.py   (needs .work/svg/page-NN.svg and .work/a1-pdftotext)
Output: .work/c-census.json

Method: parse every <path> with ElementTree, accumulating transform= (matrix/translate/scale) down the <g> stack; bbox from
all absolute path coordinates (pdftocairo emits only M/L/C/Z). SVG units are PDF points with origin top-left, i.e. the same
frame as layer A (verified by comparing box positions with text positions).
Heuristics (all tunable below):
  - BOX candidate: closed path, width and height each in [6.0, 13.0] pt and aspect w/h in [0.8, 1.25]. A drawn checkbox is
    typically two paths (white fill + grey stroke outline) at the same place: candidates whose centres are within 1.5 pt are
    merged into one 'box' (kinds recorded: fill/stroke).
  - LOOSE candidate (reported only when unassigned): closed, w and h in [3, 20], aspect 0.5-2.0, not already a box.
  - FRAME candidate: closed path with bbox w in [12,80], h in [8,30], strictly containing >= 2 box centres (and not itself a box).
  - Assignment: box -> tier column by x (column edges from layer A); box -> option with the smallest |box centre y - centre y of
    the option's first text line|. Confidence 'high' if that dy <= 4 pt, box is left of the option text and the box lies within the
    option's vertical span +-3 pt; otherwise 'low' (reason given).
"""
import re, json, sys, math
import xml.etree.ElementTree as ET
sys.path.insert(0, "scripts/class-sheet-audit")
from norm import *
import options as O

NS = "{http://www.w3.org/2000/svg}"
BOX_MIN, BOX_MAX, ASPECT = 6.0, 13.0, (0.8, 1.25)
LOOSE_MIN, LOOSE_MAX, LOOSE_ASPECT = 3.0, 20.0, (0.5, 2.0)
FRAME_W, FRAME_H = (12, 80), (8, 30)
MERGE = 1.5

def parse_tf(s):
    m = [1, 0, 0, 1, 0, 0]
    for name, args in re.findall(r"(matrix|translate|scale)\(([^)]*)\)", s or ""):
        a = [float(x) for x in re.split(r"[ ,]+", args.strip())]
        if name == "matrix": t = a
        elif name == "translate": t = [1, 0, 0, 1, a[0], a[1] if len(a) > 1 else 0]
        else: t = [a[0], 0, 0, a[-1], 0, 0]
        m = mul(m, t)
    return m
def mul(p, q):  # apply q first, then p  (p * q)
    return [p[0]*q[0]+p[2]*q[1], p[1]*q[0]+p[3]*q[1], p[0]*q[2]+p[2]*q[3], p[1]*q[2]+p[3]*q[3],
            p[0]*q[4]+p[2]*q[5]+p[4], p[1]*q[4]+p[3]*q[5]+p[5]]

def shapes(svgfile):
    out = []
    root = ET.parse(svgfile).getroot()
    def walk(el, m, in_defs):
        for ch in el:
            tag = ch.tag.replace(NS, "")
            if tag == "defs" or tag == "clipPath": continue
            cm = mul(m, parse_tf(ch.get("transform")))
            if tag == "path":
                d = ch.get("d", "")
                cmds = set(re.findall(r"[A-Za-z]", d))
                if not cmds <= set("MLCZ"): out.append({"warn": "unsupported cmds " + "".join(sorted(cmds))}); continue
                nums = [float(x) for x in re.findall(r"-?\d+\.?\d*(?:e-?\d+)?", d)]
                pts = [(cm[0]*x+cm[2]*y+cm[4], cm[1]*x+cm[3]*y+cm[5]) for x, y in zip(nums[0::2], nums[1::2])]
                if not pts: continue
                xs, ys = [p[0] for p in pts], [p[1] for p in pts]
                fill, stroke = ch.get("fill"), ch.get("stroke")
                out.append({"x0": min(xs), "y0": min(ys), "x1": max(xs), "y1": max(ys), "closed": "Z" in cmds,
                            "fill": fill if fill != "none" else None, "stroke": stroke, "sw": ch.get("stroke-width")})
            elif tag == "g": walk(ch, cm, in_defs)
    walk(root, [1, 0, 0, 1, 0, 0], False)
    return out

def r2(v): return round(v, 2)
def cluster_boxes(cands):
    boxes = []
    for c in cands:
        cx, cy = (c["x0"] + c["x1"]) / 2, (c["y0"] + c["y1"]) / 2
        for b in boxes:
            if abs(b["cx"] - cx) <= MERGE and abs(b["cy"] - cy) <= MERGE:
                b["kinds"].append("fill" if c["fill"] else "stroke"); b["paths"].append(c); break
        else:
            boxes.append({"cx": cx, "cy": cy, "kinds": ["fill" if c["fill"] else "stroke"], "paths": [c]})
    for b in boxes:
        ps = b["paths"]
        b["x0"], b["y0"] = min(p["x0"] for p in ps), min(p["y0"] for p in ps)
        b["x1"], b["y1"] = max(p["x1"] for p in ps), max(p["y1"] for p in ps)
        b["w"], b["h"] = b["x1"] - b["x0"], b["y1"] - b["y0"]
    return boxes

def box_json(b): return {"cx": r2(b["cx"]), "cy": r2(b["cy"]), "w": r2(b["w"]), "h": r2(b["h"]), "kinds": sorted(set(b["kinds"])), "npaths": len(b["paths"])}

def census_page(p, cols, optlists):
    sh = [s for s in shapes(f"{W}/svg/page-{p:02d}.svg") if "warn" not in s]
    warns = [s["warn"] for s in shapes(f"{W}/svg/page-{p:02d}.svg") if "warn" in s]
    cands, loose = [], []
    for s in sh:
        w, h = s["x1"] - s["x0"], s["y1"] - s["y0"]
        if not s["closed"] or h == 0: continue
        if BOX_MIN <= w <= BOX_MAX and BOX_MIN <= h <= BOX_MAX and ASPECT[0] <= w / h <= ASPECT[1]: cands.append(s)
        elif LOOSE_MIN <= w <= LOOSE_MAX and LOOSE_MIN <= h <= LOOSE_MAX and LOOSE_ASPECT[0] <= w / h <= LOOSE_ASPECT[1]: loose.append(s)
    boxes = cluster_boxes(cands)
    frames = []
    for s in sh:
        w, h = s["x1"] - s["x0"], s["y1"] - s["y0"]
        if not s["closed"] or not (FRAME_W[0] <= w <= FRAME_W[1] and FRAME_H[0] <= h <= FRAME_H[1]): continue
        if BOX_MIN <= w <= BOX_MAX and BOX_MIN <= h <= BOX_MAX: continue
        inside = [b for b in boxes if s["x0"] < b["cx"] < s["x1"] and s["y0"] < b["cy"] < s["y1"]]
        if len(inside) >= 2: frames.append({"s": s, "inside": inside})
    assigned = set(); result = []
    for (tier, x0, x1), opts in optlists:
        for k, o in enumerate(opts, 1):
            first = o[0]; fcy = (first["yMin"] + first["yMax"]) / 2
            top, bot = min(l["yMin"] for l in o), max(l["yMax"] for l in o)
            tx = min(l["xMin"] for l in o)
            result.append({"tier": tier, "opt": k, "fcy": fcy, "top": top, "bot": bot, "tx": tx, "boxes": [], "x0": x0, "x1": x1})
    unassigned = []
    for i, b in enumerate(boxes):
        inrow = [r for r in result if r["x0"] <= b["cx"] < r["x1"]]
        if not inrow: unassigned.append((b, "outside any option column")); continue
        r = min(inrow, key=lambda r: abs(r["fcy"] - b["cy"]))
        dy = abs(r["fcy"] - b["cy"])
        why = []
        if dy > 4: why.append(f"dy={dy:.1f}pt from first text line")
        if not (r["top"] - 3 <= b["cy"] <= r["bot"] + 3): why.append("outside option vertical span")
        if b["x1"] > r["tx"] + 1: why.append("box not left of option text")
        if dy > 8 or "outside option vertical span" in why: unassigned.append((b, "; ".join(why) + " (nearest option tier%d opt%d)" % (r["tier"], r["opt"]))); continue
        r["boxes"].append((b, why)); assigned.add(i)
    for r in result:
        r["boxes"].sort(key=lambda t: t[0]["cx"])
        fr = [f for f in frames if all(any(f["s"]["x0"] < bb["cx"] < f["s"]["x1"] and f["s"]["y0"] < bb["cy"] < f["s"]["y1"] for bb in [b]) for b, _ in r["boxes"]) and r["boxes"]]
        r["frame"] = fr[0] if fr else None
    # frames not matched to an option
    used_frames = {id(r["frame"]) for r in result if r["frame"]}
    return result, boxes, frames, loose, unassigned, used_frames, warns

def main():
    out = {"params": {"BOX_MIN": BOX_MIN, "BOX_MAX": BOX_MAX, "ASPECT": ASPECT, "LOOSE": [LOOSE_MIN, LOOSE_MAX, LOOSE_ASPECT], "FRAME_W": FRAME_W, "FRAME_H": FRAME_H, "MERGE": MERGE}, "classes": {}}
    for p, cls in O.CROP_PAGES.items() if hasattr(O, "CROP_PAGES") else CROP_PAGES.items():
        if p == 10:
            r10 = O.p10_options(); optlists = [((1, 340, 612), r10["options"])]
        else:
            g = O.guide_options(p); optlists = [((t, v["colX"][0], v["colX"][1]), v["options"]) for t, v in g.items()]
        result, boxes, frames, loose, unassigned, used_frames, warns = census_page(p, None, optlists)
        entry = {"page": p, "warnings": warns, "options": []}
        for r in result:
            f = r["frame"]
            low = [w for _, w in r["boxes"] if w]
            note = "ok" if r["boxes"] and not low else ("no box found" if not r["boxes"] else "low: " + "; ".join(sum(low, [])))
            entry["options"].append({"tier": r["tier"] if p != 10 else None, "option": r["opt"], "boxCount": len(r["boxes"]),
                "boxes": [box_json(b) for b, _ in r["boxes"]],
                "frame": None if not f else {"x0": r2(f["s"]["x0"]), "y0": r2(f["s"]["y0"]), "x1": r2(f["s"]["x1"]), "y1": r2(f["s"]["y1"]), "fill": f["s"]["fill"], "stroke": f["s"]["stroke"], "boxesInside": len(f["inside"])},
                "enclosedByFrame": bool(f), "confidence": note})
        entry["unassignedBoxes"] = [{**box_json(b), "reason": why} for b, why in unassigned]
        entry["unassignedFrames"] = [{"x0": r2(f["s"]["x0"]), "y0": r2(f["s"]["y0"]), "x1": r2(f["s"]["x1"]), "y1": r2(f["s"]["y1"]), "fill": f["s"]["fill"], "stroke": f["s"]["stroke"], "boxesInside": len(f["inside"])} for f in frames if id(f) not in used_frames and not any(r["frame"] is f for r in result)]
        entry["totalBoxCandidates"] = len(boxes)
        entry["looseUnassignedShapes"] = [{"x0": r2(s["x0"]), "y0": r2(s["y0"]), "w": r2(s["x1"]-s["x0"]), "h": r2(s["y1"]-s["y0"]), "fill": s["fill"], "stroke": s["stroke"]} for s in loose if not any(abs((s["x0"]+s["x1"])/2 - b["cx"]) < 2 and abs((s["y0"]+s["y1"])/2 - b["cy"]) < 2 for b in boxes)]
        out["classes"][cls] = entry
    json.dump(out, open(f"{W}/c-census.json", "w"), indent=1)
    for cls, e in out["classes"].items():
        by = {}
        for o in e["options"]: by.setdefault(o["tier"], []).append(o["boxCount"])
        print(cls, by, "unassigned:", len(e["unassignedBoxes"]), "loose:", len(e["looseUnassignedShapes"]), "frames-unmatched:", len(e["unassignedFrames"]), e["warnings"][:1])
if __name__ == "__main__": main()
