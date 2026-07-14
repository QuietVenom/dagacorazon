#!/usr/bin/env python3
"""Generates .work/round0-report.md from the produced data files (observed data only). Run: python3 scripts/class-sheet-audit/make_report.py"""
import json, sys, collections, difflib
sys.path.insert(0, "scripts/class-sheet-audit")
from norm import *
idx = json.load(open(f"{W}/crops/index.json")); ac = json.load(open(f"{W}/a-compare.json"))
bc = json.load(open(f"{W}/b-compare.json")); cc = json.load(open(f"{W}/c-census.json"))
L = []; P = L.append
P("# Round 0 report: class-sheet tooling audit (observed data only)\n")
P("## Page map (verified from the A1 text layer)\n")
P("Guide pages (title text '<CLASS>' + 'Character guide' + the three Tier headings): " + ", ".join(f"{p} {c.title()}" for p, c in GUIDE.items()) + ".")
P("Class sheet pages (first lines 'name' + class title): " + ", ".join(f"{p} {c.title()}" for p, c in SHEET.items()) + ".")
P("Page 10: titled RANGER / 'companion' (companion sheet; has a 'TRAINING' option list). Page 22: 'DAGGERHEART CHARACTER SHEET'.")
P("Differences from the supplied map: none for the above. Extra observation: pages 4 and 5 are DRUID 'beastform' pages (not processed); page 12 (Rogue sheet) contains lines 'Level 1 is Tier 1 / Levels 2-4 are Tier 2 ...'.")
P("Page sizes: guide pages 2,6,8,11,13,15,17,21 are 629.008 x 809.008 pt (CropBox=MediaBox, TrimBox inset 8.5 pt); page 19 (Warrior guide) and all others are 612 x 792 pt. All coordinates below are in the CropBox frame (what pdftotext/pdftoppm/PDFKit use).\n")
P("## Tool versions\n")
P("- poppler pdftotext/pdftoppm/pdftocairo/pdfinfo 26.11.0; tesseract 5.5.4; Apple Swift 6.3.3 (PDFKit, Vision, CoreGraphics); Python 3.12.11 (stdlib only); macOS 26.6.2 (Darwin 25.6.0).\n")
P("## Commands and flags (all run from repo root; `scripts/class-sheet-audit/run_all.sh` reruns everything)\n")
P("""```
pdftotext -bbox-layout -f N -l N <pdf> -          (a1_pdftotext.py, words joined per <line>)
swiftc -O a2_pdfkit.swift; a2_pdfkit <pdf> <outdir>  (PDFPage.selection(for: cropBox).selectionsByLine(), y flipped to top-left)
pdftoppm -r 150 -png <pdf> renders/pdftoppm-150/page ; pdftoppm -r 300 -png <pdf> renders/pdftoppm-300/page   (all 22 pages)
render_pdfkit <pdf> renders/pdfkit-300 300 2,6,8,10,11,13,15,17,19,21   (CGContext, white background, PDFPage.draw(.cropBox))
tesseract renders/pdftoppm-300/page-NN.png b1-tesseract/page-NN -l eng --psm 11 --dpi 300 tsv   (psm 11 = sparse text: no page-layout assumption on a multi-column sheet)
ocr_vision <png> <json>   (VNRecognizeTextRequest, recognitionLevel=.accurate, usesLanguageCorrection=false, en-US; bbox in px top-left)
pdftocairo -svg -f N -l N <pdf> svg/page-NN.svg
crops: make_crops.py builds the jobs, crop_tool.swift (CoreGraphics) crops; option crops upscaled 2x, tier crops 1x
```""")
P("OCR and crops were run on pdftoppm-300 pages 2,6,8,10,11,13,15,17,19,21. pdfkit-300 renders exist for the same ten pages (not otherwise used).\n")
P("## Option lines found per class and tier (layer A segmentation)\n")
P("Segmentation (options.py): in each tier column, lines after the instruction line ending 'mark them.' and before the line starting 'Update your level'; a new option starts when the vertical step to the previous line is > 0.85 x line height. Page 10: lines starting at x~391 with 'Name:' start an option.\n")
P("| class | page | Tier 2 | Tier 3 | Tier 4 |\n|---|---|---|---|---|")
for p, c in GUIDE.items():
    n = collections.Counter(i["tier"] for i in idx if i["class"] == c and i["kind"] == "option")
    P(f"| {c} | {p} | {n[2]} | {n[3]} | {n[4]} |")
