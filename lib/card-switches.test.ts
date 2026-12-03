import { describe, expect, it } from "vitest";
import { CARD_DEFINITIONS } from "@/lib/card-catalog";
import { resolveFeatureSwitches } from "@/lib/card-switches";

/** Every switch of the catalog: "card#feature.state" → what turning it on does. */
const catalog = () => {
  const linked: Record<string, string> = {};
  const plain: string[] = [];
  const replaced: string[] = [];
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
    }
  }
  return { linked, plain: plain.sort(), replaced: replaced.sort() };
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
        "domain.sage.conjure-swarm#main.beetles-active",
        "domain.sage.force-of-nature#main.transformed",
        "domain.sage.sage-touched#main.natural-environment",
        "subclass.rogue.nightwalker.specialization#adrenaline.vulnerable",
        "subclass.seraph.winged-sentinel.foundation#wings-of-light.flying",
        "subclass.sorcerer.primal-origin.mastery#arcane-charge.charged",
      ]
    `);
  });

  it("replaces with the switch every action that only moves it, and each linked action", () => {
    expect(catalog().replaced).toMatchInlineSnapshot(`
      [
        "ancestry.galapa#retract",
        "class.guardian#become-unstoppable",
        "class.ranger#set-rangers-focus",
        "class.rogue#become-cloaked",
        "class.rogue#expire-dodge",
        "class.rogue#reveal",
        "class.rogue#rogues-dodge",
        "class.warrior#no-mercy",
        "domain.arcana.cloaking-blast#become-cloaked",
        "domain.arcana.rune-ward#charge",
        "domain.arcana.sensory-projection#start-projection",
        "domain.blade.deadly-focus#focus-target",
        "domain.blade.frenzy#enter-frenzy",
        "domain.codex.book-of-yarrow#spend-hope-and-activate",
        "domain.midnight.phantom-retreat#activate-retreat",
        "domain.midnight.specter-of-the-dark#mark-stress-and-become-spectral",
        "domain.splendor.life-ward#activate-life-ward",
        "domain.splendor.overwhelming-aura#activate-aura",
        "domain.splendor.shield-aura#activate-shield-aura",
        "domain.splendor.smite#charge-smite",
        "domain.valor.full-surge#activate-full-surge",
        "domain.valor.hold-the-line#activate-hold-the-line",
        "subclass.guardian.vengeance.mastery#end-prioritized",
        "subclass.guardian.vengeance.mastery#prioritize",
        "subclass.rogue.nightwalker.foundation#shadow-step",
        "subclass.rogue.nightwalker.mastery#end-vanish",
        "subclass.rogue.nightwalker.mastery#vanish",
        "subclass.seraph.winged-sentinel.foundation#take-flight",
        "subclass.sorcerer.elemental-origin.mastery#become-transcendent",
        "subclass.sorcerer.primal-origin.mastery#charge-from-magic-damage",
        "subclass.sorcerer.primal-origin.mastery#empower-damage",
        "subclass.sorcerer.primal-origin.mastery#raise-reaction-difficulty",
        "transformation.werewolf#enter-wolf-form",
      ]
    `);
  });

  it("names no card: the rule reads declarations only", async () => {
    const { readFileSync } = await import("node:fs");
    const source = readFileSync("lib/card-switches.ts", "utf8");
    expect(source).not.toMatch(/["'`](ancestry|community|class|subclass|domain|transformation|beastform)\.[a-z]/);
  });
});
