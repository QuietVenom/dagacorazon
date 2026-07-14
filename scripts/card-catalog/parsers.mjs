import { CLASS_FILES } from "./constants.mjs";
import { readSrd } from "./reader.mjs";
import {
  clean,
  unwrapMarkdown,
  slugify,
  headingSections,
  bulletFeatures,
  boldParagraphFeatures,
  tierFeatures,
} from "./text.mjs";
import {
  beastformFeatureActions,
  beastformFeatureConfig,
} from "./curation/index.mjs";

const sourceRef = (document, heading) => ({
  document: `content/daggerheart-srd/v1.0/${document}`,
  heading,
});

function featureDefinition(featureId, options = {}) {
  return {
    id: featureId,
    mechanicalCoverage: "manual",
    states: [],
    mechanics: [],
    actions: [],
    ...options,
  };
}

export function splitGrimoireFeatures(rulesText) {
  const paragraphs = rulesText.split(/\n\s*\n/).map(clean).filter(Boolean);
  const features = paragraphs.map((paragraph) => {
    const match = /^([^:\n]{1,80}):\s*([\s\S]+)$/.exec(paragraph);
    return match ? { name: match[1].trim(), rulesText: clean(match[2]) } : null;
  });
  return features.every(Boolean) ? features : [{ name: "Feature", rulesText }];
}

export async function parseDomain(domainFile, readSource = readSrd) {
  const document = `appendix/domain-cards/${domainFile}.md`;
  const text = await readSource(document);
  const definitions = [];
  const contents = [];

  for (const section of headingSections(text, 2)) {
    const metadata = /^\*Level (\d+) ([A-Za-z]+) (Spell|Ability|Grimoire) \| Recall Cost: (\d+)\*\s*/.exec(section.body);
    if (!metadata) continue;
    const [, level, domain, rawType, recallCost] = metadata;
    const cardId = `domain.${domain.toLowerCase()}.${slugify(section.heading)}`;
    const rulesText = clean(section.body.slice(metadata[0].length));
    const rawFeatures = rawType === "Grimoire"
      ? splitGrimoireFeatures(rulesText)
      : [{ name: section.heading, rulesText }];
    const usedIds = new Set();
    const features = rawFeatures.map((feature, index) => {
      let id = rawType === "Grimoire" ? slugify(feature.name) : "main";
      if (!id || usedIds.has(id)) id = `feature-${index + 1}`;
      usedIds.add(id);
      return { id, ...feature };
    });

    definitions.push({
      id: cardId,
      family: "domain",
      activationMode: "loadout",
      sourceRef: sourceRef(document, section.heading),
      domain,
      cardType: rawType.toLowerCase(),
      level: Number(level),
      recallCost: Number(recallCost),
      loadoutPolicy: {
        countsTowardLimit: cardId !== "domain.grace.notorious",
        vaultable: cardId !== "domain.grace.notorious",
      },
      features: features.map((feature) => featureDefinition(feature.id)),
    });
    contents.push({
      id: cardId,
      name: section.heading,
      features: features.map(({ id, name, rulesText: textValue }) => ({
        id,
        name,
        rulesText: textValue,
      })),
    });
  }

  return { key: `domain-${domainFile}`, definitions, contents };
}

export async function parseAncestries(readSource = readSrd) {
  const document = "core-materials/ancestries.md";
  const text = await readSource(document);
  const definitions = [];
  const contents = [];
  for (const section of headingSections(text, 2)) {
    if (section.heading === "Ancestry Features" || section.heading === "Mixed Ancestry") continue;
    const rawFeatures = bulletFeatures(section.body);
    if (rawFeatures.length !== 2) continue;
    const cardId = `ancestry.${slugify(section.heading)}`;
    const features = rawFeatures.map((feature, index) => ({
      id: slugify(feature.name),
      name: feature.name,
      rulesText: feature.rulesText,
      position: index === 0 ? "top" : "bottom",
    }));
    definitions.push({
      id: cardId,
      family: "ancestry",
      activationMode: "always",
      sourceRef: sourceRef(document, section.heading),
      features: features.map((feature) => featureDefinition(feature.id, { position: feature.position })),
    });
    contents.push({
      id: cardId,
      name: section.heading,
      description: clean(section.body.slice(0, rawFeatures[0].index)),
      features: features.map(({ id, name, rulesText }) => ({ id, name, rulesText })),
    });
  }
  return { key: "ancestries", definitions, contents };
}