n10 = sum(1 for i in idx if i["class"] == "ranger-companion" and i["kind"] == "option")
P(f"| ranger-companion (training list) | 10 | {n10} options in one list | | |\n")
t = collections.defaultdict(set)
for i in idx:
    if i["kind"] == "option" and i["page"] != 10: t[(i["tier"], i["option"])].add(i["text"].replace("\t", " ").strip())
P(f"Observation: for every (tier, option index) the layer-A option text is identical across all nine classes ({sum(len(v) > 1 for v in t.values())} positions have more than one distinct text).\n")
P("Layer-A text of the option lines (tier 2 = 6 lines, tiers 3 and 4 = 9 lines each; same in all classes):\n")
for (tr, k), v in sorted(t.items()):
    P(f"- T{tr} #{k}: {next(iter(v))}")
P("\nPage 10 options:\n")
for i in idx:
    if i["class"] == "ranger-companion" and i["kind"] == "option": P(f"- #{i['option']}: {i['text']}")
P("\n## Layer A disagreements (A1 pdftotext vs A2 PDFKit)\n")
P("Line-level (normalized: NFKC, quotes, dashes, whitespace, lowercase) differences from a-compare.json:\n")
for k, v in ac.items():
    if v["only_in_a1"] or v["only_in_a2"]:
        P(f"- {k} ({v['class']}): only A1 {v['only_in_a1']}; only A2 {v['only_in_a2']}; word-level diff A1 {v['words_only_in_a1']} A2 {v['words_only_in_a2']}")
P("\nAll line-level differences on the nine guide pages are line segmentation only (A1 splits 'background questions' / 'connections' / 'inventory' / 'character description' headings into separate lines where A2 joins them; word multisets identical, 0 differing words). Page 10: segmentation differences plus one word-level difference: A1 'evasion' vs A2 'ev asion' (A2 inserts a space). Inside the option rectangles (224 option lines) A1 and A2 normalized text is identical in every case. A1 keeps leading tab characters on Tier-2 #6 ('\\t\\tPermanently gain...'), removed by normalization.\n")
P("## Layer B disagreements (OCR vs text layer)\n")
n = len(bc)
P(f"{n} option lines compared. All four sources identical after normalization: {sum(o['agree'] for o in bc)}; identical after also dropping all non-alphanumerics: {sum(o['agreeLoose'] for o in bc)}. Text for an option = words/lines of that source whose centre lies in the option's text rectangle; for b1/b2 leading box-shaped junk tokens (symbols or o/O/l/I/|) are stripped before comparison (raw text stays in b-compare.json is the stripped form; the junk was e.g. '•LL', ']o•', 'l|').\n")
for src, name in (("b1", "tesseract"), ("b2", "Vision")):
    pairs = collections.defaultdict(list)
    for o in bc:
        a, b = norm(o["text"]["a1"]), norm(o["text"][src])
        if a != b: pairs[(a, b)].append(f"{o['class']}/T{o['tier']}/#{o['option']}")
    P(f"{name}: {sum(len(w) for w in pairs.values())} option lines differ from A1; {len(pairs)} distinct differences (word-level, A1 -> {name}):")
    for (a, b), w in pairs.items():
        aw, bw = a.split(), b.split()
        df = [(' '.join(aw[i1:i2]), ' '.join(bw[j1:j2])) for tg, i1, i2, j1, j2 in difflib.SequenceMatcher(None, aw, bw).get_opcodes() if tg != 'equal']
        P(f"- {len(w)}x e.g. {w[:3]}: {df}")
    P("")
P("Vision caveat: for some wrapped/framed options Vision returns lines that fuse neighbours or split differently, so the rectangle-based extraction yields partial text (e.g. only the last line of the Multiclass option); this reflects the matching method as well as OCR quality. b-compare.json holds all four strings per option.\n")
P("Unreadable text: none in the text layer (A1/A2 read every option line completely); no line was unreadable to both OCRs.\n")
P("## Layer C vector census (c-census.json)\n")
P("Heuristics (see header of c_census.py): pdftocairo SVG paths parsed with full transform stack; SVG user units = pt, top-left origin (same frame as layer A). Box candidate = closed path with w and h each in [6, 13] pt and aspect 0.8-1.25; the white fill and the grey outline of one checkbox (centres within 1.5 pt) are merged into one box. Frame = closed path 12-80 x 8-30 pt strictly containing >= 2 box centres. Loose candidates (closed, 3-20 pt, aspect 0.5-2) that are not boxes are listed as unassigned. Box -> option by smallest |box centre y - centre y of the option's first text line|, within the tier's x column; confidence flag if dy > 4 pt, outside the option vertical span, or not left of the text.\n")
P("Observed box counts per option index (identical in all nine classes: " + str(len({json.dumps([(o['tier'], o['option'], o['boxCount'], o['enclosedByFrame']) for o in e['options']]) for k, e in cc['classes'].items() if k != 'ranger-companion'})) + " distinct pattern):\n")
b = cc["classes"]["bard"]["options"]
for tr in (2, 3, 4):
    P(f"- Tier {tr}: boxCount by option 1..{sum(1 for o in b if o['tier']==tr)} = {[o['boxCount'] for o in b if o['tier']==tr]}; enclosed by a frame: options {[o['option'] for o in b if o['tier']==tr and o['enclosedByFrame']] or 'none'}")
