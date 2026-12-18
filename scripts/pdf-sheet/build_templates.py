#!/usr/bin/env python3
# /// script
# requires-python = ">=3.10"
# dependencies = ["reportlab", "pillow"]
# ///
"""
Daggerheart Custom Fillable Character Sheet Generator — Kiizama Edition
Draws the complete fillable template the app fills: public/pdf-sheet/complete.pdf.

Usage, from any folder (uv installs reportlab and pillow for the run):
    uv run scripts/pdf-sheet/build_templates.py

It reads the fonts beside it (scripts/pdf-sheet/fonts) and the logo the app
already serves. After a run, `pnpm vitest run lib/pdf-sheet` checks the
template against the room the app declares for it.
"""

import os

from PIL import Image
from reportlab.lib import colors
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import letter
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

# ==============================================================================
# CONFIGURATION
# ==============================================================================
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
LOGO_PATH = os.path.join(REPO, "public", "marca", "daggerheart-compatible-color.png")
OUTPUT_DIR = os.path.join(REPO, "public", "pdf-sheet")
EDITION_NAME = "Kiizama Edition"
FOOTER_LEFT = f"Daggerheart Custom Fillable Sheet • {EDITION_NAME}"
# The complete template the app fills: the repeatable sheets are drawn this
# many times, each copy with its own field names, and the app removes the
# copies a character does not need.
COMPLETE_FILENAME = "complete.pdf"
DOMAIN_VAULT_COPIES = 8
CLASS_FEATURES_COPIES = 6
# Feature cards are tall so the longest class feature fits in one.
CLASS_FEATURE_ROWS = 3
# The Ranger Companion sheet. The app's `lib/pdf-sheet/template.ts` declares
# the same numbers and a test reads this PDF against them.
COMPANION_EXPERIENCES = 5
COMPANION_STRESS_SLOTS = 6
COMPANION_DAMAGE_DICE = (6, 8, 10, 12)
# The marks of each training, in the order the app lists them: Intelligent,
# Light in the Dark, Creature Comfort, Armored, Vicious, Resilient, Bonded, Aware.
COMPANION_TRAINING_MARKS = (3, 1, 1, 1, 3, 3, 1, 3)


def copy_suffix(copy):
    """Field name suffix of a repeated sheet: none on the first copy."""
    return "" if copy <= 1 else f"_p{copy}"

# ==============================================================================
# FONT REGISTRATION (with automatic fallback for macOS / Windows / Linux)
# ==============================================================================
def _find_font(candidates):
    for path in candidates:
        if os.path.exists(path):
            return path
    return None

def register_fonts():
    search_dirs = [
        os.path.join(HERE, "fonts"),
        "/usr/share/fonts/truetype/noto",
        "/usr/share/fonts/truetype/lato",
        "/Library/Fonts",
        os.path.expanduser("~/Library/Fonts"),
        "C:/Windows/Fonts",
    ]

    def locate(filenames):
        paths = []
        for d in search_dirs:
            for fn in filenames:
                paths.append(os.path.join(d, fn))
        return _find_font(paths)

    font_map = {
        "DisplayBold":   (["NotoSerif-Bold.ttf", "Georgia Bold.ttf", "georgiab.ttf"], "Times-Bold"),
        "DisplayBlack":  (["NotoSerif-Black.ttf", "NotoSerif-Bold.ttf", "Georgia Bold.ttf"], "Times-Bold"),
        "BodyReg":       (["Lato-Regular.ttf", "Arial.ttf", "arial.ttf"], "Helvetica"),
        "BodyBold":      (["Lato-Bold.ttf", "Arial Bold.ttf", "arialbd.ttf"], "Helvetica-Bold"),
        "BodySemi":      (["Lato-Semibold.ttf", "Lato-Bold.ttf", "Arial Bold.ttf"], "Helvetica-Bold"),
        "BodyItalic":    (["Lato-Italic.ttf", "Arial Italic.ttf", "ariali.ttf"], "Helvetica-Oblique"),
    }

    resolved = {}
    for alias, (ttf_names, fallback) in font_map.items():
        found = locate(ttf_names)
        if found:
            pdfmetrics.registerFont(TTFont(alias, found))
            resolved[alias] = alias
        else:
            resolved[alias] = fallback
    return resolved

FONTS = register_fonts()

# ==============================================================================
# COLOR PALETTE
# ==============================================================================
C_BG        = HexColor("#FAF7F0")  # Warm parchment ivory
C_CARD      = HexColor("#FFFDF9")  # Crisp cream card surface
C_NAVY      = HexColor("#151C2E")  # Deep midnight navy
C_NAVY_MID  = HexColor("#232E47")  # Lighter midnight slate
C_GOLD      = HexColor("#C59B3E")  # Antique arcane gold
C_GOLD_DARK = HexColor("#9A7524")  # Deeper burnished gold
C_GOLD_SOFT = HexColor("#F3EBD6")  # Soft gold tint
C_CRIMSON   = HexColor("#8E2434")  # Deep ruby crimson (HP/Damage)
C_CRIMSON_LT= HexColor("#F8ECEE")  # Soft crimson tint
C_AMETHYST  = HexColor("#58387A")  # Mystic amethyst (Stress/Domain)
C_AMETH_LT  = HexColor("#F2EDF7")  # Soft amethyst tint
C_STEEL     = HexColor("#2C4A63")  # Steel slate (Weapons/Armor)
C_STEEL_LT  = HexColor("#EDF2F6")  # Soft steel tint
C_BORDER    = HexColor("#D5CBB5")  # Subtle warm border
C_INK       = HexColor("#1D2230")  # Primary text
C_MUTED     = HexColor("#5F6678")  # Secondary helper text
C_FIELD_BG  = HexColor("#F5F0E3")  # Tinted fillable field fill
C_FIELD_DK  = HexColor("#202A42")  # Dark fillable field fill (in headers)
C_WHITE     = colors.white

W, H = letter  # 612 x 792 pt
M_SIDE = 16
M_TOP = 16
M_BOTTOM = 28
CONTENT_BOTTOM = 38

LOGO_ASPECT = None
if os.path.exists(LOGO_PATH):
    with Image.open(LOGO_PATH) as _im:
        LOGO_ASPECT = _im.size[0] / _im.size[1]
else:
    print(f"[Aviso] No se encontró '{LOGO_PATH}'. Se generarán los PDFs sin el logo inferior.")

# ==============================================================================
# DRAWING HELPERS
# ==============================================================================
def draw_diamond(c, cx, cy, r, fill_color=C_GOLD, stroke_color=None, lw=0.6):
    p = c.beginPath()
    p.moveTo(cx, cy + r)
    p.lineTo(cx + r, cy)
    p.lineTo(cx, cy - r)
    p.lineTo(cx - r, cy)
    p.close()
    c.setFillColor(fill_color)
    if stroke_color:
        c.setStrokeColor(stroke_color)
        c.setLineWidth(lw)
        c.drawPath(p, fill=1, stroke=1)
    else:
        c.drawPath(p, fill=1, stroke=0)

def draw_shield(c, cx, cy, w, h, fill_color=C_CARD, stroke_color=C_GOLD, lw=1.4):
    hw, hh = w / 2.0, h / 2.0
    p = c.beginPath()
    p.moveTo(cx, cy + hh)
    p.lineTo(cx + hw, cy + hh * 0.72)
    p.lineTo(cx + hw * 0.92, cy - hh * 0.15)
    p.curveTo(cx + hw * 0.75, cy - hh * 0.68, cx + hw * 0.25, cy - hh * 0.88, cx, cy - hh)
    p.curveTo(cx - hw * 0.25, cy - hh * 0.88, cx - hw * 0.75, cy - hh * 0.68, cx - hw * 0.92, cy - hh * 0.15)
    p.lineTo(cx - hw, cy + hh * 0.72)
    p.close()
    c.setFillColor(fill_color)
    c.setStrokeColor(stroke_color)
    c.setLineWidth(lw)
    c.drawPath(p, fill=1, stroke=1)

def draw_label(c, text, x, y, size=6.2, color=C_MUTED, font="BodyBold", align="left"):
    c.saveState()
    c.setFont(FONTS[font], size)
    c.setFillColor(color)
    if align == "center":
        c.drawCentredString(x, y, text)
    elif align == "right":
        c.drawRightString(x, y, text)
    else:
        c.drawString(x, y, text)
    c.restoreState()

