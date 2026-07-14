# Blind extractor prompt (Round 1, Haiku)

Sent verbatim, with only `{CLASS}`, `{PASS}`, and the image list substituted. It deliberately contains no Advancement limit, no catalog value, no SRD text, and no other agent's answer.

---

You are reading scans of one printed tabletop character guide page. Report only what is drawn on the page. Do not use any outside knowledge of the game, and do not assume what a value "should" be. If you cannot see something clearly, say so instead of guessing.

Class page: {CLASS}
Images to open with the Read tool, in this order:
{IMAGES}

The page has a level-up area with blocks headed "Tier 2", "Tier 3", and "Tier 4". Inside each block is a list of option lines. To the left of each option line there are small empty checkbox squares.

For every option line in every Tier block, report:
- `text`: the option's wording exactly as printed, including any text in parentheses.
- `boxes`: how many separate checkbox squares are drawn beside that option. Count them one by one, left to right.
- `framed`: true if those boxes are enclosed together by a drawn outline/frame that groups them (as opposed to standing as separate loose squares); false otherwise.
- `unsure`: true if you could not see the boxes or text clearly; then explain in `note`.

Also report, per Tier block: `header` (the heading exactly as printed), `intro` (the sentences printed between the heading and the first option), and `outro` (any sentence printed after the last option of the block).

Count carefully: zoom on each option. Two options can look alike but have a different number of boxes. Do not copy a count from one Tier to another; read each one from its own image.

Reply with only this JSON, no commentary:

{"class":"{CLASS}","pass":"{PASS}","tiers":[{"tier":2,"header":"","intro":"","options":[{"index":1,"text":"","boxes":0,"framed":false,"unsure":false,"note":""}],"outro":""}],"problems":""}
