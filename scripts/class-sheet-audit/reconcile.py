#!/usr/bin/env python3
# reconcile.py - assemble and compare evidence for the class-sheet level-up audit.
#
# Reads ONLY content/daggerheart-character-sheets/.work/ (text layers a1/a2, OCR b1/b2,
# vector census c, three vision reads per class d-haiku, crops/index.json).
# Writes ONLY .work/reconcile/ : candidate.json, disputed.json, matrix.md,
# reconcile-report.md.   It never chooses between disagreeing sources: `proposed` is set
# only when every available source agrees, otherwise null.
#
# Normalization applied before comparing wording (and nothing else): collapse whitespace,
# unify curly/straight quotes and dash variants, expand ligatures. Case, punctuation and
# stray OCR characters are NOT normalized; they are reported as differences, with
# `relaxedEquivalences` noting if the values would be equal after dropping trailing
# punctuation / case / non-alphanumerics.
#
# Run (python3 stdlib only), from the repository root:
#   python3 scripts/class-sheet-audit/reconcile.py
import difflib
import glob
import json
import os
import re
from collections import Counter, defaultdict

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
WORK = os.path.join(ROOT, "content", "daggerheart-character-sheets", ".work")
OUT = os.path.join(WORK, "reconcile")
CLASSES = ["bard", "druid", "guardian", "ranger", "rogue", "seraph", "sorcerer", "warrior", "wizard"]
SHEET_PAGE = {"bard": 1, "druid": 3, "guardian": 7, "ranger": 9, "rogue": 12, "seraph": 14,
              "sorcerer": 16, "warrior": 18, "wizard": 20}
TIERS = [2, 3, 4]
HAIKU = ["haiku-full", "haiku-tiers", "haiku-options"]
HK_SUFFIX = {"haiku-full": "full", "haiku-tiers": "tiers", "haiku-options": "options"}
MISSING, UNREADABLE = "missing", "unreadable"
NOTES = []        # report: malformed files
ALIGN = []        # report: alignments
LAYER_DIR = {"a1": "a1-pdftotext/page-%02d.json", "a2": "a2-pdfkit/page-%02d.json",
             "b1": "b1-tesseract/page-%02d.tsv", "b2": "b2-vision/page-%02d.json"}

LIG = {"ﬀ": "ff", "ﬁ": "fi", "ﬂ": "fl", "ﬃ": "ffi", "ﬄ": "ffl",
       "ﬅ": "st", "ﬆ": "st"}


def norm(s):
    if not isinstance(s, str):
        return s
    for k, v in LIG.items():
        s = s.replace(k, v)
    s = re.sub("[‘’‚‛′]", "'", s)
    s = re.sub("[“”„‟″]", '"', s)
    s = re.sub("[‐‑‒–—―−]", "-", s)
    return re.sub(r"\s+", " ", s).strip()