def draw_page_frame(c, right_tag):
    c.saveState()
    c.setFillColor(C_BG)
    c.rect(0, 0, W, H, fill=1, stroke=0)

    c.setStrokeColor(C_GOLD)
    c.setLineWidth(1.2)
    c.rect(M_SIDE, M_BOTTOM, W - 2*M_SIDE, H - M_TOP - M_BOTTOM, fill=0, stroke=1)

    c.setStrokeColor(C_NAVY)
    c.setLineWidth(0.5)
    c.rect(M_SIDE + 4, M_BOTTOM + 4, W - 2*(M_SIDE + 4), H - (M_TOP + 4) - (M_BOTTOM + 4), fill=0, stroke=1)

    for cx, cy in [
        (M_SIDE, M_BOTTOM),
        (W - M_SIDE, M_BOTTOM),
        (M_SIDE, H - M_TOP),
        (W - M_SIDE, H - M_TOP),
    ]:
        draw_diamond(c, cx, cy, 4.5, fill_color=C_GOLD, stroke_color=C_NAVY, lw=0.6)

    c.setFont(FONTS["BodySemi"], 6.8)
    c.setFillColor(C_MUTED)
    c.drawString(24, 11.5, FOOTER_LEFT)

    if LOGO_ASPECT is not None:
        logo_h = 18.0
        logo_w = logo_h * LOGO_ASPECT
        c.drawImage(LOGO_PATH, (W - logo_w) / 2.0, 5.0, width=logo_w, height=logo_h,
                    mask="auto", preserveAspectRatio=True)

    c.setFont(FONTS["DisplayBold"], 7.0)
    c.setFillColor(C_GOLD_DARK)
    c.drawRightString(W - 24, 11.5, right_tag)
    c.restoreState()

def draw_section_card(c, x, y, w, h, title, accent=C_NAVY, header_h=17, subtitle=None):
    c.saveState()
    c.setFillColor(C_CARD)
    c.setStrokeColor(C_BORDER)
    c.setLineWidth(0.8)
    c.roundRect(x, y, w, h, 4, fill=1, stroke=1)

    c.setFillColor(accent)
    c.roundRect(x, y + h - header_h, w, header_h, 4, fill=1, stroke=0)
    c.rect(x, y + h - header_h, w, 4, fill=1, stroke=0)

    c.setStrokeColor(C_GOLD)
    c.setLineWidth(0.9)
    c.line(x, y + h - header_h, x + w, y + h - header_h)

    draw_diamond(c, x + 9, y + h - header_h / 2.0, 2.5, fill_color=C_GOLD)

    c.setFont(FONTS["DisplayBold"], 8.2)
    c.setFillColor(C_WHITE)
    c.drawString(x + 16, y + h - header_h + 5.2, title.upper())

    if subtitle:
        c.setFont(FONTS["BodyItalic"], 6.3)
        c.setFillColor(C_GOLD_SOFT)
        c.drawRightString(x + w - 7, y + h - header_h + 5.5, subtitle)
    c.restoreState()

def draw_sub_banner(c, title, subtitle):
    bx, by, bw, bh = 26, H - 64, W - 52, 38
    c.saveState()
    c.setFillColor(C_NAVY)
    c.setStrokeColor(C_GOLD)
    c.setLineWidth(1.2)
    c.roundRect(bx, by, bw, bh, 5, fill=1, stroke=1)

    c.setStrokeColor(C_GOLD)
    c.setLineWidth(0.4)
    c.line(bx + 12, by + 5, bx + bw - 12, by + 5)

    draw_diamond(c, bx + 20, by + bh / 2.0 + 1, 7, fill_color=C_GOLD, stroke_color=C_WHITE, lw=0.6)
    draw_diamond(c, bx + 20, by + bh / 2.0 + 1, 3.2, fill_color=C_NAVY)

    c.setFont(FONTS["DisplayBlack"], 12.5)
    c.setFillColor(C_GOLD)
    c.drawString(bx + 36, by + 16, title.upper())

    c.setFont(FONTS["BodySemi"], 7.0)
    c.setFillColor(C_GOLD_SOFT)
    c.drawRightString(bx + bw - 14, by + 17, subtitle.upper())
    c.restoreState()

def add_tf(c, name, x, y, w, h, fontSize: float = 9, multiline=False,
           bg=C_FIELD_BG, border=C_BORDER, textColor=C_INK, bold=False, tooltip=""):
    c.acroForm.textfield(
        name=name,
        tooltip=tooltip or name,
        x=x, y=y, width=w, height=h,
        fontName="Helvetica-Bold" if bold else "Helvetica",
        fontSize=fontSize,
        textColor=textColor,
        fillColor=bg,
        borderColor=border,
        borderWidth=0.6,
        borderStyle="solid",
        fieldFlags="multiline" if multiline else "",
        # ReportLab caps a field at 100 characters unless told otherwise; a
        # card's text is longer.
        maxlen=None,
        forceBorder=True,
    )

def add_cb(c, name, x, y, size: float = 10, style="check", fill=C_FIELD_BG,
           border=C_NAVY, text_color=C_NAVY, tooltip=""):
    c.acroForm.checkbox(
        name=name,
        tooltip=tooltip or name,
        x=x, y=y, size=size,
        buttonStyle=style,
        fillColor=fill,
        borderColor=border,
        textColor=text_color,
        borderWidth=0.8,
        borderStyle="solid",
        checked=False,
        forceBorder=True,
    )

def draw_domain_card(c, x, y, w, h, idx_tag):
    c.saveState()
    c.setFillColor(C_CARD)
    c.setStrokeColor(C_GOLD_DARK)
    c.setLineWidth(0.9)
    c.roundRect(x, y, w, h, 5, fill=1, stroke=1)

    hh = 21
    c.setFillColor(C_NAVY)
    c.roundRect(x, y + h - hh, w, hh, 5, fill=1, stroke=0)
    c.rect(x, y + h - hh, w, 5, fill=1, stroke=0)
    c.setStrokeColor(C_GOLD)
    c.setLineWidth(0.9)
    c.line(x, y + h - hh, x + w, y + h - hh)
    draw_label(c, "DOMAIN CARD", x + 7, y + h - 13.5, size=6.2, color=C_GOLD, font="DisplayBold")
    c.restoreState()

    add_tf(c, f"domain_card_name_{idx_tag}", x + 64, y + h - 18, w - 94, 14.5,
           fontSize=8.5, bg=C_FIELD_DK, border=C_GOLD, textColor=C_WHITE, bold=True, tooltip="Domain Card Name")

    draw_label(c, "VAULT", x + w - 16, y + h - 6.5, size=4.5, color=C_GOLD_SOFT, align="center")
    add_cb(c, f"domain_card_archived_{idx_tag}", x + w - 21, y + h - 18.5, size=9.5,
           style="circle", fill=C_FIELD_DK, border=C_GOLD, text_color=C_GOLD, tooltip="In Vault / Archived")

    sy = y + h - hh - 22
    c.saveState()
    c.setFillColor(C_AMETH_LT)
    c.rect(x + 1, sy, w - 2, 21, fill=1, stroke=0)
    c.setStrokeColor(C_BORDER)
    c.setLineWidth(0.5)
    c.line(x + 1, sy, x + w - 1, sy)
    c.restoreState()

    pad = 6
    fw1 = (w - 2*pad - 12) * 0.42
    fw2 = (w - 2*pad - 12) * 0.40
    fw3 = (w - 2*pad - 12) * 0.18

    draw_label(c, "DOMAIN", x + pad, sy + 14.5, size=5.2, color=C_AMETHYST)
    add_tf(c, f"domain_card_domain_{idx_tag}", x + pad, sy + 2, fw1, 11.5, fontSize=7.5, tooltip="Domain")

    x2 = x + pad + fw1 + 6
    draw_label(c, "TYPE", x2, sy + 14.5, size=5.2, color=C_AMETHYST)
    add_tf(c, f"domain_card_type_{idx_tag}", x2, sy + 2, fw2, 11.5, fontSize=7.5, tooltip="Card Type")

    x3 = x2 + fw2 + 6
    draw_label(c, "RECALL", x3, sy + 14.5, size=5.2, color=C_AMETHYST)
    add_tf(c, f"domain_card_recall_{idx_tag}", x3, sy + 2, fw3, 11.5, fontSize=7.5, tooltip="Recall Cost")

    fh = sy - y - 7
    add_tf(c, f"domain_card_feature_{idx_tag}", x + 5, y + 5, w - 10, fh,
           fontSize=7.8, multiline=True, bg=C_CARD, border=C_BORDER, tooltip="Card Ability / Spell Text")

