"""Lead step of the class guide audit: turn verified page facts into canonical
values and compare them with the creation catalog and the SRD.

Run from the repo root, after validation, as:
    python3 scripts/class-sheet-audit/guides_compare.py

Reads the untracked working files; writes only untracked working files. The
mapping it emits holds canonical values, catalog identifiers and match results,
never the page text.
"""
import hashlib, json, re, sys
from norm import GUIDE, W, norm

G = f"{W}/guides"
TRAITS = ["agility", "strength", "finesse", "instinct", "presence", "knowledge"]
ABSENT = "(not printed)"


def load(path):
    with open(path, encoding="utf-8") as handle:
        return json.load(handle)


def squash(text):
    """Comparison key: typography, case, spacing and trailing stops ignored."""
    return re.sub(r"[^a-z0-9+?]", "", norm(text))


def fingerprint(texts):
    """Digest of the wording, so the catalog can be re-checked without the text."""
    return hashlib.sha256("\n".join(squash(text) for text in texts).encode("utf-8")).hexdigest()


def equipment_index():
    index = {}
    for group in ("physical-weapons", "magic-weapons", "secondary-weapons", "armor"):
        for item in load(f"resources/equipment/equipment-srd-en-{group}.json"):
            if item.get("tier") == 1:
                index.setdefault(squash(item["name"]), []).append(item)
    return index


def weapon_line(item):
    return f'{item["name"]} - {item["trait"]} {item["range"]} - {item["damage"]} {item["damageType"]} - {item["burden"]}'


def armor_line(item):
    return f'{item["name"]} - Thresholds {item["baseThresholds"]} - Score {item["baseScore"]}'


def feature_text(item):
    return " ".join(item.get("features") or []).replace("*", "")


def srd_questions(class_key):
    """Background and Connection questions from the class's SRD document."""
    text = open(
        f"content/daggerheart-srd/v1.0/core-materials/classes/{class_key}.md",
        encoding="utf-8",
    ).read()

    def section(title):
        # A section ends at the next heading of any level or a horizontal rule.
        match = re.search(rf"^## {title}\n(.*?)(?=^#|^---|\Z)", text, re.S | re.M)
        if not match:
            return None
        items = re.findall(r"^- (.*?)(?=^- |\Z)", match.group(1), re.S | re.M)
        return [" ".join(item.split()) for item in items]

    items_line = re.search(r"\*\*Class Items:\*\*\s*(.+?)(?=\n- |\n\n)", text, re.S)
    return {
        "background": section("Background Questions"),
        "connections": section("Connections"),
        "classItems": re.split(r"\s+or\s+", " ".join(items_line.group(1).split()))
        if items_line
        else None,
    }


