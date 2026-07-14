#!/usr/bin/env python3
"""Layered audit of the nine class-guide pages (wording facts only).

Parses each machine layer independently (A1 pdftotext, A2 PDFKit, B1 tesseract, B2 Apple Vision), loads the D vision
read when present, compares after norm(), and writes .work/guides/{candidate,cells,disputed}.json and matrix.md.
No page text lives in this file: only block-heading anchors and layout logic.
Run from the repo root: python3 scripts/class-sheet-audit/guides.py"""
import json, csv, os, re, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__))))
from norm import GUIDE, W, norm

K = 72 / 300
OUT = f"{W}/guides"
TRAITS = ["agility", "strength", "finesse", "instinct", "presence", "knowledge"]
ABSENT = "(not printed)"
FACTS = ["suggestedTraits", "primaryWeapon", "primaryWeaponFeature", "secondaryWeapon", "secondaryWeaponFeature",
         "armor", "armorFeature", "inventoryTake", "inventoryChoice", "classItems", "spellCarrier",
         "backgroundQuestions", "connectionQuestions"]
LISTS = {"classItems", "backgroundQuestions", "connectionQuestions"}

# ---------- line loaders (all produce {text,x0,y0,x1,y1} in PDF points, top-down) ----------
def L(text, x0, y0, x1, y1): return {"text": text.strip(), "x0": x0, "y0": y0, "x1": x1, "y1": y1}

def load_a(layer, p):
    d = json.load(open(f"{W}/{layer}/page-{p:02d}.json"))
    return [L(x["text"].replace("\t", " "), x["xMin"], x["yMin"], x["xMax"], x["yMax"]) for x in d if x["text"].strip()]

def load_b1(p, gap=15):
    rows = list(csv.DictReader(open(f"{W}/b1-tesseract/page-{p:02d}.tsv"), delimiter="\t", quoting=csv.QUOTE_NONE))
    groups = {}
    for r in rows:
        if r["level"] == "5" and r["text"].strip():
            groups.setdefault((r["block_num"], r["par_num"], r["line_num"]), []).append(
                (int(r["left"]) * K, int(r["top"]) * K, (int(r["left"]) + int(r["width"])) * K, (int(r["top"]) + int(r["height"])) * K, r["text"]))
    out = []
    for ws in groups.values():
        ws.sort(key=lambda w: w[0]); cur = [ws[0]]
        for w in ws[1:]:
            if w[0] - cur[-1][2] > gap: out.append(cur); cur = [w]
            else: cur.append(w)
        out.append(cur)
    return [L(" ".join(w[4] for w in c), min(w[0] for w in c), min(w[1] for w in c), max(w[2] for w in c), max(w[3] for w in c)) for c in out]

def load_b2(p):
    d = json.load(open(f"{W}/b2-vision/page-{p:02d}.json"))
    return [L(o["text"], o["bbox"]["x"] * K, o["bbox"]["y"] * K, (o["bbox"]["x"] + o["bbox"]["w"]) * K, (o["bbox"]["y"] + o["bbox"]["h"]) * K) for o in d if o["text"].strip()]

# ---------- parsing ----------
def sign_int(s):
    s = s.replace("−", "-").replace("–", "-").replace("—", "-").strip()
    return int(s)

def cx(l): return (l["x0"] + l["x1"]) / 2
def nz(l): return norm(l["text"])
def srt(ls): return sorted(ls, key=lambda l: (round(l["y0"]), l["x0"]))
def join(ls): return " ".join(l["text"] for l in ls).strip()

HEADS = [("traits", r"^suggested\s*traits"), ("primary", r"^suggested\s*primary\s*weapon"),
         ("secondary", r"^suggested\s*secondary\s*weapon"), ("armor", r"^suggested\s*armou?r")]

def head_of(l):
    n = nz(l)
    for k, rx in HEADS:
        if re.match(rx, n): return k
    return None