def draw_class_feature_card(c, x, y, w, h, idx_tag):
    c.saveState()
    c.setFillColor(C_CARD)
    c.setStrokeColor(C_GOLD_DARK)
    c.setLineWidth(0.9)
    c.roundRect(x, y, w, h, 5, fill=1, stroke=1)

    hh = 21
    c.setFillColor(C_NAVY)
    c.roundRect(x, y + h - hh, w, hh, 5, fill=1, stroke=0)
    c.rect(x, y + h - hh, w, 5, fill=1, stroke=0)
    c.setStrokeColor(C_GOLD)
    c.setLineWidth(0.9)
    c.line(x, y + h - hh, x + w, y + h - hh)
    draw_diamond(c, x + 8, y + h - hh / 2.0, 2.4, fill_color=C_GOLD)
    draw_label(c, "FEATURE", x + 14, y + h - 13.5, size=6.2, color=C_GOLD, font="DisplayBold")
    c.restoreState()

    add_tf(c, f"feature_name_{idx_tag}", x + 52, y + h - 18, w - 82, 14.5,
           fontSize=8.5, bg=C_FIELD_DK, border=C_GOLD, textColor=C_WHITE, bold=True, tooltip="Feature Name")

    draw_label(c, "USED", x + w - 16, y + h - 6.5, size=4.5, color=C_GOLD_SOFT, align="center")
    add_cb(c, f"feature_used_{idx_tag}", x + w - 21, y + h - 18.5, size=9.5,
           style="diamond", fill=C_FIELD_DK, border=C_GOLD, text_color=C_GOLD, tooltip="Used / Expended")

    sy = y + h - hh - 22
    c.saveState()
    c.setFillColor(C_GOLD_SOFT)
    c.rect(x + 1, sy, w - 2, 21, fill=1, stroke=0)
    c.setStrokeColor(C_BORDER)
    c.setLineWidth(0.5)
    c.line(x + 1, sy, x + w - 1, sy)
    c.restoreState()

    pad = 6
    fw1 = (w - 2*pad - 12) * 0.36
    fw2 = (w - 2*pad - 12) * 0.28
    fw3 = (w - 2*pad - 12) * 0.36

    draw_label(c, "TYPE (CLASS / HOPE / SUBCLASS)", x + pad, sy + 14.5, size=4.7, color=C_GOLD_DARK)
    add_tf(c, f"feature_type_{idx_tag}", x + pad, sy + 2, fw1, 11.5, fontSize=7.5, tooltip="Feature Type")

    x2 = x + pad + fw1 + 6
    draw_label(c, "COST (HOPE / STRESS)", x2, sy + 14.5, size=4.7, color=C_GOLD_DARK)
    add_tf(c, f"feature_cost_{idx_tag}", x2, sy + 2, fw2, 11.5, fontSize=7.5, tooltip="Resource Cost")

    x3 = x2 + fw2 + 6
    draw_label(c, "FREQUENCY / TOKENS", x3, sy + 14.5, size=4.7, color=C_GOLD_DARK)
    add_tf(c, f"feature_freq_{idx_tag}", x3, sy + 2, fw3, 11.5, fontSize=7.5, tooltip="Frequency or Tokens")

    draw_label(c, "DESCRIPTION", x + 7, sy - 7.5, size=4.6, color=C_MUTED)
    fh = sy - y - 14.5
    add_tf(c, f"feature_description_{idx_tag}", x + 5, y + 5, w - 10, fh,
           fontSize=7.8, multiline=True, bg=C_CARD, border=C_BORDER, tooltip="Feature Description")

def draw_wrapped_items(c, x, y_top, max_w, items, line_h=9.2, item_gap=5.2, font_size=7.3):
    y = y_top
    for prefix, body in items:
        full_words = body.split()
        pw = c.stringWidth(prefix + " ", FONTS["BodyBold"], font_size) if prefix else 0
        lines, cur, first_line = [], "", True
        for word in full_words:
            test = (cur + " " + word).strip()
            avail = max_w - pw if first_line else max_w
            if c.stringWidth(test, FONTS["BodyReg"], font_size) <= avail:
                cur = test
            else:
                lines.append((first_line, cur))
                first_line = False
                cur = word
        if cur or first_line:
            lines.append((first_line, cur))
        for is_first, line_txt in lines:
            if is_first and prefix:
                c.setFont(FONTS["BodyBold"], font_size)
                c.setFillColor(C_NAVY)
                c.drawString(x, y, prefix)
                c.setFont(FONTS["BodyReg"], font_size)
                c.setFillColor(C_INK)
                c.drawString(x + pw, y, line_txt)
            else:
                c.setFont(FONTS["BodyReg"], font_size)
                c.setFillColor(C_INK)
                c.drawString(x, y, line_txt)
            y -= line_h
        y -= item_gap
    return y

