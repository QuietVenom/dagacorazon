"""Segments layer-A (pdftotext) lines into tier columns and option lines (import-only; run as script to print a summary).
Guide pages: tier columns are found from the 'Tier N: LEVELS' headings; the option list in a column starts after the
instruction line ending in 'mark them.' and ends before the line starting 'Update your level'. A new option starts when the
vertical step from the previous line exceeds 0.85 x the line height (wrapped lines step ~0.67 x).
Page 10 (companion): options start at lines at x~391 whose text begins 'Name:'; lines at x>440 belong to the nearest option.
Run: python3 scripts/class-sheet-audit/options.py"""
import json, re, sys
sys.path.insert(0, "scripts/class-sheet-audit")
from norm import *

def load(p, tool="a1-pdftotext"):
    return json.load(open(f"{W}/{tool}/page-{p:02d}.json"))

def guide_options(p):
    L = load(p)
    heads = []
    for l in L:
        m = re.match(r"tier (\d): levels", norm(l["text"]))
        if m: heads.append((int(m.group(1)), (l["xMin"] + l["xMax"]) / 2, l["yMax"]))
    heads.sort()
    assert [h[0] for h in heads] == [2, 3, 4], (p, heads)
    pw = 629.008 if p in (2,6,8,11,13,15,17,21) else 612.0
    centers = [h[1] for h in heads]
    edges = [0, (centers[0] + centers[1]) / 2, (centers[1] + centers[2]) / 2, pw]
    res = {}
    for i, (tier, cx, hy) in enumerate(heads):
        x0, x1 = edges[i], edges[i + 1]
        col = sorted([l for l in L if l["yMin"] > hy and x0 <= (l["xMin"] + l["xMax"]) / 2 < x1], key=lambda l: l["yMin"])
        start = next((k for k, l in enumerate(col) if "mark them." in l["text"]), None)
        end = next((k for k, l in enumerate(col) if norm(l["text"]).startswith("update your level")), None)
        lines = col[start + 1:end] if start is not None and end is not None else []
        opts = []
        for l in lines:
            h = l["yMax"] - l["yMin"]
            if opts and (l["yMin"] - opts[-1][-1]["yMin"]) <= 0.85 * h: opts[-1].append(l)
            else: opts.append([l])
        res[tier] = {"colX": [x0, x1], "headY": hy, "instrFound": start is not None, "updateFound": end is not None, "options": opts}
    return res

def p10_options():
    L = [l for l in load(10) if l["xMin"] > 385 and l["yMin"] > 540 and l["yMax"] < 770]
    starts = [l for l in L if abs(l["xMin"] - 391) < 3 and re.match(r"^[A-Z][A-Za-z ]+:", l["text"])]
    starts.sort(key=lambda l: l["yMin"])
    opts = [[s] for s in starts]
    cy = lambda l: (l["yMin"] + l["yMax"]) / 2
    for l in L:
        if l in starts: continue
        if l["xMin"] > 440: k = min(range(len(starts)), key=lambda k: abs(cy(starts[k]) - cy(l)))
        else: k = max(k for k, s in enumerate(starts) if s["yMin"] <= l["yMin"] + 0.01)
        opts[k].append(l)
    opts = [[o[0]] + sorted(o[1:], key=lambda l: (l["yMin"], l["xMin"])) for o in opts]
    return {"colX": [357, 612], "options": opts}

def opt_text(o):
    return " ".join(l["text"].replace("\t", " ") for l in o if l["xMin"] < 440 or True).strip()

if __name__ == "__main__":
    for p, cls in GUIDE.items():
        r = guide_options(p)
        print(p, cls, {t: (len(v["options"]), v["instrFound"], v["updateFound"]) for t, v in r.items()})
    print(10, [opt_text(o)[:30] for o in p10_options()["options"]])
