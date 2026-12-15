// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CharacterCardsPanel, showCardView } from "@/components/test/character-sheet-fixtures";
import { CardErrorBoundary } from "@/components/character-cards/card-error-boundary";
import { getCard } from "@/lib/card-catalog";
import {
  mutateCardState,
  createCharacterCardInstance,
  type CharacterCardInstance,
} from "@/lib/card-runtime";
import {
  applyClassTraitPreset,
  selectFoundation,
  selectPrimaryClass,
} from "@/lib/player-character-builder";
import {
  createEmptyPlayerCharacterRecord,
  projectPlayerCharacterRecord,
} from "@/lib/player-character-record";
import type { Language } from "@/lib/i18n-core";

afterEach(cleanup);

const TRAIT_DERIVED_DOMAIN_CARDS = [
  "domain.arcana.unleash-chaos",
  "domain.arcana.flight",
  "domain.arcana.preservation-blast",
  "domain.bone.untouchable",
  "domain.bone.strategic-approach",
  "domain.codex.banish",
  "domain.grace.inspirational-words",
  "domain.grace.invisibility",
  "domain.midnight.uncanny-disguise",
  "domain.midnight.midnight-spirit",
  "domain.midnight.spellcharge",
  "domain.sage.thorn-skin",
  "domain.splendor.restoration",
  "domain.splendor.overwhelming-aura",
  "domain.valor.bare-bones",
];

function seraph(withTraits: boolean) {
  let record = selectPrimaryClass(
    createEmptyPlayerCharacterRecord({}),
    "class.seraph",
  );
  record = selectFoundation(record, "subclass.seraph.winged-sentinel.foundation");
  return withTraits ? applyClassTraitPreset(record, "class.seraph") : record;
}

function renderPanel(
  withTraits: boolean,
  domainIds: string[],
  language: Language = "en",
  edit: (cards: CharacterCardInstance[]) => void = () => {},
) {
  const record = seraph(withTraits);
  const cards: CharacterCardInstance[] = [
    ...record.cards,
    ...domainIds.map((definitionId) =>
      createCharacterCardInstance({
        id: definitionId,
        definitionId,
        location: { kind: "domain", zone: "loadout" },
      }),
    ),
  ];
  edit(cards);
  const character = projectPlayerCharacterRecord(record, "en").character;
  const onStateChange = vi.fn();
  render(
    <CharacterCardsPanel
      language={language}
      character={character}
      cards={cards}
      resolvedCards={cards.map((card) => getCard(card.definitionId, "en")!)}
      externalInstructions={[]}
      restPlanning={false}
      onExecute={vi.fn()}
      onRecall={vi.fn()}
      onStateChange={onStateChange}
      onRestMove={vi.fn()}


    />,
  );
  return { character, cards, onStateChange };
}

const card = (name: string) =>
  screen.getAllByRole("heading", { name })[0].closest("article")!;