# ==============================================================================
# PAGE BUILDERS
# ==============================================================================
def build_page_01_main(c, tag="SHEET 01 • MAIN"):
    draw_page_frame(c, tag)

    hx, hy, hw, hh = 26, H - 96, W - 52, 70
    c.saveState()
    c.setFillColor(C_NAVY)
    c.setStrokeColor(C_GOLD)
    c.setLineWidth(1.4)
    c.roundRect(hx, hy, hw, hh, 6, fill=1, stroke=1)
    c.setStrokeColor(C_GOLD)
    c.setLineWidth(0.45)
    c.roundRect(hx + 3, hy + 3, hw - 6, hh - 6, 4, fill=0, stroke=1)

    ex, ey = hx + 28, hy + hh / 2.0
    draw_diamond(c, ex, ey, 16, fill_color=C_NAVY_MID, stroke_color=C_GOLD, lw=1.2)
    p = c.beginPath()
    p.moveTo(ex, ey + 11)
    p.lineTo(ex + 3.5, ey + 2)
    p.lineTo(ex + 9, ey)
    p.lineTo(ex + 3.5, ey - 2)
    p.lineTo(ex, ey - 11)
    p.lineTo(ex - 3.5, ey - 2)
    p.lineTo(ex - 9, ey)
    p.lineTo(ex - 3.5, ey + 2)
    p.close()
    c.setFillColor(C_GOLD)
    c.drawPath(p, fill=1, stroke=0)

    c.setFont(FONTS["DisplayBlack"], 14.5)
    c.setFillColor(C_GOLD)
    c.drawString(hx + 52, hy + 39, "DAGGERHEART")
    c.setFont(FONTS["BodyBold"], 7.2)
    c.setFillColor(C_GOLD_SOFT)
    c.drawString(hx + 53, hy + 27, "CHARACTER SHEET")
    c.setFont(FONTS["BodySemi"], 5.5)
    c.setFillColor(C_GOLD_SOFT)
    c.drawString(hx + 53, hy + 13, "DOMAINS:")
    c.restoreState()

    add_tf(c, "domain_1", hx + 88, hy + 9, 44, 12, fontSize=7, bg=C_FIELD_DK, border=C_GOLD, textColor=C_GOLD_SOFT)
    add_tf(c, "domain_2", hx + 136, hy + 9, 44, 12, fontSize=7, bg=C_FIELD_DK, border=C_GOLD, textColor=C_GOLD_SOFT)

    ix = hx + 190
    draw_label(c, "CHARACTER NAME", ix, hy + 56, size=5.6, color=C_GOLD)
    add_tf(c, "name", ix, hy + 38, 190, 16, fontSize=10, bg=C_FIELD_DK, border=C_GOLD, textColor=C_WHITE, bold=True)
    draw_label(c, "PRONOUNS", ix + 198, hy + 56, size=5.6, color=C_GOLD)
    add_tf(c, "pronouns", ix + 198, hy + 38, 92, 16, fontSize=9, bg=C_FIELD_DK, border=C_GOLD, textColor=C_WHITE)
    draw_label(c, "HERITAGE (COMMUNITY & ANCESTRY)", ix, hy + 26, size=5.6, color=C_GOLD)
    add_tf(c, "heritage", ix, hy + 8, 142, 16, fontSize=8.5, bg=C_FIELD_DK, border=C_GOLD, textColor=C_WHITE)
    draw_label(c, "CLASS & SUBCLASS", ix + 150, hy + 26, size=5.6, color=C_GOLD)
    add_tf(c, "class", ix + 150, hy + 8, 140, 16, fontSize=8.5, bg=C_FIELD_DK, border=C_GOLD, textColor=C_WHITE)

    lx, ly = hx + hw - 36, hy + hh / 2.0
    c.saveState()
    draw_diamond(c, lx, ly, 26, fill_color=C_NAVY_MID, stroke_color=C_GOLD, lw=1.4)
    draw_label(c, "LEVEL", lx, ly + 12, size=5.8, color=C_GOLD, font="DisplayBold", align="center")
    c.restoreState()
    add_tf(c, "level", lx - 14, ly - 10, 28, 20, fontSize=13, bg=C_FIELD_DK, border=C_GOLD, textColor=C_WHITE, bold=True)

    sy, sh = hy - 84, 76
    c.saveState()
    c.setFillColor(C_CARD)
    c.setStrokeColor(C_GOLD_DARK)
    c.setLineWidth(0.9)
    c.roundRect(26, sy, 182, sh, 5, fill=1, stroke=1)
    c.setFillColor(C_NAVY)
    c.roundRect(26, sy + sh - 14, 182, 14, 5, fill=1, stroke=0)
    c.rect(26, sy + sh - 14, 182, 4, fill=1, stroke=0)
    draw_label(c, "DEFENSE & ARMOR SLOTS", 26 + 91, sy + sh - 10, size=6.5, color=C_GOLD, font="DisplayBold", align="center")
    c.restoreState()

    draw_shield(c, 54, sy + 33, 44, 46, fill_color=C_STEEL_LT, stroke_color=C_STEEL, lw=1.2)
    draw_label(c, "EVASION", 54, sy + 4, size=5.8, color=C_STEEL, font="DisplayBold", align="center")
    add_tf(c, "evasion", 39, sy + 24, 30, 20, fontSize=13, bg=C_WHITE, border=C_STEEL, textColor=C_NAVY, bold=True)

    draw_shield(c, 108, sy + 33, 44, 46, fill_color=C_GOLD_SOFT, stroke_color=C_GOLD_DARK, lw=1.2)
    draw_label(c, "ARMOR", 108, sy + 4, size=5.8, color=C_GOLD_DARK, font="DisplayBold", align="center")
    add_tf(c, "armor", 93, sy + 24, 30, 20, fontSize=13, bg=C_WHITE, border=C_GOLD_DARK, textColor=C_NAVY, bold=True)

    draw_label(c, "SLOTS", 168, sy + 52, size=5.2, color=C_MUTED, align="center")
    for r in range(4):
        for col in range(3):
            add_cb(c, f"armor_slot_{r}_{col}", 146 + col * 16, sy + 40 - r * 11.5, size=9,
                   style="diamond", fill=C_FIELD_BG, border=C_STEEL, text_color=C_STEEL)

    traits = [
        ("AGILITY",   ["Sprint", "Leap", "Maneuver"]),
        ("STRENGTH",  ["Lift", "Smash", "Grapple"]),
        ("FINESSE",   ["Control", "Hide", "Tinker"]),
        ("INSTINCT",  ["Perceive", "Sense", "Navigate"]),
        ("PRESENCE",  ["Charm", "Perform", "Deceive"]),
        ("KNOWLEDGE", ["Recall", "Analyze", "Comprehend"]),
    ]
    tx0 = 216
    tw = (W - 26 - tx0 - 25) / 6.0
    for i, (tname, verbs) in enumerate(traits):
        tx = tx0 + i * (tw + 5)
        c.saveState()
        c.setFillColor(C_CARD)
        c.setStrokeColor(C_GOLD_DARK)
        c.setLineWidth(0.9)
        c.roundRect(tx, sy, tw, sh, 5, fill=1, stroke=1)
        c.setFillColor(C_NAVY)
        c.roundRect(tx, sy + sh - 15, tw, 15, 5, fill=1, stroke=0)
        c.rect(tx, sy + sh - 15, tw, 4, fill=1, stroke=0)
        c.setStrokeColor(C_GOLD)
        c.setLineWidth(0.7)
        c.line(tx, sy + sh - 15, tx + tw, sy + sh - 15)
        draw_label(c, tname, tx + tw/2.0 - 4, sy + sh - 10.5, size=5.6, color=C_WHITE, font="DisplayBold", align="center")
        c.restoreState()
        add_cb(c, f"{tname.lower()}_marked", tx + tw - 10.5, sy + sh - 12, size=8,
               style="check", fill=C_FIELD_DK, border=C_GOLD, text_color=C_GOLD)
        add_tf(c, tname.lower(), tx + 10, sy + 32, tw - 20, 23, fontSize=14,
               bg=C_FIELD_BG, border=C_GOLD_DARK, textColor=C_NAVY, bold=True)
        for vi, v in enumerate(verbs):
            draw_label(c, v, tx + tw/2.0, sy + 22 - vi * 8.2, size=5.8, color=C_MUTED, font="BodyItalic", align="center")

    col1_x, col1_w = 26, 272
    col2_x, col2_w = 306, W - 26 - 306
    body_top = sy - 8

    # LEFT: Damage & Health
    dh_h = 116
    dh_y = body_top - dh_h
    draw_section_card(c, col1_x, dh_y, col1_w, dh_h, "Damage & Health", accent=C_CRIMSON, subtitle="Add level to thresholds")

    ty = dh_y + 68
    c.saveState()
    c.setFillColor(C_CRIMSON_LT)
    c.setStrokeColor(C_CRIMSON)
    c.setLineWidth(0.6)
    c.roundRect(col1_x + 7, ty, col1_w - 14, 26, 4, fill=1, stroke=1)
    c.restoreState()
    draw_label(c, "MINOR", col1_x + 36, ty + 16, size=6.5, color=C_CRIMSON, font="DisplayBold", align="center")
    draw_label(c, "Mark 1 HP", col1_x + 36, ty + 6, size=5.5, color=C_MUTED, align="center")
    add_tf(c, "majorDamage", col1_x + 69, ty + 4, 28, 18, fontSize=10, bg=C_WHITE, border=C_CRIMSON, bold=True)
    draw_label(c, "MAJOR", col1_x + 132, ty + 16, size=6.5, color=C_CRIMSON, font="DisplayBold", align="center")
    draw_label(c, "Mark 2 HP", col1_x + 132, ty + 6, size=5.5, color=C_MUTED, align="center")
    add_tf(c, "severeDamage", col1_x + 165, ty + 4, 28, 18, fontSize=10, bg=C_WHITE, border=C_CRIMSON, bold=True)
    draw_label(c, "SEVERE", col1_x + 229, ty + 16, size=6.5, color=C_CRIMSON, font="DisplayBold", align="center")
    draw_label(c, "Mark 3 HP", col1_x + 229, ty + 6, size=5.5, color=C_MUTED, align="center")

    hp_y = dh_y + 39
    draw_label(c, "HP", col1_x + 10, hp_y + 4, size=8, color=C_CRIMSON, font="DisplayBold")
    for i in range(12):
        add_cb(c, f"hp_{i}", col1_x + 42 + i * 15, hp_y + 1, size=11.5, style="cross",
               fill=C_CRIMSON_LT, border=C_CRIMSON, text_color=C_CRIMSON)
    draw_label(c, "MAX", col1_x + 243, hp_y + 15.5, size=5, color=C_MUTED, align="center")
    add_tf(c, "hp_max", col1_x + 225, hp_y + 1, 37, 12.5, fontSize=8, bg=C_WHITE, border=C_CRIMSON, bold=True)

    st_y = dh_y + 11
    draw_label(c, "STRESS", col1_x + 10, st_y + 4, size=7.2, color=C_AMETHYST, font="DisplayBold")
    for i in range(12):
        add_cb(c, f"stress_{i}", col1_x + 42 + i * 15, st_y + 1, size=11.5, style="cross",
               fill=C_AMETH_LT, border=C_AMETHYST, text_color=C_AMETHYST)
    draw_label(c, "MAX", col1_x + 243, st_y + 15.5, size=5, color=C_MUTED, align="center")
    add_tf(c, "stress_max", col1_x + 225, st_y + 1, 37, 12.5, fontSize=8, bg=C_WHITE, border=C_AMETHYST, bold=True)

    # LEFT: Hope
    hp_card_h = 90
    hp_card_y = dh_y - 6 - hp_card_h
    draw_section_card(c, col1_x, hp_card_y, col1_w, hp_card_h, "Hope", accent=C_GOLD_DARK, subtitle="Spend to use Experience or Help")
    for i in range(6):
        hx_cb, hy_cb = col1_x + 24 + i * 40, hp_card_y + 53
        draw_diamond(c, hx_cb + 6, hy_cb + 6, 10, fill_color=C_GOLD_SOFT, stroke_color=C_GOLD, lw=0.8)
        add_cb(c, f"hope_{i}", hx_cb, hy_cb, size=12, style="star", fill=C_WHITE, border=C_GOLD_DARK, text_color=C_GOLD_DARK)
    draw_label(c, "HOPE FEATURE", col1_x + 8, hp_card_y + 41, size=5.6, color=C_GOLD_DARK)
    add_tf(c, "hope_feature", col1_x + 7, hp_card_y + 6, col1_w - 14, 33, fontSize=7.8, multiline=True)

    # LEFT: Experience
    exp_h = 115
    exp_y = hp_card_y - 6 - exp_h
    draw_section_card(c, col1_x, exp_y, col1_w, exp_h, "Experience", accent=C_NAVY, subtitle="Narrative Specializations")
    draw_label(c, "EXPERIENCE / TAG", col1_x + 10, exp_y + exp_h - 25, size=5.4, color=C_MUTED)
    draw_label(c, "BONUS", col1_x + col1_w - 20, exp_y + exp_h - 25, size=5.4, color=C_MUTED, align="center")
    for i in range(5):
        ry = exp_y + exp_h - 41 - i * 17
        add_tf(c, f"experience_name_{i}", col1_x + 8, ry, col1_w - 50, 14, fontSize=8.2)
        draw_label(c, "+", col1_x + col1_w - 39, ry + 4, size=8.5, color=C_GOLD_DARK, font="BodyBold")
        add_tf(c, f"experience_bonus_{i}", col1_x + col1_w - 33, ry, 25, 14, fontSize=8.5, bold=True)

    # LEFT: Gold
    gold_h = 46
    gold_y = exp_y - 6 - gold_h
    draw_section_card(c, col1_x, gold_y, col1_w, gold_h, "Gold & Wealth", accent=C_GOLD_DARK, subtitle="10 Handfuls = 1 Bag • 10 Bags = 1 Chest")
    gy = gold_y + 6
    draw_label(c, "HANDFULS", col1_x + 8, gy + 15, size=5.4, color=C_GOLD_DARK)
    for i in range(9):
        add_cb(c, f"gold_handful_{i}", col1_x + 8 + i * 11.5, gy + 2, size=9.5, style="circle",
               fill=C_GOLD_SOFT, border=C_GOLD_DARK, text_color=C_GOLD_DARK)
    draw_label(c, "BAGS", col1_x + 120, gy + 15, size=5.4, color=C_GOLD_DARK)
    for i in range(9):
        add_cb(c, f"gold_bag_{i}", col1_x + 120 + i * 11.5, gy + 2, size=9.5, style="check",
               fill=C_GOLD_SOFT, border=C_GOLD_DARK, text_color=C_GOLD_DARK)
    draw_label(c, "CHEST", col1_x + 245, gy + 15, size=5.4, color=C_GOLD_DARK, align="center")
    add_cb(c, "gold_chest", col1_x + 239, gy + 1, size=11.5, style="diamond",
           fill=C_GOLD_SOFT, border=C_GOLD_DARK, text_color=C_GOLD_DARK)

    # LEFT: Class Features
    cf_y = CONTENT_BOTTOM
    cf_h = gold_y - 6 - cf_y
    draw_section_card(c, col1_x, cf_y, col1_w, cf_h, "Class Features", accent=C_AMETHYST)
    box_h = (cf_h - 17 - 16) / 4.0
    for i in range(4):
        by = cf_y + cf_h - 21 - (i + 1) * box_h - i * 2.5
        add_tf(c, f"classfeature_{i}", col1_x + 7, by, col1_w - 14, box_h, fontSize=7.6, multiline=True)

    # RIGHT: Active Weapons
    aw_h = 192
    aw_y = body_top - aw_h
    draw_section_card(c, col2_x, aw_y, col2_w, aw_h, "Active Weapons", accent=C_STEEL)
    pbar_y = aw_y + aw_h - 34
    c.saveState()
    c.setFillColor(C_STEEL_LT)
    c.rect(col2_x + 1, pbar_y, col2_w - 2, 16.5, fill=1, stroke=0)
    c.setStrokeColor(C_BORDER)
    c.setLineWidth(0.5)
    c.line(col2_x + 1, pbar_y, col2_x + col2_w - 1, pbar_y)
    c.restoreState()
    draw_label(c, "PROFICIENCY", col2_x + 8, pbar_y + 5.5, size=6, color=C_STEEL)
    for i in range(6):
        add_cb(c, f"proficiency_{i}", col2_x + 62 + i * 13, pbar_y + 3, size=10, style="circle",
               fill=C_WHITE, border=C_STEEL, text_color=C_STEEL)
    draw_label(c, "HANDS", col2_x + 195, pbar_y + 5.5, size=6, color=C_STEEL)
    add_cb(c, "active_hand_1", col2_x + 228, pbar_y + 3, size=10, style="check", fill=C_WHITE, border=C_STEEL, text_color=C_STEEL)
    add_cb(c, "active_hand_2", col2_x + 244, pbar_y + 3, size=10, style="check", fill=C_WHITE, border=C_STEEL, text_color=C_STEEL)

    def _weapon_block(x, y, w, prefix, title_label):
        draw_label(c, title_label, x + 7, y + 64, size=6.2, color=C_STEEL, font="DisplayBold")
        draw_label(c, "NAME", x + 7, y + 55, size=5, color=C_MUTED)
        draw_label(c, "TRAIT & RANGE", x + 114, y + 55, size=5, color=C_MUTED)
        draw_label(c, "DAMAGE & TYPE", x + 200, y + 55, size=5, color=C_MUTED)
        add_tf(c, f"{prefix}_weapon_name", x + 7, y + 40, 103, 13.5, fontSize=8, bold=True)
        add_tf(c, f"{prefix}_weapon_trait", x + 113, y + 40, 83, 13.5, fontSize=7.8)
        add_tf(c, f"{prefix}_weapon_damage", x + 199, y + 40, w - 206, 13.5, fontSize=7.8)
        draw_label(c, "FEATURE", x + 7, y + 31, size=5, color=C_MUTED)
        add_tf(c, f"{prefix}_weapon_feature", x + 7, y + 3, w - 14, 26.5, fontSize=7.5, multiline=True)

    _weapon_block(col2_x, aw_y + 80, col2_w, "primary", "PRIMARY WEAPON")
    c.saveState()
    c.setStrokeColor(C_BORDER)
    c.setLineWidth(0.5)
    c.line(col2_x + 8, aw_y + 77, col2_x + col2_w - 8, aw_y + 77)
    c.restoreState()
    _weapon_block(col2_x, aw_y + 4, col2_w, "secondary", "SECONDARY WEAPON")

    # RIGHT: Active Armor
    arm_h = 86
    arm_y = aw_y - 6 - arm_h
    draw_section_card(c, col2_x, arm_y, col2_w, arm_h, "Active Armor", accent=C_NAVY)
    draw_label(c, "ARMOR NAME", col2_x + 7, arm_y + 60, size=5, color=C_MUTED)
    draw_label(c, "BASE THRESHOLDS", col2_x + 140, arm_y + 60, size=5, color=C_MUTED)
    draw_label(c, "BASE SCORE", col2_x + 216, arm_y + 60, size=5, color=C_MUTED)
    add_tf(c, "armor_name", col2_x + 7, arm_y + 44, 129, 14, fontSize=8.2, bold=True)
    add_tf(c, "armor_thresholds", col2_x + 140, arm_y + 44, 72, 14, fontSize=8.2)
    add_tf(c, "armor_score", col2_x + 216, arm_y + 44, col2_w - 223, 14, fontSize=8.2, bold=True)
    draw_label(c, "FEATURE", col2_x + 7, arm_y + 34, size=5, color=C_MUTED)
    add_tf(c, "armor_feature", col2_x + 7, arm_y + 5, col2_w - 14, 27, fontSize=7.5, multiline=True)

    # RIGHT: Inventory
    inv_h = 108
    inv_y = arm_y - 6 - inv_h
    draw_section_card(c, col2_x, inv_y, col2_w, inv_h, "Inventory & Consumables", accent=C_GOLD_DARK)
    add_tf(c, "inventory", col2_x + 7, inv_y + 6, col2_w - 14, inv_h - 28, fontSize=8, multiline=True)

    # RIGHT: Inventory Weapons
    iw_y = CONTENT_BOTTOM
    iw_h = inv_y - 6 - iw_y
    draw_section_card(c, col2_x, iw_y, col2_w, iw_h, "Inventory Weapons", accent=C_STEEL, subtitle="Carried • Inactive")

    def _inv_weapon(x, y, w, idx):
        draw_label(c, f"SLOT {idx+1}", x + 7, y + 54, size=6, color=C_STEEL, font="DisplayBold")
        draw_label(c, "HANDS", x + 82, y + 54, size=5.2, color=C_MUTED)
        add_cb(c, f"inventory_{idx+1}_hand_1", x + 108, y + 52, size=8.5, style="check", border=C_STEEL, text_color=C_STEEL)
        add_cb(c, f"inventory_{idx+1}_hand_2", x + 120, y + 52, size=8.5, style="check", border=C_STEEL, text_color=C_STEEL)
        add_cb(c, f"inventory_{idx+1}_primary", x + 150, y + 52, size=8.5, style="check", border=C_STEEL, text_color=C_STEEL)
        draw_label(c, "PRIMARY", x + 162, y + 54, size=5.2, color=C_MUTED)
        add_cb(c, f"inventory_{idx+1}_secondary", x + 206, y + 52, size=8.5, style="check", border=C_STEEL, text_color=C_STEEL)
        draw_label(c, "SECONDARY", x + 218, y + 54, size=5.2, color=C_MUTED)
        draw_label(c, "NAME", x + 7, y + 44, size=4.8, color=C_MUTED)
        draw_label(c, "TRAIT & RANGE", x + 114, y + 44, size=4.8, color=C_MUTED)
        draw_label(c, "DAMAGE & TYPE", x + 200, y + 44, size=4.8, color=C_MUTED)
        add_tf(c, f"inventory_weapon_name_{idx}", x + 7, y + 30, 103, 12.5, fontSize=7.8, bold=True)
        add_tf(c, f"inventory_weapon_trait_{idx}", x + 113, y + 30, 83, 12.5, fontSize=7.5)
        add_tf(c, f"inventory_weapon_damage_{idx}", x + 199, y + 30, w - 206, 12.5, fontSize=7.5)
        add_tf(c, f"inventory_weapon_feature_{idx}", x + 7, y + 3, w - 14, 24, fontSize=7.3, multiline=True)

    _inv_weapon(col2_x, iw_y + 70, col2_w, 0)
    c.saveState()
    c.setStrokeColor(C_BORDER)
    c.setLineWidth(0.5)
    c.line(col2_x + 8, iw_y + 68, col2_x + col2_w - 8, iw_y + 68)
    c.restoreState()
    _inv_weapon(col2_x, iw_y + 2, col2_w, 1)


