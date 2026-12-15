# Translating Daggerheart Text in Context

These rules apply to every translation of Daggerheart game text in this repository (cards, features, guides, resources). Read them before translating or validating. The term map is [glossary.md](glossary.md); who decides what is in [decision-levels.md](decision-levels.md); how a batch is processed is in [translation-pipeline.md](translation-pipeline.md).

## 1. Frame

The text belongs to **Daggerheart, a fantasy tabletop roleplaying game**. The reader is a player at the table reading a card or a stat block during play. Read every word in that setting before any other: weapons and gear, magic, creatures, adventuring, and game mechanics.

## 2. Resolve the sense before translating

Translate the thing, not the word.

1. For any word with more than one meaning, decide what it refers to **here**: which card family it is on (Ancestry, Class, Domain, weapon…), what the feature does, and what the SRD passage around it says (`content/daggerheart-srd/v1.0/`, starting at `index.md`).
2. Prefer the game or fantasy sense over the everyday sense when both are possible.
3. Check the [false-friends register](#false-friends-register) below.
4. If the sense still cannot be settled, follow rule 9.

Example: on a weapon, "magazine" is the part that holds ammunition: `cargador` / `carregador`. It is never `revista`.

## 3. Game terms are fixed

A capitalised or recurring mechanical term uses the [glossary](glossary.md) equivalent exactly, every time. If the term is not in the glossary it is a D2 decision ([decision-levels.md](decision-levels.md)); do not improvise a synonym, and do not vary a term for style.

## 4. Mechanical fidelity

The translation says exactly what the source says about the rules:

- numbers, dice expressions (`2d10+3`), bonuses and penalties
- ranges, areas, durations, and frequency limits ("once per rest", "until your next rest")
- costs and resources (Hope, Stress, Hit Points, Armor Slots) and who pays them
- triggers ("when you…", "after you…") and targets ("a target", "all adversaries within…")
- modality: `can` / `may` stay optional, `must` stays mandatory

Nothing is added, softened, clarified, summarised, or omitted. If the source is ambiguous, the translation keeps the ambiguity; resolving it is a D3 decision.

Mechanics themselves are not in the text: they live once in `resources/cards/definitions/` and apply to every language. A language version contains text only and is linked to its definition by card ID and feature ID. Never add, remove, or reorder features, and never translate an ID or an enum value.

## 5. Register

| | Spanish (`es`) | Portuguese (`pt-br`) |
|---|---|---|
| Variety | Neutral Latin American | Brazilian |
| Address | Second person, `tú`. No `vosotros`, no `usted`. | Second person, `você`. No `tu`, no European forms. |
| Tone | Editorial fantasy: evocative but direct | Same |
| Sentences | Short, as on a printed card | Same |

Game terms keep the capitalisation the glossary gives them.

## 6. Names

Card, feature, Class, Subclass, Domain, Ancestry, Community, Transformation, and Beastform names are translated for meaning and tone in the setting, not word for word. A name should sound like something a player would say at the table. A name the validator agrees with is applied and recorded; a disputed name is a D3 question (`decision-levels.md`, "Names"). Every name is listed in the batch's decisions document. A name the glossary keeps in English stays in English.

## 7. Precedent

A term already translated in the repository (`resources/`, UI copy, glossary) is reused, in this order of authority: glossary, then UI copy, then resource files. The resource files are older and inconsistent in places (several renderings of "clear", "deal damage", "within range", and a few false friends), so a rendering found only there is evidence, not a rule. If an established translation looks wrong, do not change it locally: raise it as D3 under "Established translations".

## 8. Units and formatting

- Follow the glossary convention for measures (for example `15 metros de cuerda (50 pies)`).
- Keep Markdown structure, emphasis, paragraph breaks, list order, and any placeholder exactly as in the source.
- A line break followed by indentation in the middle of a sentence is a soft wrap left over from the SRD Markdown, not structure. Write the sentence on one line in the translation.
- Keep `Tier` and other terms the glossary keeps in English.
- Capitalisation of titles and names (feature titles, item, weapon and card names): sentence case in Spanish and Portuguese. Capitalise the first word, then only proper nouns and glossary game terms (`Golpe de Esperanza`, `Travesía peligrosa`, `Poción de salud menor`). Entry names stored in capitals stay in capitals.
- "On a success" / "On a failure" are impersonal: `Con un éxito` / `Con un fallo`, `Em caso de sucesso` / `Em caso de falha`. Do not assign a subject the English does not name.

## 9. Report doubt, never hide it

If the sense cannot be settled from the context pack, give the best rendering and flag the item with the alternatives and the reason. A silent guess is a defect; a flagged doubt is normal output.

## 10. Portuguese follows the validated Spanish

Spanish is translated and validated first, and it is the language the project owner reviews. Portuguese is translated **from the English source**, using the validated Spanish as the reference for sense, naming, and tone:

- where the Spanish settled an ambiguous sense or a name, Portuguese follows that decision;
- sentence structure and idiom come from natural Brazilian Portuguese, not from the Spanish wording;
- if Portuguese and Spanish would differ in meaning, that is a finding, whichever of the two is wrong.

## False-friends register

Words whose everyday sense differs from their sense in this game. Add a row whenever a trap is found (D2). "Wrong" renderings are listed so checks can flag them.

| English | Sense in the game | Spanish | Portuguese (Brazil) | Wrong |
| --- | --- | --- | --- | --- |
| `magazine` (weapon) | Part of a weapon that holds ammunition | `cargador` | `carregador` | `revista` |
| `staff` (weapon) | A wizard's or fighter's long rod | `bastón` | `cajado` | `personal`, `equipe` |
| `club` (weapon) | A blunt striking weapon | `garrote` | `porrete` | `club`, `clube` |
| `bolt` (magic) | A ray or projectile of magical energy | `rayo` | `raio` | `perno`, `parafuso` |
| `volley` (arrows, attacks) | Many projectiles loosed together | `andanada` | `saraivada` | `volea`, `voleio` |
| `kite` (tactic) | Attack while keeping one's distance | `atacar y retroceder` | `atacar mantendo distância` | `cometa`, `pipa` |
| `harry` (tactic) | Harass repeatedly | `hostigar` | `fustigar` | `harry` (left as a name) |
| `roll` (noun) | A roll of the dice | `tirada` | `teste` for action, trait, attack, reaction and Spellcast rolls; `rolagem` for damage rolls and other rolls that are not a check | `rollo` |
| `spotlight` (verb) | Give a character or adversary the turn in focus | `poner el foco en` | `colocar em foco` | `foco` used as a verb |
| `Tier` | Power band of gear and adversaries; not character Level | `Tier` | `Tier` | `nivel`, `nível` |
| `concussive` | Hitting with knockback force | `de impacto` | `concussivo` | `conmoción cerebral` |
| `vault` (chamber) | A sealed strongroom | `bóveda` | `cofre` | `abóbada` |
| `charge` (a person in one's care) | Someone being guarded | `protegido` | `pupilo` | `carga` |
| `court` (royal) | A ruler's court | `corte` | `corte` | `tribunal` |
| `rally` (troops) | Regroup allies; when the card rouses them instead (the Bard's Rally), the verb of the feature's name: `arengar` / `incentivar` | `reagrupar` | `reagrupar` | `reunión`, `reunião` |
| `sigil` | A sacred sign or seal | `símbolo sagrado` | `símbolo sagrado` | `sigilo` (stealth) |
| `sigil` (a brand a spell puts on a target) | A magical mark | `sello` | `selo` | `sigilo` (stealth) |
| `militants` | Armed groups for a cause | `milicianos` | `grupos armados` | pt `milicianos` (criminal militias in Brazil) |
| `Cumbersome` (weapon feature) | Awkward to wield; different from `Heavy` | `Engorroso` | `Desajeitado` | `Pesado` |
| `charge` (tactic: rush at a foe) | Run in to attack | `embestir` | `investir` | `cargar`, `carregar` |
| `deal` (damage) | Inflict damage | `infligir` | `causar` | `repartir`, `negociar` |
| `take` (damage) | Receive damage | `recibir` | `sofrer`, `receber` | `tirar`, `pegar` |
| `roll with Fear / Hope` (verb) | Roll the dice | `tirar con Miedo` | `rolar com Medo` | `rodar`, `rueda con Miedo` |
| `branch` (of a tree creature) | A limb of a tree | `rama` | `galho` | `sucursal`, `filial` |
| `hobbling` (strike, shot) | That slows or cripples the target | `lisiador` | `incapacitante` | `cojo`, left in English |
| `shock` (electric) | Deliver an electric shock | `electrocutar` | `eletrocutar` | `choque` as collision |
| `sling` (weapon) | A hand weapon that hurls stones | `honda` | `funda` | `tipoia` |
| `candid` (a person) | Frank, open | `franco` | `franco` | `cándido`, `cândido` (naive) |
| `composed` (a person) | Calm, self-controlled | `sereno` | `sereno` | `compuesto`, `composto` |
| `weathered` (a person) | Toughened by hardship | `curtido` | `calejado` | anything about the weather |
| `rhapsodic` (manner) | Effusive | `efusivo` | `efusivo` | `rapsódico` |
| `inquisitive` | Curious | `curioso` | `curioso` | `inquisitivo` (reads as an interrogator) |
| `ruffian` | Thug, troublemaker | `rufián` | `arruaceiro` | `rufião` (pimp, in Brazil) |
| `consort with` (nobles) | Keep company with, socialize | `codearse con` | `circular entre` | `consorte`; `conviver` (live alongside) |
| `lay down one's head` | Sleep for the night | `descansar` | `dormir` | `descansar a cabeça` (rest the mind) |
| `retract` (into a shell) | To pull back in, not to recant | `replegarse` | `recolher-se` | `retractarse`, `retratar-se` |
| `shell` (a turtle's) | The carapace | `caparazón` | `carapaça` | `concha`, `casco` (a hoof in Portuguese) |
| `tusks` | A boar's teeth; not the Vampire's Fangs as a name | `colmillos` in prose | `presas` in prose | a feature name with `Colmillos` / `Presas` |
| `long tongue` (as a name) | The organ | `lengua prensil` | `língua preênsil` | `lengua larga`, `língua comprida` (a gossip) |
| `bend` luck | To turn it | `torcer` | `virar` | `dobrar` (also to double) |
| `traits`, `attributes`, `features` of a body | Ordinary words in a description | `características`, `particularidades`, `facciones` | `particularidades`, `feições` | `rasgos`, `atributos`, `traços` |
| `agility`, `strength`, `resilient` in a description | Ordinary words | `soltura`, `fortaleza física`, `duro` | `destreza`, `vigor físico`, `robusto` | `Agilidad`, `Fuerza`, `Resistente` and their Portuguese forms |
| `high-ground advantage` | A tactical position, not the mechanic | `posición elevada` | `posição elevada` | `ventaja`, `vantagem` |
| `encounter` (a creature, verb) | Come across | `toparse con` | `topar com` | `enfrentarse a` (adds a fight) |
| `Major` (potion or damage tier) | Greater | `mayor` | `maior` | `principal` |
| `charm` (item) | A small magic trinket | `amuleto` | `amuleto` | `encanto` / `feitiço` as a spell |

Rows from `staff` down were found in the existing translated resources (`resources/adversaries/`, `resources/equipment/`, `resources/environment/`) on 2026-11-17. Those files still contain the wrong renderings; fixing them is outside the card program. Do not copy them as precedent.

## Words to resolve with care

Not fixed translations: each of these has a game sense that depends on the card, so settle it from context every time and use the glossary where it has an entry.

`charge` · `bolt` · `round` · `mark` · `clear` · `check` · `save` · `level` · `spotlight` · `scene` · `rest` · `vault` · `shell` · `scales` · `draw` · `cast` · `strike` · `fire` · `load` · `ward` · `bind` · `familiar` · `mount` · `cover` · `focus` · `channel` · `slot` · `token` · `edge` · `reach` · `close` · `light` · `bow` · `staff` · `mail` · `plate` · `arms`
