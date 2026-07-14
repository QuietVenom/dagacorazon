#!/usr/bin/env python3
"""Layer A compare: normalized lines present in only one of A1 (pdftotext) / A2 (PDFKit), per guide page + page 10.
Also reports word-multiset differences (robust to different line segmentation).
Run: python3 scripts/class-sheet-audit/a_compare.py  -> .work/a-compare.json"""
import json, sys, collections
sys.path.insert(0, "scripts/class-sheet-audit")
from norm import *
out = {}
for p, cls in CROP_PAGES.items():
    a1 = json.load(open(f"{W}/a1-pdftotext/page-{p:02d}.json")); a2 = json.load(open(f"{W}/a2-pdfkit/page-{p:02d}.json"))
    n1 = collections.Counter(norm(l["text"]) for l in a1); n2 = collections.Counter(norm(l["text"]) for l in a2)
    w1 = collections.Counter(w for l in a1 for w in norm(l["text"]).split()); w2 = collections.Counter(w for l in a2 for w in norm(l["text"]).split())
    out[f"page-{p:02d}"] = {"class": cls, "lines_a1": len(a1), "lines_a2": len(a2),
        "only_in_a1": sorted((n1 - n2).elements()), "only_in_a2": sorted((n2 - n1).elements()),
        "words_only_in_a1": dict(w1 - w2), "words_only_in_a2": dict(w2 - w1)}
json.dump(out, open(f"{W}/a-compare.json", "w"), indent=1, ensure_ascii=False)
for k, v in out.items(): print(k, v["class"], len(v["only_in_a1"]), len(v["only_in_a2"]), "wordsdiff", len(v["words_only_in_a1"]), len(v["words_only_in_a2"]))