fr = [o["frame"] for o in b if o["frame"]][0]
P(f"- Frame shape example (bard T3 #8): {fr} (dark filled rounded rectangle, no stroke, containing 2 boxes). Box size observed {b[0]['boxes'][0]['w']} x {b[0]['boxes'][0]['h']} pt (fill+stroke paths merged).")
c10 = cc["classes"]["ranger-companion"]
P(f"- Page 10 training options 1..8: boxCount {[o['boxCount'] for o in c10['options']]}; frames: none. Box size {c10['options'][0]['boxes'][0]['w']} pt square.")
P("\nUnassigned candidates:\n")
for cl, e in cc["classes"].items():
    P(f"- {cl}: totalBoxCandidates {e['totalBoxCandidates']}, unassigned boxes {len(e['unassignedBoxes'])}, unassigned frames {len(e['unassignedFrames'])}, loose unassigned shapes {len(e['looseUnassignedShapes'])}, low-confidence options {[(o['tier'], o['option']) for o in e['options'] if o['confidence'] != 'ok']}")
P("  - Page 10 unassigned boxes (all at x=141.9, 10.97 x 12.67 pt, left of the option column; they belong to the stress diagram area, not the training list): " + str([(u['cx'], u['cy']) for u in c10['unassignedBoxes']]))
P("  - Page 10 loose shapes: 4 tiny (6 x 6 pt) stroked squares near x 173-264, y 556 and 4 filled bars 19 pt wide near y 650-664; not inspected further, see c-census.json for coordinates.\n")
P("Reliability assessment: on the nine guide pages every candidate shape (40 per page) was assigned with zero low-confidence flags, zero loose leftovers and every box centre within 4 pt of its option's first text line; the pattern is identical on all nine pages (an independent consistency check). The census was not validated against pixels beyond viewing crops (only the wizard Tier 3 tier crop, wizard T3 #3 and #9 option crops, and the page 10 training crops were viewed; their drawn boxes matched the counted ones). Treat as reliable for white/outlined square boxes.\n")
P("Known weaknesses of the census:\n- Only closed square-ish paths of 6-13 pt are boxes; boxes drawn differently (e.g. a filled/checked state, X marks, hand-drawn) would not be recognised, and none exist in the artwork as published.\n- Assignment is by vertical proximity to the first text line; options whose boxes sit beside a later line would be flagged low-confidence (none occurred).\n- 'Enclosed by frame' is geometric containment of box centres inside a dark rounded rectangle; it does not read the meaning of the frame.\n- Path bbox uses all control points (slight over-estimate on curved corners, <0.3 pt).\n- Non-checkbox symbols (e.g. the grey octagon/diamond icon beside page-10 'Light in the Dark', the class/stress glyphs) are deliberately not counted as boxes.\n- Crossed-out text or other struck-through options (the sheet instructs players to cross options out) are not detectable and are not part of the artwork.\n")
P("## Other notes for the reviewer\n- Tier crops (crops/<class>/tier-N.png) run from just above the tier heading to just below the last option line and include the 'Update your level...' line partly cut.\n- Option crops are the union of layer-A text lines and the layer-C boxes/frame assigned to the option (margin 1.2 pt); a thin sliver of a neighbouring row's box can appear at the top/bottom edge where rows are 12 pt apart (Tier 2/3 Hit Point / Stress rows).\n- index.json rectPx300 is [x, y, w, h] in 300-dpi pdftoppm pixels (top-left origin); option crops are saved at 2x of that rectangle.\n- Page 10 option #2 ('Light in the Dark') has text to the right of an icon on the same row; its text order in b-compare (reading order by y cluster then x) interleaves the two fragments.\n- The tooling for layer B matching and the census depends on layer A segmentation; all outputs are reproducible with scripts/class-sheet-audit/run_all.sh.\n")
open(f"{W}/round0-report.md", "w").write("\n".join(L))
print("ok", len(L))