describe("card controls with unresolved Traits", () => {
  it("renders every Trait-derived card for a character without Traits", () => {
    // The Loadout holds five cards, so the cards are rendered in groups.
    for (let start = 0; start < TRAIT_DERIVED_DOMAIN_CARDS.length; start += 5) {
      const group = TRAIT_DERIVED_DOMAIN_CARDS.slice(start, start + 5);
      expect(() => renderPanel(false, group)).not.toThrow();
      for (const id of group) {
        expect(card(getCard(id, "en")!.content.name)).toBeTruthy();
      }
      showCardView("features");
      expect(card("Seraph")).toBeTruthy();
      cleanup();
    }
  });

  it("keeps stored Prayer Dice correctable and explains the missing Traits", () => {
    const { character } = renderPanel(false, [], "es", (cards) => {
      cards[0].states["prayer-dice.prayer-dice"] = {
        kind: "storedResults",
        values: [3],
      };
    });
    const seraphCard = within(card("Seraph"));
    const notice = seraphCard.getAllByText(/Asigna tus Atributos/)[0];
    expect(notice.querySelector("a")?.getAttribute("href")).toBe(
      `/personaje/${character.id}/crear?section=traits`,
    );
    expect(seraphCard.getByRole("button", { name: /Quitar guardado/ })).toBeTruthy();
    expect(
      (seraphCard.getByRole("button", { name: "Añadir" }) as HTMLButtonElement)
        .disabled,
    ).toBe(true);
  });

  it("shows stored tokens without a maximum and allows removing one", () => {
    const { character, cards, onStateChange } = renderPanel(
      false,
      ["domain.sage.thorn-skin"],
      "en",
      (all) => {
        all.at(-1)!.states["main.current-tokens"] = { kind: "tokens", value: 2 };
      },
    );
    const thornSkin = within(card("Thorn Skin"));
    expect(thornSkin.getByText(/Current Tokens: 2$/)).toBeTruthy();
    expect(thornSkin.getAllByText(/Assign your Traits/).length).toBeGreaterThan(0);
    const increase = thornSkin.getByRole("button", { name: /^Increase Current Tokens/ });
    expect((increase as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(thornSkin.getByRole("button", { name: /^Decrease Current Tokens/ }));
    expect(onStateChange).toHaveBeenCalled();
    // The runtime accepts the correction the control offers.
    const next = mutateCardState({
      character,
      cards,
      instanceId: "domain.sage.thorn-skin",
      featureId: "main",
      stateId: "current-tokens",
      operation: "decrement",
    });
    expect(next.at(-1)!.states["main.current-tokens"]).toEqual({
      kind: "tokens",
      value: 1,
    });
    expect(() =>
      mutateCardState({
        character,
        cards,
        instanceId: "domain.sage.thorn-skin",
        featureId: "main",
        stateId: "current-tokens",
        operation: "increment",
      }),
    ).toThrow();
  });

  it("shows a Trait-derived roll as unavailable instead of a dice expression", () => {
    renderPanel(false, ["domain.codex.banish"], "pt");
    // The roll is prepared in the action's module.
    fireEvent.click(
      within(card("Banish")).getByRole("button", { name: /^Rolagem de característica/ }),
    );
    const banish = within(screen.getByRole("dialog"));
    expect(banish.getAllByText(/Atribua seus Traços/).length).toBeGreaterThan(0);
    expect(banish.queryByText(/\dd20/)).toBeNull();
  });

  it("resolves the same controls once Traits are assigned", () => {
    renderPanel(true, ["domain.sage.thorn-skin", "domain.codex.banish"]);
    expect(screen.queryByText(/Assign your Traits/)).toBeNull();
    fireEvent.click(within(card("Banish")).getByRole("button", { name: /^Feature Roll/ }));
    expect(within(screen.getByRole("dialog")).getByText(/\dd20/)).toBeTruthy();
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Close" }));
    expect(
      within(card("Thorn Skin")).getByText(/Current Tokens: 0 \/ \d/),
    ).toBeTruthy();
  });
});

describe("card render failure", () => {
  it("is contained to the failing card and clears when its data changes", () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    const Broken = ({ fail }: { fail: boolean }) => {
      if (fail) throw new Error("boom");
      return <p>Recovered</p>;
    };
    const tree = (fail: boolean, resetKey: unknown) => (
      <>
        <CardErrorBoundary language="es" cardName="Thorn Skin" resetKey={resetKey}>
          <Broken fail={fail} />
        </CardErrorBoundary>
        <CardErrorBoundary language="es" cardName="Banish" resetKey="stable">
          <p>Banish works</p>
        </CardErrorBoundary>
      </>
    );
    const view = render(tree(true, "first"));
    const alert = screen.getByRole("alert");
    expect(within(alert).getByText("Thorn Skin")).toBeTruthy();
    expect(within(alert).getByText(/No se pudo mostrar esta carta/)).toBeTruthy();
    expect(screen.getByText("Banish works")).toBeTruthy();

    view.rerender(tree(false, "second"));
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getByText("Recovered")).toBeTruthy();
    errors.mockRestore();
  });
});