def build_page_02_loadout(c, tag="SHEET 02 • LOADOUT"):
    draw_page_frame(c, tag)
    draw_sub_banner(c, "Heritage, Subclass & Loadout", "Ancestry • Community • Subclass • Active Domain Cards")

    p2_top = H - 72
    left_x, left_w = 26, 274
    right_x, right_w = 310, W - 26 - 310

    anc_h = 128
    anc_y = p2_top - anc_h
    draw_section_card(c, left_x, anc_y, left_w, anc_h, "Ancestry", accent=C_NAVY)
    draw_label(c, "ANCESTRY NAME", left_x + 8, anc_y + anc_h - 28, size=5.2, color=C_MUTED)
    add_tf(c, "ancestry_name", left_x + 70, anc_y + anc_h - 33, left_w - 78, 13.5, fontSize=8.5, bold=True)
    add_tf(c, "ancestry_feature_1", left_x + 7, anc_y + 51, left_w - 14, 40, fontSize=7.6, multiline=True)
    add_tf(c, "ancestry_feature_2", left_x + 7, anc_y + 6, left_w - 14, 40, fontSize=7.6, multiline=True)

    com_h = 110
    com_y = anc_y - 7 - com_h
    draw_section_card(c, left_x, com_y, left_w, com_h, "Community", accent=C_GOLD_DARK)
    draw_label(c, "COMMUNITY NAME", left_x + 8, com_y + com_h - 28, size=5.2, color=C_MUTED)
    add_tf(c, "community_name", left_x + 78, com_y + com_h - 33, left_w - 86, 13.5, fontSize=8.5, bold=True)
    add_tf(c, "community_feature", left_x + 7, com_y + 6, left_w - 14, 67, fontSize=7.6, multiline=True)

    sub_avail = com_y - 7 - CONTENT_BOTTOM
    sub_gap = 7
    sub_h = (sub_avail - 2 * sub_gap) / 3.0
    for i in range(3):
        sy_card = com_y - 7 - (i + 1) * sub_h - i * sub_gap
        draw_section_card(c, left_x, sy_card, left_w, sub_h, f"Subclass Card {i+1}", accent=C_AMETHYST)
        draw_label(c, "SUBCLASS", left_x + 8, sy_card + sub_h - 28, size=5.2, color=C_MUTED)
        add_tf(c, f"subclass_name_{i+1}", left_x + 52, sy_card + sub_h - 33, left_w - 60, 13.5, fontSize=8.2, bold=True)
        cb_y = sy_card + sub_h - 48
        add_cb(c, f"subclass_foundation_{i+1}", left_x + 8, cb_y, size=9, style="diamond", border=C_AMETHYST, text_color=C_AMETHYST)
        draw_label(c, "FOUNDATION", left_x + 20, cb_y + 2, size=5.5, color=C_AMETHYST)
        add_cb(c, f"subclass_specialization_{i+1}", left_x + 84, cb_y, size=9, style="diamond", border=C_AMETHYST, text_color=C_AMETHYST)
        draw_label(c, "SPECIALIZATION", left_x + 96, cb_y + 2, size=5.5, color=C_AMETHYST)
        add_cb(c, f"subclass_mastery_{i+1}", left_x + 174, cb_y, size=9, style="diamond", border=C_AMETHYST, text_color=C_AMETHYST)
        draw_label(c, "MASTERY", left_x + 186, cb_y + 2, size=5.5, color=C_AMETHYST)
        ct_y = cb_y - 21
        draw_label(c, "CLASS", left_x + 8, ct_y + 13.5, size=5, color=C_MUTED)
        add_tf(c, f"subclass_class_{i+1}", left_x + 8, ct_y, 124, 12.5, fontSize=7.8)
        draw_label(c, "SPELLCAST TRAIT", left_x + 138, ct_y + 13.5, size=5, color=C_MUTED)
        add_tf(c, f"subclass_trait_{i+1}", left_x + 138, ct_y, left_w - 146, 12.5, fontSize=7.8)
        add_tf(c, f"subclass_feature_{i+1}", left_x + 7, sy_card + 5, left_w - 14, ct_y - sy_card - 9, fontSize=7.5, multiline=True)

    dc_avail = p2_top - CONTENT_BOTTOM
    dc_gap = 7
    dc_h = (dc_avail - 4 * dc_gap) / 5.0
    for i in range(5):
        draw_domain_card(c, right_x, p2_top - (i + 1) * dc_h - i * dc_gap, right_w, dc_h, f"loadout_{i}")


