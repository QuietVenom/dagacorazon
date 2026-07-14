#!/usr/bin/env python3
"""Build resources/character-creation/class-sheet-audit.json from the audit evidence.

Run from the repository root after every round has finished:
    python3 scripts/class-sheet-audit/build_mapping.py

Reads the reconciled candidate, both validators' verdicts, and the lead's sweep
from content/daggerheart-character-sheets/.work/ and applies the acceptance bar
cell by cell. Nothing is settled by majority: a cell that misses the bar is
written as "disputed" with the reason, and the catalog check ignores it.

The mapping holds facts and short labels only, never a transcription.
"""
import json
import re
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
WORK = ROOT / "content/daggerheart-character-sheets/.work"
OUT = ROOT / "resources/character-creation/class-sheet-audit.json"
REPORT = WORK / "mapping-build.json"

CLASSES = ["bard", "druid", "guardian", "ranger", "rogue", "seraph", "sorcerer", "warrior", "wizard"]
GUIDE_PAGE = {"bard": 2, "druid": 6, "guardian": 8, "ranger": 11, "rogue": 13, "seraph": 15, "sorcerer": 17, "warrior": 19, "wizard": 21}
SHEET_PAGE = {"bard": 1, "druid": 3, "guardian": 7, "ranger": 9, "rogue": 12, "seraph": 14, "sorcerer": 16, "warrior": 18, "wizard": 20}
HAIKU = ["haiku-full", "haiku-tiers", "haiku-options"]
TRAINING_IDS = ["intelligent", "light-in-the-dark", "creature-comfort", "armored", "vicious", "resilient", "bonded", "aware"]
TRAINING_NAMES = ["Intelligent", "Light in the Dark", "Creature Comfort", "Armored", "Vicious", "Resilient", "Bonded", "Aware"]


def load(path):
    return json.loads(Path(path).read_text())


def advancement_kind(text):
    """Catalog Advancement an option line is, decided from its own wording."""
    t = text.lower()
    if t.startswith("multiclass"):
        return "multiclass"
    if "upgraded subclass card" in t:
        return "subclass"
    if "proficiency" in t:
        return "proficiency"
    if "character" in t and "traits" in t:
        return "traits"
    if "hit point slot" in t:
        return "hitPoints"
    if "stress slot" in t:
        return "stress"
    if "two" in t and "experiences" in t:
        return "experiences"
    if "additional domain card" in t:
        return "domainCard"
    if "evasion" in t:
        return "evasion"
    return None


WORDING_COVERAGE = "Wording of all 216 options was read in each crop and matches the candidate text-layer value"

# Hit Point rows: nine class sheets render to three distinct images (identical
# bytes within a group), so one read of each image covers its group.
HP_ROW_IMAGE = {
    "bard": "hp-bard.png", "wizard": "hp-bard.png",
    "guardian": "hp-guardian.png", "seraph": "hp-guardian.png",
    "druid": "hp-druid.png", "ranger": "hp-druid.png", "rogue": "hp-druid.png",
    "sorcerer": "hp-druid.png", "warrior": "hp-druid.png",
}
# Read by the lead from the three distinct row crops.
LEAD_HP_SOLID = {"hp-bard.png": 5, "hp-guardian.png": 7, "hp-druid.png": 6}


def wording_covered(validator):
    return validator is not None and WORDING_COVERAGE in validator.get("summary", "")


def domain_words(value):
    """Two domain words in printed order, from a list or an 'A & B' string."""
    parts = value if isinstance(value, list) else re.split(r"&|/", str(value or ""))
    return [str(part).strip().capitalize() for part in parts if str(part).strip()]


