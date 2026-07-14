// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { useEffect, useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { DomainsSection } from "@/components/player-character-builder/equipment-experience-domain-sections";
import { LevelUpSection } from "@/components/player-character-builder/level-up-section";
import { getCards } from "@/lib/card-catalog";
import type { Language } from "@/lib/i18n-core";
import type { PlayerDomain } from "@/lib/player-character";
import {
  selectDomainGrant,
  selectFoundation,
  selectInitialDomainCard,
  selectMulticlassClass,
  selectMulticlassDomain,
  selectMulticlassFoundation,
  selectPrimaryClass,
  selectProgressionDomainCard,
  selectSubclassAdvancement,
  setCharacterLevel,
  setInitialExperience,
  setTierExperience,
  startMulticlassAdvancement,
} from "@/lib/player-character-builder";
import {
  assessPlayerCharacter,
  createEmptyPlayerCharacterRecord,
  type PlayerCharacterRecord,
} from "@/lib/player-character-record";

afterEach(cleanup);

const SOK = "subclass.wizard.school-of-knowledge";
const domainCards = getCards("en", { family: "domain" });

function cardNamed(
  record: PlayerCharacterRecord,
  domain: PlayerDomain,
  level: number,
) {
  const owned = new Set(record.cards.map((card) => card.definitionId));
  const card = domainCards.find(
    (candidate) =>
      candidate.family === "domain" &&
      candidate.domain === domain &&
      candidate.level === level &&
      !owned.has(candidate.id),
  )!;
  return { id: card.id, name: card.content.name, label: `${card.content.name} — L${level}` };
}

function base(classId: string, foundationId: string, level = 1) {
  let record = createEmptyPlayerCharacterRecord({});
  record = selectPrimaryClass(record, classId);
  record = selectFoundation(record, foundationId);
  record = setInitialExperience(record, 0, "First");
  record = setInitialExperience(record, 1, "Second");
  return setCharacterLevel(record, level);
}

let latest: PlayerCharacterRecord;
let reported = "";

function Harness({
  initial,
  section,
  language = "en",
  level,
}: {
  initial: PlayerCharacterRecord;
  section: "domains" | "level-up";
  language?: Language;
  level?: number;
}) {
  const [record, setRecord] = useState(initial);
  useEffect(() => {
    latest = record;
  }, [record]);
  const props = {
    language,
    record,
    assessment: assessPlayerCharacter(record),
    commit: setRecord,
    report: (message: string) => {
      reported = message;
    },
    selectedLevel: level ?? record.level,
  };
  return section === "domains" ? (
    <DomainsSection {...props} />
  ) : (
    <LevelUpSection {...props} />
  );
}

const options = (select: HTMLElement) =>
  within(select)
    .getAllByRole("option")
    .map((option) => option.textContent);