def build_page_companion(c, tag="RANGER • COMPANION"):
    draw_page_frame(c, tag)
    draw_sub_banner(c, "Ranger Companion", "Beastbound • Experiences • Attack • Stress • Training")

    top = H - 72
    gap = 7
    left_x, left_w = 26, 274
    right_x, right_w = 310, W - 26 - 310

    # LEFT: who the companion is
    id_h = 96
    id_y = top - id_h
    draw_section_card(c, left_x, id_y, left_w, id_h, "Companion", accent=C_NAVY, subtitle="Your animal ally")
    name_w = left_w - 74
    draw_label(c, "COMPANION NAME", left_x + 8, id_y + id_h - 26, size=5.2, color=C_MUTED)
    add_tf(c, "companion_name", left_x + 8, id_y + id_h - 45, name_w, 16, fontSize=10, bold=True)
    draw_label(c, "KIND OF ANIMAL", left_x + 8, id_y + 26, size=5.2, color=C_MUTED)
    add_tf(c, "companion_type", left_x + 8, id_y + 8, name_w, 14, fontSize=8.5)
    ev_cx = left_x + left_w - 33
    draw_shield(c, ev_cx, id_y + 40, 46, 52, fill_color=C_STEEL_LT, stroke_color=C_STEEL)
    add_tf(c, "companion_evasion", ev_cx - 15, id_y + 34, 30, 20, fontSize=13, bg=C_WHITE, border=C_STEEL, textColor=C_NAVY, bold=True)
    draw_label(c, "EVASION", ev_cx, id_y + 6, size=5.6, color=C_STEEL, font="DisplayBold", align="center")

    # LEFT: experiences
    exp_h = 34 + COMPANION_EXPERIENCES * 17 + 26
    exp_y = id_y - gap - exp_h
    draw_section_card(c, left_x, exp_y, left_w, exp_h, "Companion Experience", accent=C_NAVY, subtitle="Spend a Hope to add one")
    draw_label(c, "EXPERIENCE", left_x + 10, exp_y + exp_h - 25, size=5.4, color=C_MUTED)
    draw_label(c, "BONUS", left_x + left_w - 20, exp_y + exp_h - 25, size=5.4, color=C_MUTED, align="center")
    for i in range(COMPANION_EXPERIENCES):
        ry = exp_y + exp_h - 41 - i * 17
        add_tf(c, f"companion_experience_name_{i}", left_x + 8, ry, left_w - 50, 13.5, fontSize=8)
        draw_label(c, "+", left_x + left_w - 37, ry + 3.5, size=8, color=C_GOLD_DARK, font="DisplayBold")
        add_tf(c, f"companion_experience_bonus_{i}", left_x + left_w - 32, ry, 24, 13.5, fontSize=8, bold=True)
    draw_wrapped_items(c, left_x + 8, exp_y + 19, left_w - 16, [
        ("", "Make a Spellcast Roll to command your companion. On a success with Hope, your next action that builds on it has advantage."),
    ], line_h=8.2, font_size=6.4)

    # LEFT: attack
    atk_h = 118
    atk_y = exp_y - gap - atk_h
    draw_section_card(c, left_x, atk_y, left_w, atk_h, "Attack & Damage", accent=C_STEEL, subtitle="Your Proficiency, their die")
    half = (left_w - 22) / 2.0
    draw_label(c, "STANDARD ATTACK", left_x + 8, atk_y + atk_h - 26, size=5.2, color=C_MUTED)
    add_tf(c, "companion_attack", left_x + 8, atk_y + atk_h - 43, left_w - 16, 14, fontSize=8.5, bold=True)
    draw_label(c, "RANGE", left_x + 8, atk_y + atk_h - 53, size=5.2, color=C_MUTED)
    add_tf(c, "companion_range", left_x + 8, atk_y + atk_h - 70, half, 14, fontSize=8)
    draw_label(c, "DAMAGE TYPE", left_x + 14 + half, atk_y + atk_h - 53, size=5.2, color=C_MUTED)
    add_tf(c, "companion_damage_type", left_x + 14 + half, atk_y + atk_h - 70, half, 14, fontSize=8)
    draw_label(c, "DAMAGE DIE", left_x + 8, atk_y + 30, size=5.6, color=C_STEEL, font="DisplayBold")
    for i, die in enumerate(COMPANION_DAMAGE_DICE):
        dx = left_x + 70 + i * 50
        add_cb(c, f"companion_die_{die}", dx, atk_y + 27, size=10, style="circle", border=C_STEEL, text_color=C_STEEL)
        draw_label(c, f"d{die}", dx + 14, atk_y + 30, size=7, color=C_INK, font="BodyBold")
    draw_wrapped_items(c, left_x + 8, atk_y + 16, left_w - 16, [
        ("", "When you command them to attack, they gain the benefits that normally apply only to you."),
    ], line_h=8.2, font_size=6.4)

    # LEFT: stress
    st_y = CONTENT_BOTTOM
    st_h = atk_y - gap - st_y
    draw_section_card(c, left_x, st_y, left_w, st_h, "Stress", accent=C_AMETHYST, subtitle="Marked when they take damage")
    box_y = st_y + st_h - 40
    draw_label(c, "STRESS", left_x + 10, box_y + 4, size=8, color=C_AMETHYST, font="DisplayBold")
    for i in range(COMPANION_STRESS_SLOTS):
        add_cb(c, f"companion_stress_{i}", left_x + 58 + i * 17, box_y + 1, size=11.5, style="cross",
               fill=C_AMETH_LT, border=C_AMETHYST, text_color=C_AMETHYST)
    draw_label(c, "MAX", left_x + 243, box_y + 15.5, size=5, color=C_MUTED, align="center")
    add_tf(c, "companion_stress_max", left_x + 225, box_y + 1, 37, 12.5, fontSize=8, bg=C_WHITE, border=C_AMETHYST, bold=True)
    rules_end = draw_wrapped_items(c, left_x + 8, box_y - 12, left_w - 16, [
        ("", "When your companion would take any amount of damage, they mark a Stress. When they mark their last Stress, they drop out of the scene and stay unavailable until the start of your next long rest, where they return with 1 Stress cleared."),
        ("", "When you choose a downtime move that clears Stress on yourself, your companion clears an equal number of Stress."),
    ], line_h=8.4, item_gap=4, font_size=6.6)
    # The notes take what the rules leave, wherever their text ends.
    notes_top = rules_end - 14
    draw_label(c, "NOTES", left_x + 8, notes_top + 4, size=5.2, color=C_MUTED)
    add_tf(c, "companion_notes", left_x + 7, st_y + 6, left_w - 14, notes_top - (st_y + 6), fontSize=7.5, multiline=True)

    # RIGHT: training
    tr_y = CONTENT_BOTTOM
    tr_h = top - tr_y
    draw_section_card(c, right_x, tr_y, right_w, tr_h, "Training", accent=C_GOLD_DARK, subtitle="One option at each level up")
    rows = len(COMPANION_TRAINING_MARKS)
    row_gap = 5
    row_h = (tr_h - 17 - 8 - (rows - 1) * row_gap - 6) / float(rows)
    text_x = right_x + 48
    for i, marks in enumerate(COMPANION_TRAINING_MARKS):
        ry = tr_y + tr_h - 17 - 8 - (i + 1) * row_h - i * row_gap
        for mark in range(marks):
            add_cb(c, f"companion_training_{i}_{mark}", right_x + 8 + mark * 12.5, ry + row_h - 12, size=10,
                   style="diamond", border=C_GOLD_DARK, text_color=C_GOLD_DARK)
        add_tf(c, f"companion_training_name_{i}", text_x, ry + row_h - 13.5, right_w - 56, 13.5, fontSize=8.2, bold=True)
        add_tf(c, f"companion_training_text_{i}", text_x, ry, right_w - 56, row_h - 16.5, fontSize=7.2, multiline=True)