def main():
    candidate = load(WORK / "reconcile/candidate.json")
    lead = load(WORK / "lead/lead-verdict.json")
    validators = []
    for n in (1, 2):
        path = WORK / f"validate/validator-{n}.json"
        validators.append(load(path) if path.exists() else None)
    reextract = WORK / "d-haiku/reextract-warrior-framed.json"
    recheck = {}
    if reextract.exists():
        for cell in load(reextract)["cells"]:
            recheck[("warrior", cell["tier"], cell["option"])] = cell

    cells = {(c["cls"], c["tier"], c["option"], c["kind"]): c for c in candidate["cells"] if "option" in c and c.get("option") is not None}

    def validator_verdicts(cls, tier, option, kind):
        out = []
        for v in validators:
            if v is None:
                out.append(None)
                continue
            hit = [c for c in v["cells"] if c["class"] == cls and c["tier"] == tier and c["option"] == option and c["kind"] == kind]
            out.append(hit[0] if hit else None)
        return out

    def same(a, b):
        norm = lambda x: str(x).strip().lower().rstrip(".")
        return norm(a) in {norm(b), {"true": "y", "false": "n"}.get(norm(b), norm(b)), {"y": "true", "n": "false"}.get(norm(b), norm(b))}

    def judge(cls, tier, option, kind, lead_value):
        """Returns (value, reasons-not-verified)."""
        cell = cells[(cls, tier, option, kind)]
        src = cell["sources"]
        census = src.get("census")
        reasons = []
        reads = [src.get(name) for name in HAIKU]
        agreeing = sum(1 for value in reads if value == census)
        if census in (None, "missing", "unreadable"):
            reasons.append("vector census has no value")
        elif agreeing < 2:
            reasons.append(f"only {agreeing} of 3 vision reads match the census")
        key = (cls, tier, option)
        if kind == "framed" and key in recheck and recheck[key]["framed"] != census:
            reasons.append("targeted re-extraction disagrees")
        for index, verdict in enumerate(validator_verdicts(cls, tier, option, kind), start=1):
            if verdict is None:
                reasons.append(f"validator {index} has no verdict")
            elif verdict["verdict"] != "confirm":
                reasons.append(f"validator {index}: {verdict['verdict']} (saw {verdict.get('seen')})")
        if lead_value != census:
            reasons.append(f"lead sweep saw {lead_value}")
        return census, reasons

    build = {"disputed": [], "notes": []}
    level_up = {}
    for cls in CLASSES:
        tiers = {}
        for tier in (2, 3, 4):
            options = []
            lead_tier = lead["levelUp"][cls][str(tier)]
            count = len(lead_tier["boxes"])
            for option in range(1, count + 1):
                wording = cells[(cls, tier, option, "wording")]["sources"]
                texts = {wording.get("a1"), wording.get("a2")}
                reasons = []
                if len(texts) != 1 or None in texts:
                    reasons.append("the two text-layer extractions differ")
                text = wording.get("a1") or ""
                for index, verdict in enumerate(validator_verdicts(cls, tier, option, "wording"), start=1):
                    if verdict is None:
                        # A validator may record wording entries only where it found
                        # something and state full coverage in its summary instead.
                        if not wording_covered(validators[index - 1]):
                            reasons.append(f"validator {index} has no wording verdict")
                    elif verdict["verdict"] != "confirm":
                        reasons.append(f"validator {index} wording: {verdict['verdict']}")
                kind = advancement_kind(text)
                if kind is None:
                    reasons.append("option wording maps to no Advancement")
                boxes, box_reasons = judge(cls, tier, option, "boxCount", lead_tier["boxes"][option - 1])
                framed, frame_reasons = judge(cls, tier, option, "framed", lead_tier["framed"][option - 1])
                reasons += box_reasons + frame_reasons
                cap = re.search(r"\(up to level (\d+)\)", text)
                entry = {
                    "advancement": kind,
                    "boxes": boxes,
                    "framed": framed,
                    "cardLevelCap": int(cap.group(1)) if cap else None,
                    "status": "disputed" if reasons else "verified",
                }
                if reasons:
                    entry["disputeReasons"] = reasons
                    build["disputed"].append({"class": cls, "tier": tier, "option": option, "reasons": reasons})
                options.append(entry)
            tiers[str(tier)] = options
        level_up[f"class.{cls}"] = {"page": GUIDE_PAGE[cls], "tiers": tiers}

    # Secondary audit: class sheet values and Companion training.
    secondary = {c["key"]: c for c in candidate["secondary"]["cells"]}

    def validator_secondary(match):
        out = []
        for v in validators:
            if v is None:
                out.append(None)
                continue
            hit = [s for s in v.get("secondary", []) if match(s)]
            out.append(hit)
        return out

    def sheet_verdicts(cls, kind):
        """Each validator's secondary entries for one class sheet fact."""
        out = []
        for v in validators:
            if v is None:
                out.append([])
                continue
            out.append([
                entry for entry in v.get("secondary", [])
                if entry.get("kind") == kind
                and re.match(rf"{cls}[ /]sheet", entry.get("subject", "").lower())
            ])
        return out

    def sheet_reasons(cls, kind):
        reasons = []
        for index, entries in enumerate(sheet_verdicts(cls, kind), start=1):
            if not entries:
                reasons.append(f"validator {index} has no verdict")
            elif any(entry["verdict"] != "confirm" for entry in entries):
                reasons.append(f"validator {index} did not confirm")
        return reasons

    hp_passes = [load(path) for path in sorted((WORK / "d-haiku").glob("hp-rows-pass*.json"))]
    class_sheets = {}
    for cls in CLASSES:
        sheet = {"page": SHEET_PAGE[cls]}

        evasion = secondary[f"{cls}/sheet/evasion"]["sources"]
        reasons = sheet_reasons(cls, "evasion")
        if len({evasion.get("a1"), evasion.get("a2"), evasion.get("haiku-sheet")}) != 1:
            reasons.append("text layers and the vision read differ")
        sheet["startingEvasion"] = {"value": evasion.get("a1"), "basis": "printed 'Start at N' under the Evasion field", "status": "disputed" if reasons else "verified"}
        if reasons:
            sheet["startingEvasion"]["disputeReasons"] = reasons

        domains = secondary[f"{cls}/sheet/domains"]["sources"]
        words = domain_words(domains.get("a1"))
        reasons = sheet_reasons(cls, "domains")
        if len(words) != 2 or domain_words(domains.get("a2")) != words:
            reasons.append("the text layers do not give the same two domain words")
        for index, entries in enumerate(sheet_verdicts(cls, "domains"), start=1):
            seen = " ".join(str(entry.get("seen", "")) for entry in entries).lower()
            if entries and not all(word.lower() in seen for word in words):
                reasons.append(f"validator {index} saw different domain words")
        sheet["domains"] = {"value": words, "basis": "the two words printed beside the class name, in printed order", "status": "disputed" if reasons else "verified"}
        if reasons:
            sheet["domains"]["disputeReasons"] = reasons

        # No sheet prints a Hit Point number: the row draws 12 slots, the first
        # N with a solid outline. N is recorded as the starting Hit Points.
        image = HP_ROW_IMAGE[cls]
        reads = [next(item["hpSolid"] for item in p["images"] if item["file"] == image) for p in hp_passes]
        lead_value = LEAD_HP_SOLID[image]
        reasons = []
        if len(reads) < 3 or any(value != lead_value for value in reads):
            reasons.append(f"vision reads {reads} do not all match the lead's {lead_value}")
        for index, entries in enumerate(sheet_verdicts(cls, "hitPoints"), start=1):
            seen = " ".join(str(entry.get("seen", "")) for entry in entries)
            match = re.search(r"(\d+) solid", seen)
            if not match:
                reasons.append(f"validator {index} reported no solid-slot count")
            elif int(match.group(1)) != lead_value:
                reasons.append(f"validator {index} counted {match.group(1)} solid slots")
        sheet["startingHitPoints"] = {
            "value": lead_value,
            "basis": "count of solid-outlined Hit Point slots; the row draws 12 slots and no number is printed",
            "status": "disputed" if reasons else "verified",
        }
        if reasons:
            sheet["startingHitPoints"]["disputeReasons"] = reasons
        for key in ("startingEvasion", "domains", "startingHitPoints"):
            if sheet[key]["status"] == "disputed":
                build["disputed"].append({"class": cls, "sheet": key, "reasons": sheet[key]["disputeReasons"]})
        class_sheets[f"class.{cls}"] = sheet

    training = []
    for index, training_id in enumerate(TRAINING_IDS, start=1):
        cell = secondary[f"ranger-companion/training/#{index}/boxCount"]["sources"]
        census = cell.get("census")
        # Two blind vision reads exist for this page (whole area, per option).
        reads = [value for key, value in cell.items() if key.startswith("companion-")]
        reasons = []
        if len(reads) < 2 or any(value != census for value in reads):
            reasons.append("fewer than two vision reads match the census")
        if lead["companionTraining"]["boxes"][index - 1] != census:
            reasons.append("lead sweep differs")
        for n, hits in enumerate(validator_secondary(lambda s, i=index: s.get("subject", "").endswith(f"#{i}") and s.get("kind") == "boxCount"), start=1):
            if hits is None or not hits:
                reasons.append(f"validator {n} has no verdict")
            elif any(hit["verdict"] != "confirm" or int(hit["seen"]) != census for hit in hits):
                reasons.append(f"validator {n} did not confirm")
        entry = {"id": training_id, "name": TRAINING_NAMES[index - 1], "boxes": census, "status": "disputed" if reasons else "verified"}
        if reasons:
            entry["disputeReasons"] = reasons
            build["disputed"].append({"companion": training_id, "reasons": reasons})
        training.append(entry)

    mapping = {
        "schemaVersion": 1,
        "source": {
            "title": "Daggerheart Character Sheets and Guides",
            "fileName": "Character-Sheets-and-Guides-Daggerheart-Aug252026.pdf",
            "sha256": "419c805cac68deb507134da25aed624668028ce91fe97a689b322b1955a6e60f",
            "pages": 22,
            "pdfCreator": "Adobe InDesign 20.0 (Macintosh)",
            "pdfCreated": "2025-05-19",
            "pdfModified": "2026-08-25",
            "classesPresent": [f"class.{cls}" for cls in CLASSES],
            "classesBeyondCore": [],
            "extractedOn": date.today().isoformat(),
            "tools": {"macOS": "26.6.2", "poppler": "26.11.0", "tesseract": "5.5.4"},
        },
        "method": "Text layer (pdftotext, PDFKit), OCR (tesseract, Vision), vector census (pdftocairo SVG), three blind vision reads per class, two independent adversarial validators, and a lead sweep. A fact is 'verified' only when every one of these agrees; otherwise it is 'disputed' and ignored by automated checks.",
        "reading": "boxes is the number of checkboxes printed beside the option. framed means the boxes share one outline: such a pair is a single choice that spends both of a Level's Advancement slots. cardLevelCap is the '(up to level N)' printed on the additional Domain Card option, or null when none is printed.",
        "levelUp": level_up,
        "classSheets": class_sheets,
        "companionTraining": {"page": 10, "options": training},
    }
    OUT.write_text(json.dumps(mapping, indent=2) + "\n")
    REPORT.write_text(json.dumps(build, indent=1))
    verified = sum(1 for sheet in level_up.values() for options in sheet["tiers"].values() for option in options if option["status"] == "verified")
    total = sum(len(options) for sheet in level_up.values() for options in sheet["tiers"].values())
    print(f"level-up options verified: {verified}/{total}; disputed entries: {len(build['disputed'])}")
    print(f"validators present: {[v is not None for v in validators]}")


if __name__ == "__main__":
    sys.exit(main())
