#!/usr/bin/env python3
"""Layer B compare: for every option line in crops/index.json, collect the text each source gives inside the option's text rectangle
(union of its layer-A text lines, +-1.2pt; boxes excluded) and report agreement after normalization.
Sources: a1 (pdftotext), a2 (PDFKit), b1 (tesseract TSV words), b2 (Vision lines). OCR boxes are 300 dpi px, converted to pt.
'agree' = all four normalized strings identical; 'agreeLoose' = identical after also dropping all non-alphanumerics.
Run: python3 scripts/class-sheet-audit/b_compare.py -> .work/b-compare.json"""
import json, csv, re, sys
sys.path.insert(0, "scripts/class-sheet-audit")
from norm import *
import options as O
K = 72 / 300
idx = [i for i in json.load(open(f"{W}/crops/index.json")) if i["kind"] == "option"]
def A_rect(i):
    p = i["page"]
    opts = O.p10_options()["options"] if p == 10 else O.guide_options(p)[i["tier"]]["options"]
    o = opts[i["option"] - 1]
    return (min(l["xMin"] for l in o) - 2, min(l["yMin"] for l in o) - 1.2, max(l["xMax"] for l in o) + 3, max(l["yMax"] for l in o) + 1.2)
def reading_order(items):  # items: (cx, cy, text); cluster by cy (tolerance 6pt), then x
    items = sorted(items, key=lambda t: t[1]); rows = []
    for it in items:
        if rows and abs(rows[-1][0] - it[1]) < 6: rows[-1][1].append(it)
        else: rows.append([it[1], [it]])
    return " ".join(t[2] for _, r in rows for t in sorted(r, key=lambda t: t[0]))
def inside(r, cx, cy): return r[0] <= cx <= r[2] and r[1] <= cy <= r[3]
cache = {}
def src(p):
    if p not in cache:
        a1 = json.load(open(f"{W}/a1-pdftotext/page-{p:02d}.json")); a2 = json.load(open(f"{W}/a2-pdfkit/page-{p:02d}.json"))
        rows = list(csv.DictReader(open(f"{W}/b1-tesseract/page-{p:02d}.tsv"), delimiter="\t", quoting=csv.QUOTE_NONE))
        b1 = [((int(r["left"]) + int(r["width"]) / 2) * K, (int(r["top"]) + int(r["height"]) / 2) * K, r["text"]) for r in rows if r["level"] == "5" and r["text"].strip()]
        b2 = [((o["bbox"]["x"] + o["bbox"]["w"] / 2) * K, (o["bbox"]["y"] + o["bbox"]["h"] / 2) * K, o["text"], o["bbox"]) for o in json.load(open(f"{W}/b2-vision/page-{p:02d}.json"))]
        cache[p] = (a1, a2, b1, b2)
    return cache[p]
def strip_box_junk(s):  # OCR often reads the checkbox shapes as leading symbols / single letters (o O l | I): drop such leading tokens
    toks = s.split()
    while len(toks) > 1 and re.fullmatch(r"[^A-Za-z0-9]{1,4}|[oOlI0|]{1,3}", toks[0]): toks.pop(0)
    return " ".join(toks)
loose = lambda s: re.sub(r"[^a-z0-9]", "", norm(s))
out = []
for i in idx:
    r = A_rect(i); a1, a2, b1, b2 = src(i["page"])
    def lines_in(L):  # layer A lines: take lines whose centre lies in rect (width of a line may exceed rect only slightly)
        return reading_order([((l["xMin"] + l["xMax"]) / 2, (l["yMin"] + l["yMax"]) / 2, l["text"]) for l in L if inside(r, (l["xMin"] + l["xMax"]) / 2, (l["yMin"] + l["yMax"]) / 2)])
    t = {"a1": lines_in(a1), "a2": lines_in(a2),
         "b1": reading_order([(x, y, w) for x, y, w in b1 if inside(r, x, y)]),
         # Vision returns whole lines: use the line's vertical centre and left edge so a line spanning past the rect still counts
         "b2": reading_order([(o[3]["x"] * K, o[1], o[2]) for o in b2 if r[1] <= o[1] <= r[3] and o[3]["x"] * K < r[2] and (o[3]["x"] + o[3]["w"]) * K > r[0]])}
    for k in ("b1", "b2"): t[k] = strip_box_junk(t[k])
    n = {k: norm(v.replace("\t", " ")) for k, v in t.items()}
    l = {k: loose(v) for k, v in t.items()}
    out.append({"class": i["class"], "page": i["page"], "tier": i["tier"], "option": i["option"], "file": i["file"], "indexText": i["text"],
                "text": t, "agree": len(set(n.values())) == 1, "agreeLoose": len(set(l.values())) == 1,
                "outlierSources": sorted(k for k in n if list(n.values()).count(n[k]) < 3 and len(set(n.values())) > 1)})
json.dump(out, open(f"{W}/b-compare.json", "w"), indent=1, ensure_ascii=False)
print(len(out), "options; agree:", sum(o["agree"] for o in out), "agreeLoose:", sum(o["agreeLoose"] for o in out))