def build_page_03_domain_vault(c, tag="SHEET 03 • DOMAIN VAULT", copy=1):
    draw_page_frame(c, tag)
    draw_sub_banner(c, "Domain Vault & Reserve Cards", "10 Additional Domain Cards • Toggle Vault Marker When Stored")

    p_top = H - 72
    p_gap = 7
    p_h = (p_top - CONTENT_BOTTOM - 4 * p_gap) / 5.0
    col_w = (W - 52 - 10) / 2.0

    for row in range(5):
        dy = p_top - (row + 1) * p_h - row * p_gap
        draw_domain_card(c, 26, dy, col_w, p_h, f"vault_{row}_L{copy_suffix(copy)}")
        draw_domain_card(c, 26 + col_w + 10, dy, col_w, p_h, f"vault_{row}_R{copy_suffix(copy)}")


def build_page_04_class_features(c, tag="SHEET 04 • CLASS FEATURES", copy=1):
    draw_page_frame(c, tag)
    cards = CLASS_FEATURE_ROWS * 2
    draw_sub_banner(c, "Class & Homebrew Features", f"{cards} Feature Cards • Class • Hope • Subclass • Custom Abilities")

    p_top = H - 72
    p_gap = 7
    p_h = (p_top - CONTENT_BOTTOM - (CLASS_FEATURE_ROWS - 1) * p_gap) / float(CLASS_FEATURE_ROWS)
    col_w = (W - 52 - 10) / 2.0

    for row in range(CLASS_FEATURE_ROWS):
        dy = p_top - (row + 1) * p_h - row * p_gap
        draw_class_feature_card(c, 26, dy, col_w, p_h, f"{row}_L{copy_suffix(copy)}")
        draw_class_feature_card(c, 26 + col_w + 10, dy, col_w, p_h, f"{row}_R{copy_suffix(copy)}")


def build_page_05_chronicle(c, tag="SHEET 05 • CHRONICLE"):
    draw_page_frame(c, tag)
    draw_sub_banner(c, "Character Details & Chronicle", "Appearance • Personality • Background • Party Connections")

    p_top = H - 72
    c_w = (W - 52 - 10) / 2.0
    x1, x2 = 26, 26 + c_w + 10

    top_h = 344
    top_y = p_top - top_h
    draw_section_card(c, x1, top_y, c_w, top_h, "Character Details", accent=C_NAVY)

    detail_fields = [
        ("details_pronouns", "PRONOUNS", 19, False),
        ("details_clothes",  "CLOTHES THAT ARE...", 39, True),
        ("details_eyes",     "EYES LIKE...", 39, True),
        ("details_body",     "BODY THAT'S...", 39, True),
        ("details_color",    "THE COLOR OF...", 39, True),
        ("details_attitude", "ATTITUDE LIKE...", 39, True),
    ]
    cur_y = top_y + top_h - 26
    for fname, flabel, fh, is_multi in detail_fields:
        draw_label(c, flabel, x1 + 9, cur_y, size=6, color=C_GOLD_DARK, font="DisplayBold")
        cur_y -= (fh + 3)
        add_tf(c, fname, x1 + 8, cur_y, c_w - 16, fh, fontSize=8.2, multiline=is_multi, tooltip=flabel)
        cur_y -= 13.0

    draw_section_card(c, x2, top_y, c_w, top_h, "Campaign Notes & Journal", accent=C_GOLD_DARK)
    add_tf(c, "notes", x2 + 8, top_y + 8, c_w - 16, top_h - 32, fontSize=8.5, multiline=True)

    bot_y = CONTENT_BOTTOM
    bot_h = top_y - 8 - bot_y
    draw_section_card(c, x1, bot_y, c_w, bot_h, "Background Questions", accent=C_AMETHYST)
    draw_section_card(c, x2, bot_y, c_w, bot_h, "Party Connections", accent=C_STEEL)

    qa_block = (bot_h - 24) / 3.0
    for i in range(3):
        by = bot_y + bot_h - 22 - (i + 1) * qa_block
        draw_label(c, f"QUESTION {i+1}", x1 + 9, by + qa_block - 9, size=5.4, color=C_AMETHYST)
        add_tf(c, f"background_q_{i+1}", x1 + 8, by + qa_block - 36, c_w - 16, 25, fontSize=7.8, multiline=True, bg=C_AMETH_LT, border=C_AMETHYST)
        draw_label(c, "ANSWER", x1 + 9, by + qa_block - 45, size=5.2, color=C_MUTED)
        add_tf(c, f"background_a_{i+1}", x1 + 8, by + 5, c_w - 16, qa_block - 52, fontSize=7.8, multiline=True)

        draw_label(c, f"CONNECTION {i+1}", x2 + 9, by + qa_block - 9, size=5.4, color=C_STEEL)
        add_tf(c, f"connection_q_{i+1}", x2 + 8, by + qa_block - 36, c_w - 16, 25, fontSize=7.8, multiline=True, bg=C_STEEL_LT, border=C_STEEL)
        draw_label(c, "DETAILS", x2 + 9, by + qa_block - 45, size=5.2, color=C_MUTED)
        add_tf(c, f"connection_a_{i+1}", x2 + 8, by + 5, c_w - 16, qa_block - 52, fontSize=7.8, multiline=True)


