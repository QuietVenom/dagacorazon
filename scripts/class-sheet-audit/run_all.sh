#!/bin/sh
# Re-runs the whole round-0 pipeline from the repo root. Outputs go to content/daggerheart-character-sheets/.work/ only.
set -e
R=content/daggerheart-character-sheets; P=$R/Character-Sheets-and-Guides-Daggerheart-Aug252026.pdf; W=$R/.work; S=scripts/class-sheet-audit
GP=2,6,8,10,11,13,15,17,19,21
mkdir -p $W/a1-pdftotext $W/a2-pdfkit $W/renders/pdftoppm-150 $W/renders/pdftoppm-300 $W/renders/pdfkit-300 $W/crops $W/b1-tesseract $W/b2-vision $W/svg
for f in a2_pdfkit render_pdfkit ocr_vision crop_tool; do swiftc -O $S/$f.swift -o /tmp/$f; done
python3 $S/a1_pdftotext.py >/dev/null; /tmp/a2_pdfkit $P $W/a2-pdfkit >/dev/null; python3 $S/a_compare.py >/dev/null
pdftoppm -r 150 -png $P $W/renders/pdftoppm-150/page; pdftoppm -r 300 -png $P $W/renders/pdftoppm-300/page
/tmp/render_pdfkit $P $W/renders/pdfkit-300 300 $GP >/dev/null
for p in 2 6 8 10 11 13 15 17 19 21; do n=$(printf %02d $p)
  pdftocairo -svg -f $p -l $p $P $W/svg/page-$n.svg
  tesseract $W/renders/pdftoppm-300/page-$n.png $W/b1-tesseract/page-$n -l eng --psm 11 --dpi 300 tsv 2>/dev/null
  /tmp/ocr_vision $W/renders/pdftoppm-300/page-$n.png $W/b2-vision/page-$n.json >/dev/null
done
python3 $S/c_census.py >/dev/null; python3 $S/make_crops.py >/dev/null; python3 $S/b_compare.py
