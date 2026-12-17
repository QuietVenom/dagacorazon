import { describe, expect, it } from "vitest";
import { CARD_DEFINITIONS } from "@/lib/card-catalog";
import { resolveFeatureSwitches } from "@/lib/card-switches";

/** Every switch of the catalog: "card#feature.state" → what turning it on does. */
const catalog = () => {
  const linked: Record<string, string> = {};
  const plain: string[] = [];
  const replaced: string[] = [];
  const merged: Record<string, string> = {};
  for (const definition of CARD_DEFINITIONS) {
    for (const feature of definition.features) {
      const resolved = resolveFeatureSwitches(feature);
      for (const item of resolved.switches) {
        const key = `${definition.id}#${feature.id}.${item.stateId}`;
        if (item.activationActionId) linked[key] = item.activationActionId;
        else plain.push(key);
      }
      for (const actionId of resolved.replacedActionIds) {
        replaced.push(`${definition.id}#${actionId}`);
      }
      for (const [kept, all] of resolved.mergedActionIds) {
        merged[`${definition.id}#${feature.id}`] = `${kept} <= ${all.join(", ")}`;
      }
    }
  }
  return { linked, plain: plain.sort(), replaced: replaced.sort(), merged };
};

describe("two-position states are one switch on a card", () => {
  it("runs the one action that turns a switch on, with its cost or its use", () => {
    expect(catalog().linked).toMatchInlineSnapshot(`
      {
        "ancestry.galapa#retract.retracted": "retract",
        "class.guardian#unstoppable.unstoppable": "become-unstoppable",
        "class.ranger#rangers-focus.focus": "set-rangers-focus",
        "class.rogue#hope-rogues-dodge.dodge-active": "rogues-dodge",
        "class.warrior#hope-no-mercy.no-mercy": "no-mercy",
        "domain.arcana.cloaking-blast#main.cloaked": "become-cloaked",
        "domain.arcana.sensory-projection#main.projecting": "start-projection",
        "domain.blade.deadly-focus#main.focused": "focus-target",
        "domain.blade.frenzy#main.frenzied": "enter-frenzy",
        "domain.codex.book-of-yarrow#magic-immunity.immune": "spend-hope-and-activate",
        "domain.midnight.phantom-retreat#main.charged": "activate-retreat",
        "domain.midnight.specter-of-the-dark#main.spectral": "mark-stress-and-become-spectral",
        "domain.sage.wild-surge#main.surging": "activate-wild-surge",
        "domain.splendor.life-ward#main.ward-active": "activate-life-ward",
        "domain.splendor.overwhelming-aura#main.aura-active": "activate-aura",
        "domain.splendor.shield-aura#main.shield-aura-active": "activate-shield-aura",
        "domain.splendor.smite#main.charged": "charge-smite",
        "domain.valor.full-surge#main.full-surge-active": "activate-full-surge",
        "domain.valor.hold-the-line#main.holding-the-line": "activate-hold-the-line",
        "subclass.guardian.vengeance.mastery#nemesis.prioritized": "prioritize",
        "subclass.rogue.nightwalker.foundation#shadow-stepper.cloaked": "shadow-step",
        "subclass.rogue.nightwalker.mastery#vanishing-act.cloaked": "vanish",
        "subclass.sorcerer.elemental-origin.mastery#transcendence.transcendence": "become-transcendent",
        "transformation.werewolf#wolf-form.wolf-form-active": "enter-wolf-form",
      }
    `);
  });

  it("leaves a switch a plain change when nothing or a free action turns it on", () => {
    expect(catalog().plain).toMatchInlineSnapshot(`
      [
        "ancestry.elf#celestial-trance.trance",
        "class.rogue#cloaked.cloaked",
        "domain.arcana.rune-ward#main.charged",
        "domain.codex.banish#main.banished",
        "domain.codex.safe-haven#main.resting",
        "domain.midnight.shadowhunter#main.in-shadow",
        "domain.sage.conjure-swarm#main.beetles-active",
        "domain.sage.force-of-nature#main.transformed",
        "domain.sage.sage-touched#main.natural-environment",
        "subclass.seraph.winged-sentinel.foundation#wings-of-light.flying",
        "subclass.sorcerer.primal-origin.mastery#arcane-charge.charged",
      ]
    `);
  });

  it("does not offer an action a state's own control performs, or one that changes nothing", () => {
    expect(catalog().replaced).toMatchInlineSnapshot(`
      [
        "ancestry.galapa#retract",
        "class.guardian#become-unstoppable",
        "class.ranger#end-focus-to-reroll",
        "class.ranger#set-rangers-focus",
        "class.rogue#become-cloaked",
        "class.rogue#expire-dodge",
        "class.rogue#reveal",
        "class.rogue#rogues-dodge",
        "class.warrior#no-mercy",
        "community.orderborne#use-dedicated",
        "domain.arcana.arcana-touched#swap-duality-dice",
        "domain.arcana.cloaking-blast#become-cloaked",
        "domain.arcana.earthquake#confirm-earthquake",
        "domain.arcana.flight#spend-flight-token",
        "domain.arcana.premonition#use-premonition",
        "domain.arcana.rift-walker#close-rift",
        "domain.arcana.rift-walker#mark-location",
        "domain.arcana.rift-walker#open-rift",
        "domain.arcana.rune-ward#charge",
        "domain.arcana.sensory-projection#start-projection",
        "domain.blade.battle-cry#battle-cry",
        "domain.blade.deadly-focus#focus-target",
        "domain.blade.frenzy#enter-frenzy",
        "domain.blade.not-good-enough#reroll-ones-twos",
        "domain.blade.scramble#scramble",
        "domain.bone.signature-move#signature-move",
        "domain.bone.strategic-approach#spend-strategy-token",
        "domain.codex.book-of-yarrow#spend-hope-and-activate",
        "domain.grace.grace-touched#mark-armor-instead-of-stress",
        "domain.midnight.phantom-retreat#activate-retreat",
        "domain.midnight.specter-of-the-dark#mark-stress-and-become-spectral",
        "domain.sage.towering-stalk#conjure-stalk",
        "domain.sage.wild-surge#activate-wild-surge",
        "domain.splendor.life-ward#activate-life-ward",
        "domain.splendor.mending-touch#use-enhanced-mending",
        "domain.splendor.overwhelming-aura#activate-aura",
        "domain.splendor.reassurance#use-reassurance",
        "domain.splendor.shield-aura#activate-shield-aura",
        "domain.splendor.smite#charge-smite",
        "domain.splendor.splendor-touched#substitute-damage",
        "domain.valor.bold-presence#avoid-condition",
        "domain.valor.critical-inspiration#use-critical-inspiration",
        "domain.valor.full-surge#activate-full-surge",
        "domain.valor.hold-the-line#activate-hold-the-line",
        "subclass.bard.troubadour.foundation#perform-epic-song",
        "subclass.bard.troubadour.foundation#perform-heartbreaking-song",
        "subclass.bard.troubadour.foundation#perform-relaxing-song",
        "subclass.bard.wordsmith.foundation#give-rousing-speech",
        "subclass.bard.wordsmith.foundation#inspire-spellcast",
        "subclass.bard.wordsmith.foundation#inspire-trait",
        "subclass.bard.wordsmith.specialization#encourage-ally",
        "subclass.druid.warden-of-the-elements.foundation#channel-air",
        "subclass.druid.warden-of-the-elements.foundation#channel-earth",
        "subclass.druid.warden-of-the-elements.foundation#channel-fire",
        "subclass.druid.warden-of-the-elements.foundation#channel-water",
        "subclass.druid.warden-of-the-elements.specialization#assume-aura",
        "subclass.guardian.vengeance.mastery#end-prioritized",
        "subclass.guardian.vengeance.mastery#prioritize",
        "subclass.guardian.vengeance.mastery#swap-against-prioritized",
        "subclass.rogue.nightwalker.foundation#shadow-step",
        "subclass.rogue.nightwalker.mastery#end-vanish",
        "subclass.rogue.nightwalker.mastery#vanish",
        "subclass.rogue.syndicate.specialization#call-contact",
        "subclass.seraph.winged-sentinel.foundation#take-flight",
        "subclass.sorcerer.elemental-origin.foundation#elemental-damage",
        "subclass.sorcerer.elemental-origin.mastery#become-transcendent",
        "subclass.sorcerer.primal-origin.foundation#manipulate-magic",
        "subclass.sorcerer.primal-origin.mastery#charge-from-magic-damage",
        "subclass.sorcerer.primal-origin.mastery#empower-damage",
        "subclass.sorcerer.primal-origin.mastery#raise-reaction-difficulty",
        "subclass.sorcerer.primal-origin.specialization#swap-ally-duality",
        "subclass.warrior.call-of-the-slayer.foundation#spend-slayer-die-attack",
        "subclass.warrior.call-of-the-slayer.foundation#spend-slayer-die-damage",
        "subclass.warrior.call-of-the-slayer.foundation#store-slayer-die",
        "subclass.warrior.call-of-the-slayer.specialization#reroll-slayer-ones",
        "transformation.werewolf#enter-wolf-form",
      ]
    `);
  });

  it("offers once the actions of a feature that have the same owned effect", () => {
    expect(catalog().merged).toMatchInlineSnapshot(`
      {
        "subclass.bard.wordsmith.foundation#heart-of-a-poet": "inspire-attack <= inspire-attack, inspire-spellcast, inspire-trait",
        "subclass.sorcerer.elemental-origin.foundation#elementalist": "elemental-action <= elemental-action, elemental-damage",
        "subclass.sorcerer.primal-origin.foundation#manipulate-magic": "double-magic-damage <= manipulate-magic, double-magic-damage",
      }
    `);
  });

  it("offers as one choice the actions that each spend their own use", () => {
    const choices = CARD_DEFINITIONS.flatMap((definition) =>
      definition.features.flatMap((feature) => {
        const ids = resolveFeatureSwitches(feature).useChoiceActionIds;
        return ids.length > 0 ? [`${definition.id}#${feature.id}: ${ids.join(", ")}`] : [];
      }),
    );
    expect(choices).toEqual([
      "subclass.bard.troubadour.foundation#gifted-performer: perform-relaxing-song, perform-epic-song, perform-heartbreaking-song",
    ]);
  });

  it("offers a dice-changing action again while a roll made in the app is linked", () => {
    const offered = (rollLinked: boolean) => {
      const ids: string[] = [];
      for (const definition of CARD_DEFINITIONS) {
        for (const feature of definition.features) {
          const { replacedActionIds } = resolveFeatureSwitches(feature, { rollLinked });
          for (const action of feature.actions) {
            if (!replacedActionIds.has(action.id)) ids.push(`${definition.id}#${action.id}`);
          }
        }
      }
      return new Set(ids);
    };
    const without = offered(false);
    const back = [...offered(true)].filter((id) => !without.has(id)).sort();
    expect(back).toMatchInlineSnapshot(`
      [
        "class.ranger#end-focus-to-reroll",
        "domain.arcana.arcana-touched#swap-duality-dice",
        "domain.blade.not-good-enough#reroll-ones-twos",
        "domain.grace.grace-touched#mark-armor-instead-of-stress",
        "subclass.guardian.vengeance.mastery#swap-against-prioritized",
        "subclass.sorcerer.primal-origin.foundation#manipulate-magic",
        "subclass.warrior.call-of-the-slayer.foundation#spend-slayer-die-attack",
        "subclass.warrior.call-of-the-slayer.foundation#spend-slayer-die-damage",
      ]
    `);
  });

  it("offers a state with several positions as check boxes, each with what it runs", () => {
    const choices: Record<string, string> = {};
    for (const definition of CARD_DEFINITIONS) {
      for (const feature of definition.features) {
        for (const choice of resolveFeatureSwitches(feature).optionChoices) {
          choices[`${definition.id}#${feature.id}.${choice.stateId}`] =
            `${choice.empty ?? "always one"}: ` +
            choice.options
              .map((option) =>
                option.activationActionId
                  ? `${option.value}=${option.activationActionId}`
                  : option.value,
              )
              .join(", ");
        }
      }
    }
    // Only a mode that actions choose: Evolution's trait, Elementalist's
    // element, and Transcendence's benefits have no such buttons and stay
    // drop-downs.
    expect(choices).toEqual({
      "domain.arcana.rift-walker#main.rift": "none: marked, rift-open",
      "subclass.druid.warden-of-the-elements.foundation#elemental-incarnation.channeling":
        "none: fire=channel-fire, earth=channel-earth, water=channel-water, air=channel-air",
    });
    const replaced = catalog().replaced;
    for (const id of [
      "subclass.druid.warden-of-the-elements.foundation#channel-fire",
      "subclass.druid.warden-of-the-elements.foundation#channel-air",
      "domain.arcana.rift-walker#mark-location",
      "domain.arcana.rift-walker#open-rift",
      "domain.arcana.rift-walker#close-rift",
    ]) {
      expect(replaced).toContain(id);
    }
    // The Spellcast Roll of Rift Walker is not a position of the state.
    expect(replaced).not.toContain("domain.arcana.rift-walker#spellcast-roll");
  });

  it("names no card: the rule reads declarations only", async () => {
    const { readFileSync } = await import("node:fs");
    const source = readFileSync("lib/card-switches.ts", "utf8");
    expect(source).not.toMatch(/["'`](ancestry|community|class|subclass|domain|transformation|beastform)\.[a-z]/);
  });
});