export async function parseCommunities(readSource = readSrd) {
  const document = "core-materials/communities.md";
  const text = await readSource(document);
  const definitions = [];
  const contents = [];
  for (const section of headingSections(text, 2)) {
    const rawFeatures = bulletFeatures(section.body);
    if (rawFeatures.length === 0) continue;
    const cardId = `community.${slugify(section.heading)}`;
    const features = rawFeatures.map((feature) => {
      const name = feature.name.replace(/^Community Feature\s+[—-]\s+/, "");
      return { id: slugify(name), name, rulesText: feature.rulesText };
    });
    definitions.push({
      id: cardId,
      family: "community",
      activationMode: "always",
      sourceRef: sourceRef(document, section.heading),
      features: features.map((feature) => featureDefinition(feature.id)),
    });
    contents.push({
      id: cardId,
      name: section.heading,
      description: clean(section.body.slice(0, rawFeatures[0].index)),
      features,
    });
  }
  return { key: "communities", definitions, contents };
}

export async function parseClasses(readSource = readSrd) {
  const classDefinitions = [];
  const classContents = [];
  const subclassDefinitions = [];
  const subclassContents = [];

  for (const classFile of CLASS_FILES) {
    const document = `core-materials/classes/${classFile}.md`;
    const text = await readSource(document);
    const className = /^# (.+)$/m.exec(text)?.[1]?.trim();
    if (!className) throw new Error(`Missing class heading in ${document}`);
    const classId = `class.${slugify(className)}`;
    const domains = [...text.matchAll(/\[\[[^\]|]+\|([A-Za-z]+)\]\]/g)].slice(0, 2).map((match) => match[1]);
    const startingEvasion = Number(/- \*\*Starting Evasion:\*\* (\d+)/.exec(text)?.[1]);
    const startingHitPoints = Number(/- \*\*Starting Hit Points:\*\* (\d+)/.exec(text)?.[1]);
    const classItems =
      /- \*\*Class Items:\*\*\s+([\s\S]*?)(?=\n-\s+\*\*|\n##\s|$)/
        .exec(text)?.[1]
        ?.replace(/\s*\n\s*/g, " ")
        .trim() ?? "";
    const h2 = headingSections(text, 2);
    const hopeSection = h2.find((section) => section.heading.endsWith("Hope Feature"));
    const classSection = h2.find((section) => /^Class Features?$/.test(section.heading));
    const hopeFeatures = hopeSection ? boldParagraphFeatures(hopeSection.body).map((feature) => ({ ...feature, id: `hope-${slugify(feature.name)}` })) : [];
    const classFeatures = classSection ? boldParagraphFeatures(classSection.body).map((feature) => ({ ...feature, id: slugify(feature.name) })) : [];
    const features = [...hopeFeatures, ...classFeatures].map((feature) => ({
      ...feature,
      rulesText: unwrapMarkdown(feature.rulesText),
    }));
    const metadataStart = text.indexOf("- **Domains:**");
    const h1End = text.indexOf("\n", text.indexOf(`# ${className}`));
    const guideStart = text.indexOf("\n## ", metadataStart);

    classDefinitions.push({
      id: classId,
      family: "class",
      activationMode: "always",
      sourceRef: sourceRef(document, className),
      domains,
      startingEvasion,
      startingHitPoints,
      features: features.map((feature) => featureDefinition(feature.id)),
    });
    classContents.push({
      id: classId,
      name: className,
      description: unwrapMarkdown(text.slice(h1End, metadataStart)),
      guide: unwrapMarkdown(text.slice(guideStart)),
      details: { classItems },
      features,
    });

    const subclassesSection = h2.find((section) => section.heading === "Subclasses");
    if (!subclassesSection) throw new Error(`Missing subclasses in ${document}`);
    for (const subclassSection of headingSections(subclassesSection.body, 3)) {
      const subclassName = subclassSection.heading;
      const subclassBaseId = `subclass.${slugify(className)}.${slugify(subclassName)}`;
      const spellcastRaw = /- \*\*Spellcast Trait:\*\* ([A-Za-z]+)/.exec(subclassSection.body)?.[1];
      const spellcastTrait = spellcastRaw?.toLowerCase();
      const firstTier = subclassSection.body.search(/^- \*\*(Foundation|Specialization|Mastery) Feature/m);
      const description = unwrapMarkdown(subclassSection.body.slice(0, firstTier < 0 ? 0 : firstTier).replace(/- \*\*Spellcast Trait:\*\* [A-Za-z]+\s*/, ""));

      for (const tier of ["foundation", "specialization", "mastery"]) {
        const rawFeatures = tierFeatures(subclassSection.body, tier);
        if (rawFeatures.length === 0) throw new Error(`Missing ${tier} features for ${subclassBaseId}`);
        const cardId = `${subclassBaseId}.${tier}`;
        const featuresForTier = rawFeatures.map((feature) => ({
          id: slugify(feature.name),
          name: feature.name,
          rulesText: unwrapMarkdown(feature.rulesText),
        }));
        subclassDefinitions.push({
          id: cardId,
          family: "subclass",
          activationMode: "always",
          sourceRef: sourceRef(document, subclassName),
          classId,
          subclassId: subclassBaseId,
          tier,
          ...(spellcastTrait ? { spellcastTrait } : {}),
          features: featuresForTier.map((feature) => featureDefinition(feature.id)),
        });
        subclassContents.push({
          id: cardId,
          name: `${subclassName} — ${tier[0].toUpperCase()}${tier.slice(1)}`,
          ...(description ? { description } : {}),
          features: featuresForTier,
        });
      }
    }
  }

  return [
    { key: "classes", definitions: classDefinitions, contents: classContents },
    { key: "subclasses", definitions: subclassDefinitions, contents: subclassContents },
  ];
}

