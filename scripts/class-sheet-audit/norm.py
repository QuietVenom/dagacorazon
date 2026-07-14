"""Shared text normalization + helpers for the class-sheet audit tools (import-only)."""
import re, unicodedata
GUIDE = {2:"bard",6:"druid",8:"guardian",11:"ranger",13:"rogue",15:"seraph",17:"sorcerer",19:"warrior",21:"wizard"}
SHEET = {1:"bard",3:"druid",7:"guardian",9:"ranger",12:"rogue",14:"seraph",16:"sorcerer",18:"warrior",20:"wizard"}
CROP_PAGES = dict(GUIDE); CROP_PAGES[10] = "ranger-companion"
W = "content/daggerheart-character-sheets/.work"
PDF = "content/daggerheart-character-sheets/Character-Sheets-and-Guides-Daggerheart-Aug252026.pdf"
def norm(s):
    s = unicodedata.normalize("NFKC", s)  # folds ligatures fi/fl
    s = s.replace("’", "'").replace("‘", "'").replace("“", '"').replace("”", '"')
    s = re.sub(r"[‐-―−]", "-", s)
    s = s.replace(" ", " ")
    return re.sub(r"\s+", " ", s).strip().lower()
