import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PlayerCharacterSheet } from "@/components/player-character-sheet";
import {
  PLAYER_CHARACTER_REFERENCE_RECORD,
  createEmptyPlayerCharacterRecord,
  projectPlayerCharacterRecord,
} from "@/lib/player-character-record";
import { createCharacterCardInstance } from "@/lib/card-runtime";
import {
  createTestPlayerCharacter,
  createTestPlayerCharacterDefinitions,
  createTestPlayerCharacterRecord,
} from "@/lib/test-support/player-character-builders";

describe("PlayerCharacterSheet identity and resources", () => {
  it("shows the Tier derived from the character level", () => {
    const character = {
      ...createTestPlayerCharacter(),
      baseStats: { ...createTestPlayerCharacter().baseStats, level: 7 },
    };
    const markup = renderToStaticMarkup(
      <PlayerCharacterSheet language="es" character={character} cards={[]} />,
    );
    expect(markup).toContain('data-tier="3"');
    expect(markup).toContain("Tier 3");
  });

  it("renders an incomplete Level 1 character without fabricating unavailable values", () => {
    const record = createEmptyPlayerCharacterRecord({
      name: "En proceso",
    });
    record.creation.traits.agility = 0;
    const projected = projectPlayerCharacterRecord(
      record,
      "es",
    );
    const markup = renderToStaticMarkup(
      <PlayerCharacterSheet
        language="es"
        character={projected.character}
        cards={[]}
        assessment={projected.assessment}
        projectedStats={projected.projectedStats}
      />,
    );

    expect(markup).toContain("Elecciones de personaje pendientes");
    expect(markup).toContain(
      "No disponible hasta completar esta elección",
    );
    expect(markup).toContain('data-stat-key="strength"');
    expect(markup).toContain('data-stat-key="agility"');
    expect(markup).toContain(">+0<");
    expect(markup).toContain(">—<");
  });

  it("keeps the advanced reference character visible with pending ledger entries", () => {
    const projected = projectPlayerCharacterRecord(
      PLAYER_CHARACTER_REFERENCE_RECORD,
      "en",
    );
    const markup = renderToStaticMarkup(
      <PlayerCharacterSheet
        language="en"
        character={projected.character}
        cards={projected.cards}
        assessment={projected.assessment}
        projectedStats={projected.projectedStats}
      />,
    );

    expect(markup).toContain("Dakute");
    expect(markup).toContain("Character choices pending");
    expect(markup).toContain('data-tier="3"');
  });

  it("renders a rules-invalid later choice without blocking the Sheet", () => {
    const record = createTestPlayerCharacterRecord(2);
    const tooHigh = createCharacterCardInstance({
      id: "too-high",
      definitionId: "domain.arcana.falling-sky",
      location: { kind: "domain", zone: "vault" },
    });
    record.cards.push(tooHigh);
    record.progression.levels[0].domainCardInstanceId = tooHigh.id;
    const projected = projectPlayerCharacterRecord(
      record,
      "en",
      createTestPlayerCharacterDefinitions(),
    );
    const markup = renderToStaticMarkup(
      <PlayerCharacterSheet
        language="en"
        character={projected.character}
        cards={[]}
        assessment={projected.assessment}
        projectedStats={projected.projectedStats}
      />,
    );

    expect(markup).toContain("Aster Vale");
    expect(markup).toContain("Choices need correction");
    expect(markup).toContain("invalid");
  });

  it("presents the secondary Class Feature without its Hope Feature", () => {
    const record = createTestPlayerCharacterRecord(5);
    record.cards.push(
      createCharacterCardInstance({
        id: "bard-secondary",
        definitionId: "class.bard",
        location: { kind: "always" },
      }),
      createCharacterCardInstance({
        id: "troubadour-secondary",
        definitionId: "subclass.bard.troubadour.foundation",
        location: { kind: "always" },
      }),
    );
    record.progression.levels[3].advancements = [
      {
        kind: "multiclass",
        sourceTier: 3,
        classCardInstanceId: "bard-secondary",
        domain: "Grace",
        foundationCardInstanceId: "troubadour-secondary",
      },
      null,
    ];
    const projected = projectPlayerCharacterRecord(
      record,
      "en",
      createTestPlayerCharacterDefinitions(),
    );
    const markup = renderToStaticMarkup(
      <PlayerCharacterSheet
        language="en"
        character={projected.character}
        cards={projected.cards}
        assessment={projected.assessment}
        projectedStats={projected.projectedStats}
      />,
    );

    expect(markup).toContain("Rally");
    expect(markup).toContain("Troubadour");
    expect(markup).not.toContain("Make a Scene");
  });
});