def parse_page(lines, raw_fallback=False):
    """Returns (facts, reasons). facts[f] is a value or None; reasons[f] explains None.
    raw_fallback (recognition layers): a trait block that does not parse is kept as an 'unparsed:' string so the reader sees what was read."""
    lines = [l for l in lines if re.search(r"[A-Za-z0-9]", l["text"])]  # drop pure-symbol noise (rules, ornaments)
    F, R = {}, {}
    def fail(f, why): F[f] = None; R[f] = why
    # shared anchor: the questions heading row (columns are located by x, so a merged heading line is harmless)
    qh = [l for l in lines if re.search(r"background questions", nz(l)) or nz(l) == "connections"]
    yQ = min((l["y0"] for l in qh), default=None)
    # ---- left column: traits / weapons / armor
    left = srt([l for l in lines if cx(l) < 235 and l["y0"] > 40 and (yQ is None or l["y0"] < yQ - 3)])
    blocks, cur = {}, None
    for l in left:
        h = head_of(l)
        if h: cur = h; blocks[cur] = []; continue
        if cur: blocks[cur].append(l)
    if "traits" not in blocks: fail("suggestedTraits", "heading not found")
    else:
        t = join(blocks["traits"]); found = {}
        for m in re.finditer(r"([+\-−–]?\s?\d)\s*(Agility|Strength|Finesse|Instinct|Presence|Knowledge)", t, re.I):
            try: found[m.group(2).lower()] = sign_int(m.group(1).replace(" ", ""))
            except ValueError: pass
        if set(found) == set(TRAITS): F["suggestedTraits"] = {k: found[k] for k in TRAITS}
        elif raw_fallback: F["suggestedTraits"] = "unparsed: " + t; R["suggestedTraits"] = "kept raw"
        else: fail("suggestedTraits", f"parsed only {sorted(found)} from block")
    def stat_feature(key, name, end_rx, required):
        if key not in blocks:
            if required: fail(name, "heading not found"); fail(name + "Feature", "heading not found")
            else: F[name] = ABSENT; F[name + "Feature"] = ABSENT
            return
        ls = blocks[key]; stat = []; i = 0
        while i < len(ls):
            stat.append(ls[i]["text"]); i += 1
            if re.search(end_rx, norm(" ".join(stat))): break
        else:
            why = "stat-line terminator not found; block read: " + join(ls)
            fail(name, why); fail(name + "Feature", why); return
        F[name] = " ".join(stat); rest = ls[i:]
        F[name + "Feature"] = join(rest) if rest else ABSENT
    stat_feature("primary", "primaryWeapon", r"(one|two)\s*-?\s*handed\s*$", True)
    stat_feature("secondary", "secondaryWeapon", r"(one|two)\s*-?\s*handed\s*$", False)  # absence is a legitimate fact
    stat_feature("armor", "armor", r"score\s*\d+\s*$", True)
    # ---- middle column: inventory
    mid = srt([l for l in lines if 235 <= cx(l) < 430 and l["y0"] > 40 and (yQ is None or l["y0"] < yQ - 3)])
    sec, S = None, {}
    HX = r"(take|then choose between|and either|then decide what you carry)"
    for l in mid:
        n = nz(l)
        m = re.match(r"^" + HX + r"\s*:?\s*(.*)$", n)
        if m:
            sec = {"take": "take", "then choose between": "choose", "and either": "items", "then decide what you carry": "spell"}[m.group(1)]
            S[sec] = []
            rest = re.sub(r"^(?i:" + HX + r")\s*:?\s*", "", l["text"]).strip()
            if rest: S[sec].append(rest)
            continue
        if sec == "spell" and re.match(r"^your spells in\s*:?", n):
            rest = re.sub(r"^(?i:your spells in)\s*:?\s*", "", l["text"]).strip()
            if rest: S[sec].append(rest)
            continue
        if sec: S[sec].append(l["text"])
    for key, f in (("take", "inventoryTake"), ("choose", "inventoryChoice")):
        if S.get(key): F[f] = " ".join(S[key])
        else: fail(f, "heading not found or empty")
    if S.get("items"):
        F["classItems"] = [x.strip() for x in re.split(r"\s+OR\s+", " ".join(S["items"])) if x.strip()]
    else: fail("classItems", "heading not found or empty")
    F["spellCarrier"] = " ".join(S["spell"]) if S.get("spell") else ABSENT
    # ---- questions: grouped by vertical gaps (a question may hold two sentences)
    def questions(f, pred):
        if yQ is None: fail(f, "questions heading not found"); return
        stop = [l["y0"] for l in lines if re.match(r"^(then work with|tier 2)", nz(l)) and l["y0"] > yQ + 30]
        ymax = min(stop) - 3 if stop else yQ + 210
        col = srt([l for l in lines if pred(l) and yQ + 32 <= l["y0"] < ymax])
        qs, last = [], None
        for l in col:
            if not qs or l["y0"] - last > 20: qs.append([])
            qs[-1].append(l["text"]); last = l["y0"]
        if qs: F[f] = [" ".join(q) for q in qs]
        else: fail(f, "no question lines found")
    questions("backgroundQuestions", lambda l: cx(l) < 235)
    questions("connectionQuestions", lambda l: cx(l) >= 330)
    for f in FACTS: F.setdefault(f, None)
    return F, R

