// @vitest-environment jsdom
import { createTestPlayerCharacterDefinitions, createTestPlayerCharacterRecord } from "@/lib/test-support/player-character-builders";
import { describe, expect, it, vi } from "vitest";
import { CharacterCardsPanel, mountedMarkup } from "@/components/test/character-sheet-fixtures";
import {
  projectPlayerCharacterRecord,
} from "@/lib/player-character-record";

describe("CharacterCardsPanel facade", () => {
  it("renders the Loadout, the Vault, and the features with their coverage and actions", () => {
    const hydrated = projectPlayerCharacterRecord(
      createTestPlayerCharacterRecord(),
      "es",
      { equipment: createTestPlayerCharacterDefinitions().equipment },
    );
    const panel = (view: "domain" | "features") => (
      <CharacterCardsPanel
        view={view}
        language="es"
        character={hydrated.character}
        cards={hydrated.cards}
        resolvedCards={hydrated.resolvedCards}
        externalInstructions={[]}
        restPlanning={false}
        onExecute={vi.fn()}
        onRecall={vi.fn()}
        onStateChange={vi.fn()}
        onRestMove={vi.fn()}
      />
    );
    // The card area opens on the Loadout, with the Vault and its manager.
    const domain = mountedMarkup(panel("domain"));
    expect(domain).toContain("Dominio");
    expect(domain).toContain("Rasgos");
    expect(domain).toContain("Bóveda");
    expect(domain).toContain("Tocado por Arcana");
    expect(domain).toContain("Estructurada");
    expect(domain).toContain("Intercambiar Dados de Esperanza y de Miedo");
    expect(domain).not.toContain("Percepción arcana");
    // The other carousel holds the always-active features.
    const features = mountedMarkup(panel("features"));
    expect(features).toContain("Hechicero");
    expect(features).toContain("Percepción arcana");
    expect(features).toContain("Manual");
    expect(features).toContain("Canalizar poder puro");
  });
});