def jload(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def load_haiku(path):
    """Parse the first complete JSON value; record any discarded tail."""
    s = open(path, encoding="utf-8").read()
    try:
        return json.loads(s)
    except json.JSONDecodeError:
        st = s.lstrip()
        obj, end = json.JSONDecoder().raw_decode(st)
        NOTES.append({"file": os.path.relpath(path, WORK), "firstValueChars": end,
                      "totalChars": len(st), "discardedTail": st[end:]})
        return obj


def rel(p):
    return os.path.relpath(p, WORK)


def relaxed(vals):
    vs = [v for v in vals if isinstance(v, str)]
    if len(vs) != len(vals) or len(set(vs)) < 2:
        return []
    out = []
    if len({re.sub(r"[\s.,;:!?]+$", "", v) for v in vs}) == 1:
        out.append("trailing-punctuation")
    if len({v.casefold() for v in vs}) == 1:
        out.append("case")
    if len({re.sub(r"[^0-9a-z]", "", v.casefold()) for v in vs}) == 1:
        out.append("non-alphanumeric")
    return out


TEXT_KINDS = ("wording", "name", "header", "intro", "outro", "title", "domains")


def cell(kind, key, sources, evidence, raw=None, extra=None):
    avail = {k: v for k, v in sources.items() if v not in (MISSING, UNREADABLE)}
    groups = defaultdict(list)
    for k, v in avail.items():
        groups[json.dumps(v, ensure_ascii=False)].append(k)
    distinct = [{"value": json.loads(g), "sources": s} for g, s in groups.items()]
    if not avail:
        agreement, proposed = "no-sources", None
    elif len(distinct) == 1:
        agreement, proposed = "all-agree", distinct[0]["value"]
    else:
        agreement, proposed = distinct, None
    c = {"kind": kind, "key": key, "sources": sources, "evidence": evidence,
         "nAvailable": len(avail), "agreement": agreement, "proposed": proposed}
    if raw:
        c["rawWhereDifferentFromNormalized"] = raw
    if isinstance(agreement, list) and kind in TEXT_KINDS:
        r = relaxed([(" & ".join(d["value"]) if isinstance(d["value"], list) else d["value"]) for d in distinct])
        if r:
            c["relaxedEquivalences"] = r
    if extra:
        c.update(extra)
    return c


def load_inputs():
    idx = jload(os.path.join(WORK, "crops/index.json"))
    bcmp = jload(os.path.join(WORK, "b-compare.json"))
    census = jload(os.path.join(WORK, "c-census.json"))
    a1, a2 = {}, {}
    for f in glob.glob(os.path.join(WORK, "a1-pdftotext/page-*.json")):
        a1[int(re.search(r"page-(\d+)", f).group(1))] = jload(f)
    for f in glob.glob(os.path.join(WORK, "a2-pdfkit/page-*.json")):
        a2[int(re.search(r"page-(\d+)", f).group(1))] = jload(f)
    hk = {}
    for f in sorted(glob.glob(os.path.join(WORK, "d-haiku/*.json"))):
        hk[os.path.basename(f)[:-5]] = (load_haiku(f), f)
    return idx, bcmp, census, a1, a2, hk


def sim(a, b):
    return difflib.SequenceMatcher(None, norm(a).casefold(), norm(b).casefold()).ratio()


def align(canon, reads, label):
    """canon {idx: text}; reads list of dicts with 'text'. Greedy best-first one-to-one by
    text similarity. Logs every non-trivial alignment into ALIGN."""
    pairs = sorted(((sim(r["text"], ct), ri, ci) for ri, r in enumerate(reads) for ci, ct in canon.items()),
                   key=lambda t: (-t[0], t[1], t[2]))
    usedr, usedc, res = set(), set(), {}
    for s, ri, ci in pairs:
        if ri in usedr or ci in usedc:
            continue
        usedr.add(ri)
        usedc.add(ci)
        res[ci] = (reads[ri], s)
    trivial = 0
    for ci, (r, s) in sorted(res.items()):
        if r.get("index") == ci and s >= 0.9:
            trivial += 1
        else:
            ALIGN.append({"read": label, "canonicalIndex": ci, "readIndex": r.get("index"),
                          "similarity": round(s, 3), "readText": r["text"]})
    for ri, r in enumerate(reads):
        if ri not in usedr:
            ALIGN.append({"read": label, "canonicalIndex": None, "readIndex": r.get("index"),
                          "readText": r["text"], "note": "unaligned read option"})
    for ci in canon:
        if ci not in res:
            ALIGN.append({"read": label, "canonicalIndex": ci, "note": "canonical option with no read option"})
    if len(reads) != len(canon):
        ALIGN.append({"read": label, "note": "option count %d vs canonical %d" % (len(reads), len(canon))})
    return {ci: v[0] for ci, v in res.items()}, trivial


def lines_of(page_lines):
    return [{"text": l["text"], "xMin": l["xMin"], "xMax": l["xMax"], "yMin": l["yMin"], "yMax": l["yMax"]}
            for l in page_lines]


def tier_prose(lines, first_opt_top):
    heads = {}
    for l in lines:
        m = re.match(r"^tier\s*([234])\b", l["text"], re.I)
        if m:
            heads[int(m.group(1))] = l
    out = {}
    for t, h in heads.items():
        cx = (h["xMin"] + h["xMax"]) / 2
        col = [l for l in lines if l["xMin"] > cx - 105 and l["xMax"] < cx + 105]
        top = first_opt_top.get(t, 1e9)
        intro = sorted([l for l in col if l["yMin"] > h["yMax"] - 1 and (l["yMin"] + l["yMax"]) / 2 < top],
                       key=lambda l: (l["yMin"], l["xMin"]))
        outro = []
        starts = sorted([l for l in col if re.match(r"^update your level", l["text"], re.I)], key=lambda l: l["yMin"])
        if starts:
            outro = [starts[0]]
            for l in sorted([l for l in col if l["yMin"] > starts[0]["yMin"]], key=lambda l: l["yMin"]):
                if l["yMin"] - outro[-1]["yMin"] <= 12:
                    outro.append(l)
                else:
                    break
        out[t] = {"header": h, "intro": intro, "outro": outro}
    return out


def join(ls):
    return norm(" ".join(l["text"] for l in ls)) if ls else MISSING


def main():
    idx, bcmp, census, a1, a2, hk = load_inputs()
    os.makedirs(OUT, exist_ok=True)
    opt_idx = {(e["class"], e["tier"], e["option"]): e for e in idx if e["kind"] == "option"}
    bmap = {(e["class"], e["tier"], e["option"]): e for e in bcmp}
    cmap = {}
    for cls, cd in census["classes"].items():
        for o in cd["options"]:
            cmap[(cls, o["tier"], o["option"])] = (cd["page"], o)
    cells = []
    trivial_counts = Counter()
    hread = {}

    for cls in CLASSES:
        canon_t = {t: {o: opt_idx[k]["text"] for k in opt_idx if k[0] == cls and k[1] == t for o in [k[2]]}
                   for t in TIERS}
        for h in HAIKU:
            key = "%s-%s" % (cls, HK_SUFFIX[h])
            if key not in hk:
                hread[(cls, h)] = None
                continue
            data, path = hk[key]
            tiers_by_no = {}
            for pos, td in enumerate(data.get("tiers", [])):
                if pos < 3 and td.get("tier") != TIERS[pos]:
                    ALIGN.append({"read": key, "note": "tier at position %d is labelled %r" % (pos, td.get("tier"))})
                tiers_by_no[td.get("tier", TIERS[pos] if pos < 3 else None)] = td
            tmap, tdata = {}, {}
            for t in TIERS:
                td = tiers_by_no.get(t)
                if td is None:
                    tmap[t] = {}
                    ALIGN.append({"read": key, "note": "tier %d absent" % t})
                    continue
                m, triv = align(canon_t[t], td.get("options", []), "%s/T%d" % (key, t))
                trivial_counts[key] += triv
                tmap[t], tdata[t] = m, td
            hread[(cls, h)] = (tmap, tdata, path, data)

    for cls in CLASSES:
        page = next(e["page"] for e in idx if e["class"] == cls)
        for t in TIERS:
            for o in sorted(k[2] for k in opt_idx if k[0] == cls and k[1] == t):
                crop = opt_idx[(cls, t, o)]["file"]
                be = bmap[(cls, t, o)]
                key = "%s/T%d/#%d" % (cls, t, o)
                src, raw, ev = {}, {}, {}
                for s in ("a1", "a2", "b1", "b2"):
                    v = be["text"].get(s)
                    if v is None:
                        src[s] = MISSING
                    elif v == "":
                        src[s] = UNREADABLE
                    else:
                        src[s] = norm(v)
                        if src[s] != v:
                            raw[s] = v
                    ev[s] = {"file": LAYER_DIR[s] % page, "crop": crop, "extractedBy": "b-compare.json rectangle match"}
                for h in HAIKU:
                    hr = hread[(cls, h)]
                    ro = hr[0][t].get(o) if hr else None
                    if ro is None:
                        src[h] = MISSING
                        ev[h] = {"file": rel(hr[2]) if hr else "absent", "note": "no aligned option"}
                    else:
                        txt = ro.get("text", "")
                        if txt == "":
                            src[h] = UNREADABLE if ro.get("unsure") else MISSING
                        else:
                            src[h] = norm(txt)
                            if src[h] != txt:
                                raw[h] = txt
                        ev[h] = {"file": rel(hr[2]), "tier": t, "readIndex": ro.get("index"),
                                 "unsure": ro.get("unsure"), "note": ro.get("note", "")}
                cells.append(cell("wording", key, src, ev, raw or None, {"cls": cls, "tier": t, "option": o}))
                pg, co = cmap[(cls, t, o)]
                for kind, ck, hf in (("boxCount", "boxCount", "boxes"), ("framed", "enclosedByFrame", "framed")):
                    src = {"census": co[ck]}
                    ev = {"census": {"file": "c-census.json", "class": cls, "page": pg,
                                     "boxes": [{k: b[k] for k in ("cx", "cy", "w", "h")} for b in co["boxes"]],
                                     "frame": co["frame"], "confidence": co.get("confidence"), "crop": crop}}
                    for h in HAIKU:
                        hr = hread[(cls, h)]
                        ro = hr[0][t].get(o) if hr else None
                        if ro is None or hf not in ro:
                            src[h] = MISSING
                            ev[h] = {"file": rel(hr[2]) if hr else "absent", "note": "no aligned option"}
                        else:
                            src[h] = ro[hf]
                            ev[h] = {"file": rel(hr[2]), "tier": t, "readIndex": ro.get("index"),
                                     "unsure": ro.get("unsure"), "note": ro.get("note", ""), "crop": crop}
                    cells.append(cell(kind, key, src, ev, None, {"cls": cls, "tier": t, "option": o}))

    for cls in CLASSES:
        page = next(e["page"] for e in idx if e["class"] == cls)
        top = {t: min(opt_idx[k]["rectPx300"][1] for k in opt_idx if k[0] == cls and k[1] == t) * 72 / 300
               for t in TIERS}
        prose = {"a1": tier_prose(lines_of(a1[page]), top), "a2": tier_prose(lines_of(a2[page]), top)}
        for t in TIERS:
            for part in ("header", "intro", "outro"):
                src, ev, raw = {}, {}, {}
                for s in ("a1", "a2"):
                    p = prose[s].get(t)
                    f = LAYER_DIR[s] % page
                    if p is None:
                        src[s] = MISSING
                        ev[s] = {"file": f, "note": "no heading line matched"}
                        continue
                    ls = [p["header"]] if part == "header" else p[part]
                    src[s] = join(ls)
                    ev[s] = {"file": f, "lines": [{k: (round(l[k], 1) if k != "text" else l[k]) for k in l} for l in ls],
                             "extractedBy": "geometry (column of the tier heading)"}
                for s in ("b1", "b2"):
                    src[s] = MISSING
                    ev[s] = {"note": "OCR layer not extracted for header/intro/outro"}
                for h in HAIKU:
                    hr = hread[(cls, h)]
                    td = hr[1].get(t) if hr else None
                    v = td.get(part, "") if td else ""
                    if v == "":
                        src[h] = MISSING
                    else:
                        src[h] = norm(v)
                        if src[h] != v:
                            raw[h] = v
                    ev[h] = {"file": rel(hr[2]) if hr else "absent", "tier": t,
                             "note": "empty string in the read = not shown in its images" if v == "" else ""}
                cells.append(cell(part, "%s/T%d/%s" % (cls, t, part), src, ev, raw or None, {"cls": cls, "tier": t}))

    # ---- secondary
    secondary = {"present": {"companion-area": "companion-area" in hk, "companion-options": "companion-options" in hk,
                             "sheet": {c: ("sheet-" + c) in hk for c in CLASSES}}, "cells": []}
    comp_canon = {k[2]: opt_idx[k]["text"] for k in opt_idx if k[0] == "ranger-companion"}
    creads = {}
    for nm in ("companion-area", "companion-options"):
        if nm in hk:
            d, p = hk[nm]
            reads = [dict(o, text=(o.get("name", "") + " " + o.get("text", "")).strip(), _text=o.get("text", ""))
                     for o in d.get("options", [])]
            m, triv = align(comp_canon, reads, nm)
            trivial_counts[nm] += triv
            creads[nm] = (m, p)
    for o in sorted(comp_canon):
        crop = opt_idx[("ranger-companion", "training", o)]["file"]
        be = bmap[("ranger-companion", "training", o)]
        for part in ("name", "wording"):
            src, ev, raw = {}, {}, {}
            for s in ("a1", "a2", "b1", "b2"):
                v = be["text"].get(s)
                if not v:
                    src[s] = MISSING
                else:
                    m = re.match(r"^\s*([^:]+?)\s*:\s*(.*)$", v, re.S)
                    if m:
                        src[s] = norm(m.group(1) if part == "name" else m.group(2))
                    else:
                        src[s] = MISSING if part == "name" else norm(v)
                ev[s] = {"file": LAYER_DIR[s] % 10, "crop": crop, "rawFull": v,
                         "note": "name = text before first ':' (colon excluded), wording = text after it"}
            for nm in ("companion-area", "companion-options"):
                if nm not in creads:
                    src[nm] = MISSING
                    ev[nm] = {"file": "absent"}
                    continue
                ro = creads[nm][0].get(o)
                if ro is None:
                    src[nm] = MISSING
                    ev[nm] = {"file": rel(creads[nm][1]), "note": "no aligned option"}
                else:
                    v = ro.get("name", "") if part == "name" else ro.get("_text", "")
                    src[nm] = norm(v) if v else MISSING
                    if v and norm(v) != v:
                        raw[nm] = v
                    ev[nm] = {"file": rel(creads[nm][1]), "readIndex": ro.get("index"), "unsure": ro.get("unsure"),
                              "note": ro.get("note", "")}
            secondary["cells"].append(cell(part, "ranger-companion/training/#%d/%s" % (o, part), src, ev, raw or None,
                                           {"group": "companion", "option": o}))
        co = cmap[("ranger-companion", None, o)][1]
        src = {"census": co["boxCount"]}
        ev = {"census": {"file": "c-census.json", "page": 10, "crop": crop,
                         "boxes": [{k: b[k] for k in ("cx", "cy", "w", "h")} for b in co["boxes"]]}}
        for nm in ("companion-area", "companion-options"):
            ro = creads[nm][0].get(o) if nm in creads else None
            src[nm] = ro["boxes"] if ro and "boxes" in ro else MISSING
            ev[nm] = {"file": rel(creads[nm][1]) if nm in creads else "absent", "crop": crop,
                      "unsure": ro.get("unsure") if ro else None}
        secondary["cells"].append(cell("boxCount", "ranger-companion/training/#%d/boxCount" % o, src, ev, None,
                                       {"group": "companion", "option": o}))
    for cls in CLASSES:
        pg = SHEET_PAGE[cls]
        d, p = hk.get("sheet-" + cls, (None, None))
        derived = {}
        for s, pages in (("a1", a1), ("a2", a2)):
            L = pages[pg]
            title = [l["text"] for l in L if l["text"].strip().casefold() == cls]
            dom = [l for l in L if "&" in l["text"] and l["yMin"] < 50 and l["xMin"] < 150]
            lbl = [l for l in L if l["text"].strip().casefold() == "evasion"]
            st = []
            for l in L:
                m = re.match(r"^start at (\d+)$", l["text"].strip(), re.I)
                if m and lbl and abs(l["xMin"] - lbl[0]["xMin"]) < 60 and 0 < l["yMin"] - lbl[0]["yMin"] < 30:
                    st.append(int(m.group(1)))
            hp = [l["text"] for l in L if re.search(r"\bstart(ing)?\b.*\bhit\b|\bhit points?\b.*\bstart", l["text"], re.I)]
            derived[s] = {"title": norm(title[0]) if title else MISSING,
                          "domains": [norm(x) for x in dom[0]["text"].split("&")] if dom else MISSING,
                          "evasion": st[0] if st else MISSING, "hitPoints": MISSING, "hp": hp}
        for fld in ("title", "domains", "evasion", "hitPoints"):
            src, ev = {}, {}
            for s in ("a1", "a2"):
                src[s] = derived[s][fld]
                ev[s] = {"file": LAYER_DIR[s] % pg, "extractedBy": "pattern match on text-layer lines"}
                if fld == "hitPoints":
                    ev[s]["note"] = "no text-layer line matched a starting-Hit-Points statement; matched lines: %s" % derived[s]["hp"]
            if d is None:
                src["haiku-sheet"] = MISSING
                ev["haiku-sheet"] = {"file": "absent"}
            else:
                v = d.get(fld)
                if fld == "domains":
                    v = [norm(x) for x in v] if v else MISSING
                elif fld == "title":
                    v = norm(v) if v else MISSING
                elif fld == "hitPoints" and not d.get("hitPointsText"):
                    v = MISSING
                src["haiku-sheet"] = v
                ev["haiku-sheet"] = {"file": rel(p), "unsure": d.get("unsure"), "note": d.get("note", "")}
                if fld == "hitPoints":
                    ev["haiku-sheet"].update(rawHitPoints=d.get("hitPoints"), rawHitPointsText=d.get("hitPointsText"))
                if fld == "evasion":
                    ev["haiku-sheet"]["evasionText"] = d.get("evasionText")
            secondary["cells"].append(cell(fld, "%s/sheet/%s" % (cls, fld), src, ev, None, {"group": "sheet", "cls": cls}))

    allcells = cells + secondary["cells"]
    kinds = Counter(c["kind"] for c in cells)
    skinds = Counter((c["group"], c["kind"]) for c in secondary["cells"])
    json.dump({"generatedBy": "scripts/class-sheet-audit/reconcile.py",
               "sources": ["a1", "a2", "b1", "b2", "census", "haiku-full", "haiku-tiers", "haiku-options"],
               "cells": cells, "secondary": secondary},
              open(os.path.join(OUT, "candidate.json"), "w"), indent=1, ensure_ascii=False)
    disputed = []
    for c in allcells:
        if c["agreement"] != "all-agree":
            d = {k: c[k] for k in ("kind", "key", "sources", "agreement", "evidence", "nAvailable")}
            for k in ("relaxedEquivalences", "rawWhereDifferentFromNormalized"):
                if k in c:
                    d[k] = c[k]
            if c["kind"] in ("boxCount", "framed") and c.get("cls"):
                crops = sorted({e["crop"] for e in c["evidence"].values() if isinstance(e, dict) and e.get("crop")})
                crops.append("crops/%s/tier-%d.png" % (c["cls"], c["tier"]))
                d["cropsToInspect"] = crops
            elif c["kind"] == "boxCount":
                d["cropsToInspect"] = sorted({e["crop"] for e in c["evidence"].values() if isinstance(e, dict) and e.get("crop")})
            disputed.append(d)
    json.dump({"count": len(disputed), "cells": disputed}, open(os.path.join(OUT, "disputed.json"), "w"),
              indent=1, ensure_ascii=False)
    write_matrix(cells, secondary, opt_idx)
    write_report(cells, secondary, hk, hread, trivial_counts, kinds, skinds, disputed)
    return cells, secondary, disputed


def fmt(v):
    if v is True:
        return "Y"
    if v is False:
        return "N"
    return "-" if v in (MISSING, UNREADABLE) else str(v)


def pair_stats(cs, srcs):
    out = {}
    for i in range(len(srcs)):
        for j in range(i + 1, len(srcs)):
            a, b = srcs[i], srcs[j]
            both = same = 0
            for c in cs:
                va, vb = c["sources"].get(a, MISSING), c["sources"].get(b, MISSING)
                if va in (MISSING, UNREADABLE) or vb in (MISSING, UNREADABLE):
                    continue
                both += 1
                same += (va == vb)
            out[(a, b)] = (same, both)
    return out


def write_matrix(cells, secondary, opt_idx):
    L = ["# Reconcile matrix", "",
         "Cell format: census | haiku-full | haiku-tiers | haiku-options. `!` = the available values are not all equal. "
         "Framed: Y/N. `-` = missing.", ""]
    by = {(c["kind"], c["key"]): c for c in cells}
    for cls in CLASSES:
        L += ["## %s" % cls, ""]
        for kind in ("boxCount", "framed"):
            L += ["### %s" % kind, "", "| option | Tier 2 | Tier 3 | Tier 4 |", "|---|---|---|---|"]
            for o in range(1, 10):
                row = ["#%d" % o]
                for t in TIERS:
                    c = by.get((kind, "%s/T%d/#%d" % (cls, t, o)))
                    if not c:
                        row.append("")
                        continue
                    vs = [fmt(c["sources"][s]) for s in ["census"] + HAIKU]
                    row.append(" / ".join(vs) + (" !" if c["agreement"] != "all-agree" else ""))
                L.append("| " + " | ".join(row) + " |")
            L.append("")
    L += ["## Summary: cells all-agree vs disputed", "", "| kind | cells | all-agree | disputed |", "|---|---|---|---|"]
    for k in ("wording", "boxCount", "framed", "header", "intro", "outro"):
        cs = [c for c in cells if c["kind"] == k]
        aa = sum(c["agreement"] == "all-agree" for c in cs)
        L.append("| %s | %d | %d | %d |" % (k, len(cs), aa, len(cs) - aa))
    L += ["", "### Per layer pair (equal / compared; cells where either source has no value are skipped)", ""]
    for k, srcs in (("boxCount", ["census"] + HAIKU), ("framed", ["census"] + HAIKU),
                    ("wording", ["a1", "a2", "b1", "b2"] + HAIKU),
                    ("header", ["a1", "a2"] + HAIKU), ("intro", ["a1", "a2"] + HAIKU), ("outro", ["a1", "a2"] + HAIKU)):
        cs = [c for c in cells if c["kind"] == k]
        L += ["**%s**" % k, "", "| pair | equal | compared | differ |", "|---|---|---|---|"]
        for (a, b), (s, n) in pair_stats(cs, srcs).items():
            L.append("| %s vs %s | %d | %d | %d |" % (a, b, s, n, n - s))
        L.append("")
    L += ["### Disputed text cells by relaxation class (header/intro/outro/wording)", ""]
    for k in ("wording", "header", "intro", "outro"):
        wd = [c for c in cells if c["kind"] == k and c["agreement"] != "all-agree"]
        rc = Counter(tuple(c.get("relaxedEquivalences", [])) for c in wd)
        L.append("- %s: %d disputed; %s" % (k, len(wd), {"+".join(a) or "beyond-relaxations": n for a, n in rc.items()}))
    L += ["", "### Per source: disputed wording cells where the source is outside the largest group", ""]
    out = Counter()
    for c in cells:
        if c["kind"] == "wording" and c["agreement"] != "all-agree":
            gs = sorted(c["agreement"], key=lambda g: -len(g["sources"]))
            for g in gs[1:]:
                for s in g["sources"]:
                    out[s] += 1
    for s, n in out.most_common():
        L.append("- %s: %d" % (s, n))
    L += ["", "## Cross-class wording differences (text layer a1 and a2)", ""]
    diffs = []
    for t in TIERS:
        for o in range(1, 10):
            if ("bard", t, o) not in opt_idx:
                continue
            g = defaultdict(list)
            for cls in CLASSES:
                c = by[("wording", "%s/T%d/#%d" % (cls, t, o))]
                g[(c["sources"]["a1"], c["sources"]["a2"])].append(cls)
            if len(g) > 1:
                diffs.append((t, o, g))
    if not diffs:
        L.append("None: for every tier/index, a1 and a2 text are identical in all nine classes.")
    for t, o, g in diffs:
        L.append("- T%d #%d: " % (t, o) + "; ".join("%s -> %r" % (",".join(cl), v) for v, cl in g.items()))
    L += ["", "## Secondary audit", ""]
    sc = secondary["cells"]
    L.append("Companion + sheet cells: %d; all-agree %d; disputed (incl. no-sources) %d."
             % (len(sc), sum(c["agreement"] == "all-agree" for c in sc), sum(c["agreement"] != "all-agree" for c in sc)))
    L += ["", "| cell | status | values by source |", "|---|---|---|"]
    for c in sc:
        ag = c["agreement"] if isinstance(c["agreement"], str) else "DISPUTED"
        vals = "; ".join("%s=%s" % (k, str(v)[:70]) for k, v in c["sources"].items())
        L.append("| %s | %s | %s |" % (c["key"], ag, vals.replace("|", "\\|")))
    open(os.path.join(OUT, "matrix.md"), "w").write("\n".join(L) + "\n")


def write_report(cells, secondary, hk, hread, trivial, kinds, skinds, disputed):
    L = ["# Reconcile report", "", "Generated by scripts/class-sheet-audit/reconcile.py. Observations only.", "",
         "## What was done", "",
         "- Canonical option list: crops/index.json (text-layer segmentation): 9 classes x (6+9+9) = 216 option positions.",
         "- Wording sources per option: a1, a2, b1, b2 (from b-compare.json, used as stored, OCR junk not stripped), haiku-full, haiku-tiers, haiku-options (aligned by text).",
         "- boxCount/framed sources: census (c-census.json boxCount / enclosedByFrame) and the three vision reads. Text layers and OCR have no value for these and are not listed as sources.",
         "- header/intro/outro: a1 and a2 derived by geometry (lines in the column of each Tier heading; intro = lines under the heading and above the first option crop; outro = chain of lines starting at 'Update your level'). b1/b2 were not extracted for these (recorded missing). An empty string in a vision read is treated as missing (prompt: empty = not shown in its images).",
         "- Normalization: whitespace collapse, curly/straight quotes, dash variants, ligatures. Nothing else; case, trailing punctuation and OCR junk compared as written and annotated via `relaxedEquivalences`.",
         "- Vision `unsure` and `note` kept in evidence; values not dropped because of them.",
         "- Sheet hitPoints: every sheet read gave hitPointsText '' and hitPoints 0, its own note calling 0 a placeholder; recorded as missing, raw numbers kept in evidence. Text-layer sheet values are pattern matches (title line equal to class name; '&' line near top-left; 'Start at N' beneath the Evasion label); no text-layer line states starting Hit Points.",
         "- Companion: name = text before first ':' for text layers/OCR (colon excluded); vision reads store the name separately. companion-area names include a trailing ':' while companion-options names do not.", ""]
    L += ["## Cell counts", "", "Guide cells: %d" % len(cells)]
    L += ["- %s: %d" % (k, v) for k, v in sorted(kinds.items())]
    L += ["", "Secondary cells: %d" % len(secondary["cells"])]
    L += ["- %s %s: %d" % (k[0], k[1], v) for k, v in sorted(skinds.items())]
    allc = cells + secondary["cells"]
    aa = sum(c["agreement"] == "all-agree" for c in allc)
    ns = sum(c["agreement"] == "no-sources" for c in allc)
    L += ["", "All-agree: %d; not all-agree: %d (of which no-sources %d); total %d." % (aa, len(allc) - aa, ns, len(allc)), ""]
    L += ["## Secondary inputs", "",
          "- companion-area.json: %s; companion-options.json: %s" % (
              "present" if "companion-area" in hk else "absent", "present" if "companion-options" in hk else "absent"),
          "- sheet-<class>.json present for: %s" % ", ".join(c for c in CLASSES if "sheet-" + c in hk), ""]
    L += ["## Malformed inputs", ""]
    if not NOTES:
        L.append("None.")
    for n in NOTES:
        L.append("- %s: parsed first complete JSON value (%d of %d chars); discarded tail: %r"
                 % (n["file"], n["firstValueChars"], n["totalChars"], n["discardedTail"]))
    L += ["", "## Alignment decisions (vision reads to canonical options)", "",
          "Trivial alignments (read index == canonical index and similarity >= 0.9) are counted only: "
          + ", ".join("%s %d" % (k, v) for k, v in sorted(trivial.items())), ""]
    if not ALIGN:
        L.append("Every vision-read option aligned trivially; no re-indexing, merging, splitting, unaligned option or count mismatch.")
    for a in ALIGN:
        L.append("- " + json.dumps(a, ensure_ascii=False))
    L += ["", "## Suspicious / notable observations", ""]
    obs = []
    vec = defaultdict(list)
    for cls in CLASSES:
        for h in HAIKU:
            hr = hread[(cls, h)]
            if not hr:
                obs.append("%s %s: file absent" % (cls, h))
                continue
            for k in ("boxes", "framed"):
                v = tuple(tuple(o.get(k) for o in hr[1][t]["options"]) for t in TIERS if t in hr[1])
                vec[(h, k, v)].append(cls)
            b = {t: [o.get("boxes") for o in hr[1][t]["options"]] for t in TIERS if t in hr[1]}
            if len(b) == 3:
                if b[3] == b[4]:
                    obs.append("%s %s: Tier 3 and Tier 4 box-count vectors identical %s; Tier 2 vector %s is %s the first six of Tier 3"
                               % (cls, h, b[3], b[2], "equal to" if b[2] == b[3][:6] else "different from"))
                if b[2] == b[3][:6] == b[4][:6] and len({x for t in TIERS for x in b[t]}) == 1:
                    obs.append("%s %s: one single box count in every option of every tier" % (cls, h))
            un = [(t, o["index"]) for t in TIERS if t in hr[1] for o in hr[1][t]["options"] if o.get("unsure")]
            if un:
                obs.append("%s %s: unsure=true on %s" % (cls, h, un))
            if hr[3].get("problems"):
                obs.append("%s %s problems field: %s" % (cls, h, hr[3]["problems"]))
    for (h, k, v), cl in sorted(vec.items(), key=lambda x: (x[0][0], x[0][1], -len(x[1]))):
        obs.append("%s %s pattern %s shared by %d class(es): %s" % (h, k, [list(x) for x in v], len(cl), ",".join(cl)))
    cp = {tuple(c["sources"]["census"] for c in cells if c["kind"] == "boxCount" and c["cls"] == cls) for cls in CLASSES}
    obs.append("census boxCount distinct patterns across the nine classes: %d" % len(cp))
    for h in HAIKU:
        n = sum(1 for c in cells if c["kind"] == "wording" and c["sources"][h] not in (MISSING, UNREADABLE)
                and c["sources"]["a1"] != c["sources"][h])
        obs.append("%s wording differs from a1 in %d of 216 option cells" % (h, n))
    for k in ("header", "intro", "outro"):
        for h in HAIKU:
            miss = sum(1 for c in cells if c["kind"] == k and c["sources"][h] == MISSING)
            obs.append("%s %s: %d of 27 cells missing (read empty)" % (h, k, miss))
        for s in ("a1", "a2"):
            miss = sum(1 for c in cells if c["kind"] == k and c["sources"][s] == MISSING)
            obs.append("%s %s: %d of 27 cells missing from geometric extraction" % (s, k, miss))
        ds = [c for c in cells if c["kind"] == k and c["agreement"] != "all-agree"]
        obs.append("%s cells not all-agree: %d; relaxedEquivalences: %s" % (
            k, len(ds), {"+".join(a) or "none": n for a, n in Counter(tuple(c.get("relaxedEquivalences", [])) for c in ds).items()}))
    wf = [c for c in cells if c["kind"] == "framed" and c["cls"] == "warrior" and c["sources"]["haiku-full"] is not True and c["sources"]["census"] is True]
    if wf:
        obs.append("warrior haiku-full: framed=false on every option of every tier, differing from census on %d options; other eight classes' haiku-full reads have framed=true on T3/T4 #8,#9" % len(wf))
    obs.append("ranger-companion #2: text-layer and OCR text for option 2 is interleaved with the 'Light in the Dark' name (round0 report: icon on the same row), so the name/wording split on the first ':' of the b-compare text yields a name containing 'Use this as an additional' and a wording lacking it; this is an extraction artifact of the split, not a re-read of the page")
    L += ["- " + o for o in obs]
    mc = [c for c in cells if c["kind"] in ("wording", "boxCount", "framed")
          and any(v in (MISSING, UNREADABLE) for v in c["sources"].values())]
    L += ["", "## Option cells with a missing/unreadable source", "",
          "%d cells; first 20: %s" % (len(mc), [(c["kind"], c["key"], [k for k, v in c["sources"].items() if v in (MISSING, UNREADABLE)]) for c in mc[:20]])]
    L += ["", "## What a validator should look at first", ""]
    cf = [d for d in disputed if d["kind"] in ("boxCount", "framed")]
    L.append("1. Disputed boxCount/framed cells (%d; crops listed in disputed.json `cropsToInspect`):" % len(cf))
    L += ["   - %s %s: %s" % (d["kind"], d["key"], json.dumps(d["agreement"], ensure_ascii=False)) for d in cf]
    wd = [d for d in disputed if d["kind"] == "wording"]
    L.append("2. Disputed wording cells: %d (%s)" % (len(wd), {"+".join(a) or "beyond-relaxations": n for a, n in Counter(tuple(d.get("relaxedEquivalences", [])) for d in wd).items()}))
    L.append("3. Disputed header/intro/outro cells: %d" % sum(d["kind"] in ("header", "intro", "outro") for d in disputed))
    L.append("4. Disputed secondary cells: %d" % sum(d["key"].startswith("ranger-companion") or "/sheet/" in d["key"] for d in disputed))
    open(os.path.join(OUT, "reconcile-report.md"), "w").write("\n".join(L) + "\n")


if __name__ == "__main__":
    cells, secondary, disputed = main()
    print("guide cells", len(cells), "secondary", len(secondary["cells"]), "not-all-agree", len(disputed))