export function beastformComposition(name) {
  if (name === "Legendary Beast") return { kind: "evolved", sourceTierMaximum: 1, damageBonus: 6, traitBonus: 1, evasionBonus: 2, damageDieSteps: 0 };
  if (name === "Mythic Beast") return { kind: "evolved", sourceTierMaximum: 2, damageBonus: 9, traitBonus: 2, evasionBonus: 3, damageDieSteps: 1 };
  if (name === "Legendary Hybrid") return { kind: "hybrid", sourceTierMaximum: 2, sourceCount: 2, advantageCount: 4, featureCount: 2, additionalStress: 1 };
  if (name === "Mythic Hybrid") return { kind: "hybrid", sourceTierMaximum: 3, sourceCount: 3, advantageCount: 5, featureCount: 3, additionalStress: 2 };
  return { kind: "standard" };
}

export function parseBeastformProfile(body) {
  const line = body.split("\n").find((value) => value.includes("Evasion") && value.includes(" phy"));
  if (!line) return {};
  const normal = /— ([A-Za-z]+) ([+−-]\d+) \| Evasion ([+−-]\d+) \| (Melee|Very Close|Close|Far|Very Far) ([A-Za-z]+) ([^\s]+) phy/.exec(line);
  const reversed = /— ([A-Za-z]+) ([+−-]\d+) \| Evasion ([+−-]\d+) \| ([A-Za-z]+) (Melee|Very Close|Close|Far|Very Far) ([^\s]+) phy/.exec(line);
  const match = normal ?? reversed;
  if (!match) throw new Error(`Invalid Beastform profile: ${line}`);
  const [, trait, traitBonus, evasionBonus] = match;
  const range = normal ? match[4] : match[5];
  const attackTrait = normal ? match[5] : match[4];
  const damage = match[6];
  return {
    trait: trait.toLowerCase(),
    traitBonus: Number(traitBonus.replace("−", "-")),
    evasionBonus: Number(evasionBonus.replace("−", "-")),
    attack: { range, trait: attackTrait.toLowerCase(), damage, damageType: "Physical" },
  };
}

export async function parseBeastforms(readSource = readSrd) {
  const document = "core-materials/classes/druid.md";
  const text = await readSource(document);
  const options = text.slice(text.indexOf("# Beastform Options"));
  const definitions = [];
  const contents = [];

  for (const tierSection of headingSections(options, 2)) {
    const tierMatch = /^Tier ([1-4])$/.exec(tierSection.heading);
    if (!tierMatch) continue;
    const tier = Number(tierMatch[1]);
    for (const form of headingSections(tierSection.body, 3)) {
      const id = `beastform.${slugify(form.heading)}`;
      const rawFeatures = bulletFeatures(form.body);
      const advantageFeature = rawFeatures.find((feature) => feature.name === "Gain advantage on");
      const advantages = (advantageFeature?.rulesText ?? "")
        .split(",")
        .map((value) => value.trim().replace(/[.]+$/, ""))
        .filter(Boolean)
        .map((label) => ({ id: slugify(label), label }));
      const formFeatures = rawFeatures.filter((feature) => feature.name !== "Gain advantage on");
      const featureDefinitions = formFeatures.map((feature) => {
        const configured = beastformFeatureConfig.get(feature.name);
        if (!configured) throw new Error(`Uncurated Beastform feature: ${form.heading}#${feature.name}`);
        return { id: slugify(feature.name), ...configured, actions: beastformFeatureActions.get(feature.name) ?? [] };
      });
      const examples = /^\*\(([^)]+)\)\*/.exec(form.body)?.[1]
        ?.split(",")
        .map((value) => value.trim().replace(/\betc\.$/i, "").trim())
        .filter(Boolean) ?? [];
      definitions.push({
        id,
        tier,
        sourceRef: sourceRef(document, form.heading),
        ...parseBeastformProfile(form.body),
        advantageIds: advantages.map((value) => value.id),
        features: featureDefinitions,
        composition: beastformComposition(form.heading),
      });
      contents.push({
        id,
        name: form.heading,
        examples,
        advantages,
        features: formFeatures.map((feature) => ({ id: slugify(feature.name), name: feature.name, rulesText: feature.rulesText })),
      });
    }
  }
  if (definitions.length !== 24) throw new Error(`Expected 24 Beastforms, generated ${definitions.length}.`);
  return { definitions, contents };
}