# ---------- D layer ----------
def abs_if_empty(v): return ABSENT if v is None or (isinstance(v, str) and not v.strip()) else v

def parse_d(cls):
    path = f"{W}/guides/d-haiku/{cls}.json"
    if not os.path.exists(path): return None, None
    try: d = json.load(open(path))
    except Exception as e: return {f: None for f in FACTS}, {f: f"unreadable JSON: {e}" for f in FACTS}
    F, R = {}, {}
    t = d.get("suggestedTraits")
    if isinstance(t, dict):
        try: F["suggestedTraits"] = {k: sign_int(str(t[k])) for k in TRAITS}
        except Exception: F["suggestedTraits"] = None; R["suggestedTraits"] = "unparseable traits"
    else: F["suggestedTraits"] = None; R["suggestedTraits"] = "missing"
    for f in FACTS:
        if f == "suggestedTraits": continue
        v = d.get(f)
        if f in LISTS:
            F[f] = [str(x) for x in v] if isinstance(v, list) else None
            if F[f] is None: R[f] = "missing"
        elif f == "inventoryChoice" and isinstance(v, list):
            F[f] = " OR ".join(str(x) for x in v)  # D stores the choice as a list; the printed form joins it with OR
        elif f in ("secondaryWeapon", "secondaryWeaponFeature", "spellCarrier", "primaryWeaponFeature", "armorFeature"):
            F[f] = abs_if_empty(v)
        else:
            F[f] = v if isinstance(v, str) and v.strip() else None
            if F[f] is None: R[f] = "missing"
    R["_unsure"] = d.get("unsure"); R["_problems"] = d.get("problems")
    return F, R

# ---------- comparison ----------
def canon(v):
    if v is None: return None
    if isinstance(v, dict): return ", ".join(f"{k}={v[k]:+d}" for k in TRAITS)
    return norm(str(v))
def loose(s): return re.sub(r"[^a-z0-9]", "", s) if s else s
def show(v): return v if isinstance(v, str) else (json.dumps(v, ensure_ascii=False) if v is not None else None)

