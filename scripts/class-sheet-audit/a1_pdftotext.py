#!/usr/bin/env python3
"""Layer A1: run `pdftotext -bbox-layout` per page and convert to JSON lines.
Run: python3 scripts/class-sheet-audit/a1_pdftotext.py
Output: content/daggerheart-character-sheets/.work/a1-pdftotext/page-NN.json
Schema: [{text,xMin,yMin,xMax,yMax}] PDF points, origin top-left (bbox-layout is already top-left).
"""
import subprocess, re, json, html, os
ROOT = "content/daggerheart-character-sheets"
PDF = f"{ROOT}/Character-Sheets-and-Guides-Daggerheart-Aug252026.pdf"
OUT = f"{ROOT}/.work/a1-pdftotext"
for p in range(1, 23):
    x = subprocess.run(["pdftotext", "-bbox-layout", "-f", str(p), "-l", str(p), PDF, "-"],
                       capture_output=True, text=True, check=True).stdout
    lines = []
    for m in re.finditer(r'<line xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*?)</line>', x, re.S):
        words = re.findall(r'<word[^>]*>(.*?)</word>', m.group(5), re.S)
        lines.append({"text": " ".join(html.unescape(w) for w in words),
                      "xMin": float(m.group(1)), "yMin": float(m.group(2)),
                      "xMax": float(m.group(3)), "yMax": float(m.group(4))})
    json.dump(lines, open(f"{OUT}/page-{p:02d}.json", "w"), indent=1, ensure_ascii=False)
    print(p, len(lines))
