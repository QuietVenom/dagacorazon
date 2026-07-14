// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CardCarousel } from "@/components/character-cards/card-carousel";
import {
  CardActionButton,
  CardStepperState,
  SheetCard,
} from "@/components/character-cards/card-template";
import { watermarkForDomain } from "@/components/character-cards/card-watermark";
import {
  GoldFrame,
  PillGroup,
  VitalRow,
} from "@/components/ui/primitives";

afterEach(cleanup);

const renderVital = (marked: number, total = 6) => {
  const onDecrease = vi.fn();
  const onIncrease = vi.fn();
  render(
    <VitalRow
      label="Esperanza"
      marked={marked}
      total={total}
      decreaseLabel="Gastar Esperanza"
      increaseLabel="Ganar Esperanza"
      onDecrease={onDecrease}
      onIncrease={onIncrease}
    />,
  );
  return { onDecrease, onIncrease };
};

describe("VitalRow", () => {
  it("shows the count as text and one pip per slot", () => {
    renderVital(2);
    const row = screen.getByRole("group", { name: "Esperanza" });
    expect(row.textContent).toContain("2/6");
    expect(row.querySelectorAll('[data-pip="marked"]')).toHaveLength(2);
    expect(row.querySelectorAll('[data-pip="empty"]')).toHaveLength(4);
  });

  it("names both steppers and reports each press", () => {
    const { onDecrease, onIncrease } = renderVital(2);
    fireEvent.click(screen.getByRole("button", { name: "Gastar Esperanza" }));
    fireEvent.click(screen.getByRole("button", { name: "Ganar Esperanza" }));
    expect(onDecrease).toHaveBeenCalledTimes(1);
    expect(onIncrease).toHaveBeenCalledTimes(1);
  });

  it("disables the − stepper at 0 and the + stepper at the maximum", () => {
    renderVital(0);
    expect(screen.getByRole("button", { name: "Gastar Esperanza" })).toHaveProperty("disabled", true);
    expect(screen.getByRole("button", { name: "Ganar Esperanza" })).toHaveProperty("disabled", false);
    cleanup();
    renderVital(6);
    expect(screen.getByRole("button", { name: "Gastar Esperanza" })).toHaveProperty("disabled", false);
    expect(screen.getByRole("button", { name: "Ganar Esperanza" })).toHaveProperty("disabled", true);
  });
});