def build_page_06_play_guide(c, tag="SHEET 06 • PLAY GUIDE"):
    draw_page_frame(c, tag)
    draw_sub_banner(c, "Play Guide & Quick Reference", "Core Mechanics • Duality Dice • Conditions • Downtime")

    p_top = H - 72
    c_w = (W - 52 - 10) / 2.0
    x1, x2 = 26, 26 + c_w + 10

    ar_h = 252
    ar_y = p_top - ar_h
    draw_section_card(c, x1, ar_y, c_w, ar_h, "Action Rolls & Duality Dice", accent=C_NAVY)
    draw_wrapped_items(c, x1 + 9, ar_y + ar_h - 28, c_w - 18, [
        ("1. Roll:", "Roll your Hope & Fear Duality Dice, add them together, and add applicable Trait modifiers. Spend 1 Hope to add a relevant Experience."),
        ("Critical Success:", "Both Duality Dice land on the same number! You get what you want and a little extra. Gain 1 Hope and clear 1 Stress."),
        ("Success with Hope:", "You pull it off well and get what you want. Gain 1 Hope."),
        ("Success with Fear:", "You get what you want, but with a cost or consequence (attack, danger, or complication). The GM gains 1 Fear."),
        ("Failure with Hope:", "Things don't go to plan and there are consequences, but you gain 1 Hope."),
        ("Failure with Fear:", "Things go very badly with a major consequence or complication. The GM gains 1 Fear."),
    ])

    com_h = 188
    com_y = ar_y - 8 - com_h
    draw_section_card(c, x1, com_y, c_w, com_h, "Combat, Damage & Armor", accent=C_CRIMSON)
    draw_wrapped_items(c, x1 + 9, com_y + com_h - 28, c_w - 18, [
        ("Damage Rolls:", "After a successful attack, roll a number of your weapon's damage dice equal to your Proficiency and sum them."),
        ("Critical Damage:", "Start with the maximum possible value of your damage dice, then roll damage normally and add it to that value."),
        ("Reaction Rolls:", "Work like action rolls, except they do not generate Hope, Fear, or additional GM moves."),
        ("Using Armor:", "Your Armor Score is your available Armor Slots. When taking damage, mark 1 Armor Slot to reduce severity by one threshold (max 1 slot per incoming attack)."),
        ("Direct Damage:", "Armor Slots cannot be marked to reduce Direct Damage."),
    ])

    sr_y = CONTENT_BOTTOM
    sr_h = com_y - 8 - sr_y
    draw_section_card(c, x1, sr_y, c_w, sr_h, "Downtime: Short Rest", accent=C_GOLD_DARK, subtitle="GM gains 1d4 Fear")
    draw_wrapped_items(c, x1 + 9, sr_y + sr_h - 28, c_w - 18, [
        ("Tiers:", "Level 1 = Tier 1  •  Levels 2–4 = Tier 2  •  Levels 5–7 = Tier 3  •  Levels 8–10 = Tier 4."),
        ("Short Rest:", "Swap any domain cards between loadout and vault, then choose two moves (may repeat):"),
        ("• Tend to Wounds:", "Clear 1d4 + Tier Hit Points (self or ally)."),
        ("• Clear Stress:", "Clear 1d4 + Tier Stress."),
        ("• Repair Armor:", "Clear 1d4 + Tier Armor Slots (self or ally)."),
        ("• Prepare:", "Gain 1 Hope (or 2 Hope each if preparing with party members)."),
    ])

    qr_h = 410
    qr_y = p_top - qr_h
    draw_section_card(c, x2, qr_y, c_w, qr_h, "Quick Reference & Conditions", accent=C_AMETHYST)
    draw_wrapped_items(c, x2 + 9, qr_y + qr_h - 28, c_w - 18, [
        ("Advantage / Disadvantage:", "Add a d6 advantage die to your roll, or subtract a d6 disadvantage die from your roll."),
        ("Help an Ally:", "Spend 1 Hope and roll a d6 advantage die to add to an ally's roll (multiple advantage sources only use the highest die)."),
        ("Group Action:", "Nominate a leader. All others make reaction rolls with fitting traits. Leader gains +1 per success and -1 per failure."),
        ("Tag Team Roll:", "Once per session, spend 3 Hope to pair with another PC. Both roll separately, then pick one result for both. On Hope, both gain 1 Hope; on Fear, GM gains 1 Fear per PC. On a successful attack, combine both damage rolls."),
        ("Vulnerable:", "All rolls against a Vulnerable creature have advantage."),
        ("Restrained:", "Cannot move, but can still take actions from their current position."),
        ("Hidden:", "Out of sight and unknown location; rolls against you have disadvantage."),
        ("Death Move:", "If you ever mark your last Hit Point, you must make a death move. If you must mark Stress and cannot, mark 1 HP instead."),
    ])

    lr_y = CONTENT_BOTTOM
    lr_h = qr_y - 8 - lr_y
    draw_section_card(c, x2, lr_y, c_w, lr_h, "Downtime: Long Rest", accent=C_STEEL, subtitle="GM gains PCs + 1d4 Fear")
    draw_wrapped_items(c, x2 + 9, lr_y + lr_h - 28, c_w - 18, [
        ("Long Rest:", "Swap any domain cards between loadout and vault, then choose two moves (may repeat). GM may advance a long-term countdown."),
        ("• Tend to All Wounds:", "Clear all Hit Points (self or ally)."),
        ("• Clear All Stress:", "Clear all Stress."),
        ("• Repair All Armor:", "Clear all Armor Slots (self or ally)."),
        ("• Prepare:", "Gain 1 Hope (or 2 Hope each if preparing with one or more party members)."),
        ("• Work on a Project:", "Establish or continue a long-term project; GM may ask for a roll to tick down the progress countdown."),
    ])

# ==============================================================================
# MAIN RUNNER
# ==============================================================================
SHEETS = [
    ("SHEET 01 • MAIN",           build_page_01_main,           1),
    ("SHEET 02 • LOADOUT",        build_page_02_loadout,        1),
    ("RANGER • COMPANION",        build_page_companion,         1),
    ("SHEET 03 • DOMAIN VAULT",   build_page_03_domain_vault,   DOMAIN_VAULT_COPIES),
    ("SHEET 04 • CLASS FEATURES", build_page_04_class_features, CLASS_FEATURES_COPIES),
    ("SHEET 05 • CHRONICLE",      build_page_05_chronicle,      1),
    ("SHEET 06 • PLAY GUIDE",     build_page_06_play_guide,     1),
]

def main():
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    out_path = os.path.join(OUTPUT_DIR, COMPLETE_FILENAME)
    c = canvas.Canvas(out_path, pagesize=letter)
    c.setTitle(f"Daggerheart Complete Character Sheet - {EDITION_NAME}")
    c.setAuthor(EDITION_NAME)
    for tag, builder, copies in SHEETS:
        for copy in range(1, copies + 1):
            # Only a repeated sheet numbers its copies in its field names.
            if copies > 1:
                builder(c, tag=tag, copy=copy)
            else:
                builder(c, tag=tag)
            c.showPage()
    c.save()
    print(f"[OK] Generado: {out_path}")

if __name__ == "__main__":
    main()