def main():
    layers = {}  # layer -> class -> (F, R)
    for p, cls in GUIDE.items():
        srcs = {"a1": lambda: load_a("a1-pdftotext", p), "a2": lambda: load_a("a2-pdfkit", p), "b1": lambda: load_b1(p), "b2": lambda: load_b2(p)}
        raw = {"b1", "b2"}
        for name, loader in srcs.items():
            try: layers.setdefault(name, {})[cls] = parse_page(loader(), name in raw)
            except Exception as e:
                layers.setdefault(name, {})[cls] = ({f: None for f in FACTS}, {f: f"layer failed: {type(e).__name__}: {e}" for f in FACTS})
        layers.setdefault("d", {})[cls] = parse_d(cls)
    d_present = [c for c in GUIDE.values() if layers["d"][c][0] is not None]
    d_pending = [c for c in GUIDE.values() if layers["d"][c][0] is None]
    cells, candidate = [], {}
    def cell_for(cls, base, idx, count):
        vals, rs = {}, {}
        for ly in ("a1", "a2", "b1", "b2", "d"):
            F, R = layers[ly][cls]
            if F is None: vals[ly] = "pending"; continue
            v = F.get(base)
            if count: vals[ly] = len(v) if v is not None else None
            elif idx is None: vals[ly] = v
            else: vals[ly] = v[idx - 1] if v is not None and idx <= len(v) else None
            if vals[ly] is None: rs[ly] = (R or {}).get(base, "no value at this index")
        return vals, rs
    for p, cls in GUIDE.items():
        candidate[cls] = {}
        for fact in FACTS:
            targets = [(fact, None, False)]
            if fact in LISTS:
                n = max([len(layers[ly][cls][0][fact]) for ly in layers if layers[ly][cls][0] is not None and layers[ly][cls][0].get(fact) is not None] or [0])
                targets = [(fact + ".count", None, True)] + [(fact, i, False) for i in range(1, n + 1)]
            cand_list = []
            for f2, idx, count in targets:
                vals, rs = cell_for(cls, fact, idx, count)
                cn = {k: (canon(v) if v != "pending" else "pending") for k, v in vals.items()}
                cn = {k: (str(v) if isinstance(v, int) else v) for k, v in cn.items()}
                if count: cn = {k: (str(vals[k]) if vals[k] is not None else None) if vals[k] != "pending" else "pending" for k in vals}
                notes = []
                if cn["a1"] is None or cn["a2"] is None:
                    status = "disputed"; notes.append("text layer unreadable: " + "; ".join(f"{k}: {rs.get(k)}" for k in ("a1", "a2") if cn[k] is None))
                elif cn["a1"] != cn["a2"]:
                    status = "disputed"; notes.append("A1 and A2 differ" + (" (only punctuation/spacing)" if loose(cn["a1"]) == loose(cn["a2"]) else ""))
                else:
                    diff = [k for k in ("b1", "b2", "d") if cn[k] != "pending" and cn[k] != cn["a1"]]
                    status = "text-agreed-recognition-differs" if diff else "agreed"
                    for k in diff:
                        why = f"unreadable ({rs.get(k)})" if cn[k] is None else ("differs only in punctuation/spacing" if loose(cn[k]) == loose(cn["a1"]) and not isinstance(vals[k], dict) else "differs")
                        notes.append(f"{k}: {why}")
                    if cn["d"] == "pending": notes.append("D pending")
                cells.append({"class": cls, "page": p, "fact": f2, "index": idx, "values": vals, "status": status, "notes": notes})
                best = None if status == "disputed" else vals["a1"]
                if idx is not None: cand_list.append(best)
                else: candidate[cls][f2] = best
            if fact in LISTS: candidate[cls][fact] = cand_list
    os.makedirs(OUT, exist_ok=True)
    disputed = [c for c in cells if c["status"] != "agreed"]
    json.dump(candidate, open(f"{OUT}/candidate.json", "w"), indent=1, ensure_ascii=False)
    json.dump(cells, open(f"{OUT}/cells.json", "w"), indent=1, ensure_ascii=False)
    json.dump(disputed, open(f"{OUT}/disputed.json", "w"), indent=1, ensure_ascii=False)
    md = ["# Guide wording audit matrix", "", f"D layer present: {', '.join(d_present) or 'none'}; pending: {', '.join(d_pending) or 'none'}", ""]
    for p, cls in GUIDE.items():
        md += [f"## {cls} (page {p})", "", "| fact | status | readings |", "|---|---|---|"]
        for c in [c for c in cells if c["class"] == cls]:
            name = c["fact"] + (f"[{c['index']}]" if c["index"] else "")
            if c["status"] == "agreed": rd = "A1=A2=B1=B2" + ("=D" if c["values"]["d"] != "pending" else "")
            else: rd = "<br>".join(f"{k}: `{show(v)}`" for k, v in c["values"].items()) + "<br>" + "; ".join(c["notes"])
            md.append(f"| {name} | {c['status']} | {rd.replace('|', '/')} |")
        md.append("")
    open(f"{OUT}/matrix.md", "w").write("\n".join(md))
    sts = ["agreed", "text-agreed-recognition-differs", "disputed"]
    print("cells:", len(cells), {s: sum(c["status"] == s for c in cells) for s in sts})
    print(f"D present: {len(d_present)}/9")
    print(f"{'class':10}" + "".join(f"{s[:14]:>16}" for s in sts) + "   bgQ(a1/a2) connQ items secondary spellCarrier")
    for cls in GUIDE.values():
        cs = [c for c in cells if c["class"] == cls]
        cand = {ly: layers[ly][cls][0] for ly in ("a1", "a2")}
        cnt = lambda f: "/".join(str(len(cand[ly][f]) if cand[ly][f] is not None else "-") for ly in ("a1", "a2"))
        sec = "/".join("Y" if cand[ly]["secondaryWeapon"] not in (None, ABSENT) else "n" for ly in ("a1", "a2"))
        sp = "/".join("Y" if cand[ly]["spellCarrier"] not in (None, ABSENT) else "n" for ly in ("a1", "a2"))
        print(f"{cls:10}" + "".join(f"{sum(c['status'] == s for c in cs):>16}" for s in sts) + f"   {cnt('backgroundQuestions'):>9} {cnt('connectionQuestions'):>5} {cnt('classItems'):>5} {sec:>9} {sp:>12}")

if __name__ == "__main__":
    main()