describe("PillGroup", () => {
  it("marks the selected option, shows counts, and reports a change", () => {
    const onChange = vi.fn();
    render(
      <PillGroup
        label="Tipo de carta"
        value="domain"
        onChange={onChange}
        options={[
          { value: "domain", label: "Dominio", count: 5 },
          { value: "features", label: "Características", count: 8 },
        ]}
      />,
    );
    const group = screen.getByRole("group", { name: "Tipo de carta" });
    const domain = within(group).getByRole("button", { name: /^Dominio\s*5$/ });
    const features = within(group).getByRole("button", { name: /^Características\s*8$/ });
    expect(domain.getAttribute("aria-pressed")).toBe("true");
    expect(features.getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(features);
    expect(onChange).toHaveBeenCalledWith("features");
  });
});

describe("GoldFrame", () => {
  it("keeps its four corner diamonds out of the accessibility tree", () => {
    render(
      <GoldFrame as="section" aria-label="Estado del personaje">
        <p>content</p>
      </GoldFrame>,
    );
    const frame = screen.getByRole("region", { name: "Estado del personaje" });
    expect(frame.querySelectorAll('span[aria-hidden="true"]')).toHaveLength(4);
  });
});

describe("SheetCard", () => {
  it("renders name, eyebrow, text, controls, and footer", () => {
    render(
      <SheetCard
        name="Second Wind"
        eyebrow="Splendor · Ability"
        watermark="splendor"
        footer="Nivel 3 · Recuperación 2 · 5/5"
        controls={<button type="button">Second Wind ›</button>}
      >
        Once per rest.
      </SheetCard>,
    );
    const card = screen.getByRole("article", { name: "Second Wind" });
    expect(within(card).getByRole("heading", { name: "Second Wind" })).toBeTruthy();
    expect(card.textContent).toContain("Splendor · Ability");
    expect(card.querySelector("[data-card-body]")?.textContent).toBe("Once per rest.");
    expect(within(card).getByRole("button", { name: "Second Wind ›" })).toBeTruthy();
    expect(card.textContent).toContain("Nivel 3 · Recuperación 2 · 5/5");
    expect(card.querySelector('[data-watermark="splendor"]')).toBeTruthy();
  });

  it("omits the controls region when the card has no controls", () => {
    render(
      <SheetCard name="Bare Bones" eyebrow="Valor · Ability" footer="1/5">
        Text
      </SheetCard>,
    );
    expect(document.querySelector("[data-card-controls]")).toBeNull();
  });

  it("dims an unavailable action, describes its reason, and still passes the press on", () => {
    const onClick = vi.fn();
    render(
      <CardActionButton
        variant="cost"
        disabledReason="No tienes Esperanza suficiente"
        onClick={onClick}
      >
        Spend Hope · 1 Esperanza
      </CardActionButton>,
    );
    const action = screen.getByRole("button", { name: "Spend Hope · 1 Esperanza" });
    expect(action).toHaveProperty("disabled", false);
    expect(action.getAttribute("aria-disabled")).toBe("true");
    const reason = screen.getByText("No tienes Esperanza suficiente");
    expect(action.getAttribute("aria-describedby")).toBe(reason.id);
    fireEvent.click(action);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("bounds a use tracker with its two steppers", () => {
    const onDecrease = vi.fn();
    const onIncrease = vi.fn();
    render(
      <CardStepperState
        label="Second Wind: 1/1 usado"
        value={1}
        max={1}
        decreaseLabel="Restaurar uso de Second Wind"
        increaseLabel="Marcar uso de Second Wind"
        onDecrease={onDecrease}
        onIncrease={onIncrease}
      />,
    );
    expect(screen.getByRole("button", { name: "Marcar uso de Second Wind" })).toHaveProperty("disabled", true);
    fireEvent.click(screen.getByRole("button", { name: "Restaurar uso de Second Wind" }));
    expect(onDecrease).toHaveBeenCalledTimes(1);
  });
});

describe("watermarkForDomain", () => {
  it("maps each domain to its drawing and anything else to the diamonds", () => {
    expect(watermarkForDomain("Valor")).toBe("valor");
    expect(watermarkForDomain("midnight")).toBe("midnight");
    expect(watermarkForDomain(undefined)).toBe("feature");
    expect(watermarkForDomain("Class")).toBe("feature");
  });
});

describe("CardCarousel", () => {
  const cards = (names: string[]) =>
    names.map((name) => (
      <SheetCard key={name} name={name} eyebrow="Valor · Ability" footer="1/2">
        Text
      </SheetCard>
    ));

  const renderCarousel = (resetKey: string, names = ["Bare Bones", "I Am Your Shield"]) => (
    <CardCarousel
      language="es"
      label="Cartas de dominio activas"
      resetKey={resetKey}
      emptyMessage="Ninguna carta coincide."
    >
      {cards(names)}
    </CardCarousel>
  );

  it("labels a focusable track and moves one card per press", () => {
    render(renderCarousel("domain"));
    const track = screen.getByRole("group", { name: "Cartas de dominio activas" });
    expect(track.tabIndex).toBe(0);
    const scrollBy = vi.fn();
    track.scrollBy = scrollBy;
    const first = within(track).getAllByRole("article")[0];
    Object.defineProperty(first, "offsetWidth", { value: 300 });
    track.style.columnGap = "14px";
    fireEvent.click(screen.getByRole("button", { name: "Carta siguiente" }));
    expect(scrollBy).toHaveBeenLastCalledWith({ left: 314 });
    fireEvent.click(screen.getByRole("button", { name: "Carta anterior" }));
    expect(scrollBy).toHaveBeenLastCalledWith({ left: -314 });
  });

  it("returns to the start when its list changes", () => {
    const { rerender } = render(renderCarousel("domain"));
    const track = screen.getByRole("group", { name: "Cartas de dominio activas" });
    track.scrollLeft = 400;
    rerender(renderCarousel("features"));
    expect(track.scrollLeft).toBe(0);
  });

  it("shows the empty message when it holds no card", () => {
    render(renderCarousel("vault", []));
    expect(screen.getByText("Ninguna carta coincide.")).toBeTruthy();
  });
});