def main():
    candidate = load(f"{G}/candidate.json")
    definitions = load("resources/character-creation/definitions.json")
    content = load("resources/character-creation/content/en.json")
    equipment = equipment_index()
    mapping, differences = {}, []

    def differ(class_id, page, fact, sheet, catalog, source="catalog"):
        differences.append(
            {"class": class_id, "page": page, "fact": fact, "against": source, "sheet": sheet, "expected": catalog}
        )

    for page, key in sorted(GUIDE.items()):
        class_id = f"class.{key}"
        sheet = candidate[key]
        catalog = definitions["classes"][class_id]
        srd = srd_questions(key)
        facts = {"page": page}

        # Suggested Traits
        facts["suggestedTraits"] = {"value": {trait: sheet["suggestedTraits"][trait] for trait in TRAITS}}
        if facts["suggestedTraits"]["value"] != catalog["traits"]:
            differ(class_id, page, "suggestedTraits", facts["suggestedTraits"]["value"], catalog["traits"])

        # Suggested equipment: identify by name, then compare the printed line
        for fact, catalog_key, line_of in (
            ("primaryWeapon", "primaryWeaponDefinitionId", weapon_line),
            ("secondaryWeapon", "secondaryWeaponDefinitionId", weapon_line),
            ("armor", "armorDefinitionId", armor_line),
        ):
            printed = sheet[fact]
            expected_id = catalog["equipment"][catalog_key]
            if printed == ABSENT:
                facts[fact] = {"value": None}
                if expected_id is not None:
                    differ(class_id, page, fact, None, expected_id)
                continue
            name = printed.split(" - ")[0]
            matches = equipment.get(squash(name), [])
            item = matches[0] if len(matches) == 1 else None
            facts[fact] = {
                "value": item["id"] if item else None,
                "statisticsMatchCatalog": bool(item) and squash(line_of(item)) == squash(printed),
            }
            if not item:
                differ(class_id, page, fact, name, "no single Tier 1 equipment with that name", "equipment catalog")
                continue
            if item["id"] != expected_id:
                differ(class_id, page, fact, item["id"], expected_id)
            if not facts[fact]["statisticsMatchCatalog"]:
                differ(class_id, page, f"{fact}.statistics", printed, line_of(item), "equipment catalog")
            feature = sheet[f"{fact}Feature"]
            expected_feature = feature_text(item)
            feature_matches = (
                squash(feature) == squash(expected_feature)
                if feature != ABSENT
                else expected_feature == ""
            )
            facts[fact]["featureMatchesCatalog"] = feature_matches
            if not feature_matches:
                differ(class_id, page, f"{fact}.feature", feature, expected_feature or "(none)", "equipment catalog")

        # Class items
        option_ids = catalog["classItemOptionIds"]
        labels = [content["classItems"][option_id] for option_id in option_ids]
        printed_items = sheet["classItems"]
        item_matches = [squash(a) == squash(b) for a, b in zip(printed_items, labels)]
        facts["classItems"] = {
            "value": option_ids if len(printed_items) == len(labels) and all(item_matches) else None,
            "count": len(printed_items),
        }
        if facts["classItems"]["value"] is None:
            differ(class_id, page, "classItems", printed_items, labels)
        if srd["classItems"] is not None and [squash(x) for x in srd["classItems"]] != [squash(x) for x in printed_items]:
            differ(class_id, page, "classItems", printed_items, srd["classItems"], "SRD")

        # Questions: recorded as counts and per-question match, not as text
        for fact, content_key, srd_key in (
            ("backgroundQuestions", "backgroundQuestions", "background"),
            ("connectionQuestions", "connectionQuestions", "connections"),
        ):
            printed_questions = sheet[fact]
            catalog_questions = content[content_key][class_id]
            same_catalog = [squash(a) == squash(b) for a, b in zip(printed_questions, catalog_questions)]
            facts[fact] = {
                "count": len(printed_questions),
                "sha256": fingerprint(printed_questions),
                "matchesCatalog": len(printed_questions) == len(catalog_questions) and all(same_catalog),
            }
            if not facts[fact]["matchesCatalog"]:
                for index, question in enumerate(printed_questions):
                    other = catalog_questions[index] if index < len(catalog_questions) else None
                    if other is None or squash(question) != squash(other):
                        differ(class_id, page, f"{fact}[{index + 1}]", question, other)
            srd_list = srd[srd_key]
            if srd_list is None:
                differ(class_id, page, fact, "(printed)", "section not found in the SRD document", "SRD")
            else:
                same_srd = len(srd_list) == len(printed_questions) and all(
                    squash(a) == squash(b) for a, b in zip(printed_questions, srd_list)
                )
                facts[fact]["matchesSrd"] = same_srd
                if not same_srd:
                    for index, question in enumerate(printed_questions):
                        other = srd_list[index] if index < len(srd_list) else None
                        if other is None or squash(question) != squash(other):
                            differ(class_id, page, f"{fact}[{index + 1}]", question, other, "SRD")

        # Spell carrier prompt presence against the catalog's spell-carrier classes
        facts["spellCarrierPrompt"] = {"value": sheet["spellCarrier"] != ABSENT}
        expected_carrier = class_id in definitions.get("spellCarrierClassIds", [])
        if facts["spellCarrierPrompt"]["value"] != expected_carrier:
            differ(class_id, page, "spellCarrierPrompt", facts["spellCarrierPrompt"]["value"], expected_carrier)

        mapping[class_id] = facts

    with open(f"{G}/mapping-guides.json", "w", encoding="utf-8") as handle:
        json.dump(mapping, handle, indent=2, ensure_ascii=False)
    with open(f"{G}/differences.json", "w", encoding="utf-8") as handle:
        json.dump(differences, handle, indent=2, ensure_ascii=False)
    print(f"classes: {len(mapping)}  differences: {len(differences)}")
    for item in differences:
        print(f'- {item["class"]} p{item["page"]} {item["fact"]} vs {item["against"]}: sheet={item["sheet"]!r} expected={item["expected"]!r}')
    return 0


if __name__ == "__main__":
    sys.exit(main())