describe("feature-granted Domain choices in the Builder", () => {
  it("offers Prepared at creation beside the two normal cards and saves it", () => {
    let record = base("class.wizard", `${SOK}.foundation`);
    record = selectInitialDomainCard(record, 0, cardNamed(record, "Codex", 1).id);
    const initial = [...record.creation.domainCardInstanceIds];
    const pick = cardNamed(record, "Splendor", 1);
    render(<Harness initial={record} section="domains" />);

    const grant = screen.getByRole("region", { name: /Prepared/ });
    expect(within(grant).getByText("Pending")).not.toBeNull();
    const select = within(grant).getByLabelText("Prepared: Domain Card");
    // Level 1 choices only, and never a card already owned.
    expect(options(select).some((text) => text?.includes("— L2"))).toBe(false);
    expect(options(select)).not.toContain(
      domainCards.find((card) => card.id === record.cards.find((item) => item.location.kind === "domain")!.definitionId)!.content.name + " — L1",
    );

    fireEvent.change(select, { target: { value: pick.id } });
    fireEvent.click(
      within(grant).getByRole("button", { name: "Select card for Prepared" }),
    );

    expect(latest.domainGrants).toHaveLength(1);
    expect(latest.creation.domainCardInstanceIds).toEqual(initial);
    expect(
      within(screen.getByRole("region", { name: /Prepared/ })).getByText("Chosen"),
    ).not.toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Deselect Prepared" }));
    expect(latest.domainGrants).toEqual([]);
    expect(latest.creation.domainCardInstanceIds).toEqual(initial);
  });

  it("shows no grant for a Subclass that declares none", () => {
    render(
      <Harness
        initial={base("class.wizard", "subclass.wizard.school-of-war.foundation")}
        section="domains"
      />,
    );
    expect(screen.queryByRole("region", { name: /Prepared/ })).toBeNull();
  });

  it("adds Accomplished to its Level without spending an Advancement or the normal card", () => {
    let record = base("class.wizard", `${SOK}.foundation`, 5);
    record = selectSubclassAdvancement(record, {
      level: 5, slot: 0, sourceTier: 3,
      definitionId: `${SOK}.specialization`,
    });
    const pick = cardNamed(record, "Codex", 4);
    render(<Harness initial={record} section="level-up" />);

    expect(
      screen.getByRole("heading", { name: "Cards granted by features · 0/1" }),
    ).not.toBeNull();
    const grant = screen.getByRole("region", { name: /Accomplished/ });
    fireEvent.change(within(grant).getByLabelText("Accomplished: Domain Card"), {
      target: { value: pick.id },
    });
    fireEvent.click(
      within(grant).getByRole("button", {
        name: "Select card for Accomplished",
      }),
    );

    expect(latest.domainGrants).toHaveLength(1);
    expect(latest.progression.levels[3].domainCardInstanceId).toBeNull();
    expect(latest.progression.levels[3].advancements[1]).toBeNull();
    expect(
      screen.getByRole("heading", { name: "Cards granted by features · 1/1" }),
    ).not.toBeNull();
  });

  it("sends a granted card to the Vault when the Loadout is full, without asking", () => {
    let record = base("class.wizard", `${SOK}.foundation`, 5);
    record = selectSubclassAdvancement(record, {
      level: 5, slot: 0, sourceTier: 3,
      definitionId: `${SOK}.specialization`,
    });
    record = selectInitialDomainCard(record, 0, cardNamed(record, "Codex", 1).id);
    record = selectInitialDomainCard(record, 1, cardNamed(record, "Splendor", 1).id);
    for (const level of [2, 3, 4]) {
      record = selectProgressionDomainCard(record, {
        level,
        definitionId: cardNamed(record, "Codex", level).id,
        destination: "loadout",
      });
    }
    const pick = cardNamed(record, "Splendor", 2);
    const outgoing = record.cards.find((card) => card.location.kind === "domain")!;
    reported = "";
    render(<Harness initial={record} section="level-up" />);
    const grant = screen.getByRole("region", { name: /Accomplished/ });

    fireEvent.change(within(grant).getByLabelText("Accomplished: Domain Card"), {
      target: { value: pick.id },
    });
    fireEvent.click(
      within(grant).getByRole("button", {
        name: "Select card for Accomplished",
      }),
    );

    expect(reported).toBe("");
    expect(latest.domainGrants).toHaveLength(1);
    expect(
      latest.cards.find((card) => card.definitionId === pick.id)?.location,
    ).toEqual({ kind: "domain", zone: "vault" });
    // Nothing was pushed out of the Loadout to make room.
    expect(latest.cards.find((card) => card.id === outgoing.id)?.location).toEqual(
      outgoing.location,
    );
    expect(within(grant).queryByLabelText(/Initial placement/)).toBeNull();
  });

  it("drops the grant from view when its source branch changes", () => {
    let record = base("class.wizard", `${SOK}.foundation`);
    record = selectDomainGrant(record, {
      sourceCardInstanceId: record.creation.foundationCardInstanceId!,
      featureId: "prepared",
      grantIndex: 0,
      definitionId: cardNamed(record, "Codex", 1).id,
    });
    const changed = selectFoundation(
      record,
      "subclass.wizard.school-of-war.foundation",
    );
    render(<Harness initial={changed} section="domains" />);
    expect(screen.queryByRole("region", { name: /Prepared/ })).toBeNull();
  });

  it("localizes the grant in Spanish and Brazilian Portuguese", () => {
    const record = base("class.wizard", `${SOK}.foundation`);
    const view = render(<Harness initial={record} section="domains" language="es" />);
    expect(screen.getByText("Cartas otorgadas por rasgos")).not.toBeNull();
    expect(screen.getByText("Pendiente")).not.toBeNull();
    view.unmount();
    render(<Harness initial={record} section="domains" language="pt" />);
    expect(screen.getByText("Cartas concedidas por características")).not.toBeNull();
  });
});

describe("selectors match command eligibility", () => {
  function bardWithSage() {
    let record = base("class.bard", "subclass.bard.troubadour.foundation", 5);
    const input = { level: 5, slot: 0 as const, sourceTier: 3 as const };
    record = startMulticlassAdvancement(record, input);
    record = selectMulticlassClass(record, { ...input, definitionId: "class.ranger" });
    record = selectMulticlassDomain(record, { ...input, domain: "Sage" });
    return selectMulticlassFoundation(record, {
      ...input,
      definitionId: "subclass.ranger.wayfinder.foundation",
    });
  }

  it("lists Multiclass cards up to half Level in the normal Level slot", () => {
    const record = bardWithSage();
    render(<Harness initial={record} section="level-up" />);
    const listed = options(screen.getByLabelText("Domain Card"));

    expect(listed).toContain(cardNamed(record, "Sage", 3).label);
    expect(listed).not.toContain(cardNamed(record, "Sage", 4).label);
    expect(listed).toContain(cardNamed(record, "Grace", 5).label);
  });

  it("does not list Multiclass cards at a Level before the Multiclass", () => {
    const record = bardWithSage();
    render(<Harness initial={record} section="level-up" level={4} />);
    const listed = options(screen.getByLabelText("Domain Card"));

    expect(listed).not.toContain(cardNamed(record, "Sage", 1).label);
    expect(listed).toContain(cardNamed(record, "Grace", 4).label);
  });

  it("lists only Experiences already acquired at the edited Level", () => {
    let record = base("class.bard", "subclass.bard.troubadour.foundation", 8);
    record = setTierExperience(record, 2, "Level two");
    record = setTierExperience(record, 5, "Level five");
    render(<Harness initial={record} section="level-up" level={2} />);

    fireEvent.click(
      screen.getByRole("button", { name: /Increase.*Experiences.*Tier 2/ }),
    );
    const listed = options(screen.getByLabelText("Experience 1"));
    expect(listed).toContain("Level two");
    expect(listed).toContain("First");
    expect(listed).not.toContain("Level five");
  });
});
