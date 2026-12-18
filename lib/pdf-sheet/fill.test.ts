import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { resourceLanguage } from "@/lib/i18n-core";
import { projectPlayerCharacterRecord } from "@/lib/player-character-record";
import { fillTemplate } from "@/lib/pdf-sheet/fill";
import { layoutCharacterSheet } from "@/lib/pdf-sheet/layout";
import { openTestTemplate } from "@/lib/pdf-sheet/test-support";
import {
  createTestPlayerCharacterDefinitions,
  createTestPlayerCharacterRecord,
} from "@/lib/test-support/player-character-builders";

describe("fillTemplate", () => {
  it("fills the template, keeps only the sheets in use, and stays fillable", async () => {
    const template = await openTestTemplate();
    const hydrated = projectPlayerCharacterRecord(
      createTestPlayerCharacterRecord(),
      resourceLanguage("es"),
      { equipment: createTestPlayerCharacterDefinitions().equipment },
    );
    const bytes = await fillTemplate(
      template,
      layoutCharacterSheet({
        character: hydrated.character,
        cards: hydrated.cards,
        companion: null,
        language: "es",
        measure: template.measure,
      }),
    );

    const filled = await PDFDocument.load(bytes);
    const form = filled.getForm();
    const names = form.getFields().map((field) => field.getName());
    // Main, heritage, one domain cards sheet, details, play guide.
    expect(filled.getPageCount()).toBe(5);
    expect(filled.getTitle()).toBe("Aster Vale");
    expect(form.getTextField("name").getText()).toBe("Aster Vale");
    expect(form.getTextField("class").getText()).toBe("Hechicero · Origen primigenio — Fundación");
    expect(form.getTextField("domain_card_name_vault_0_L").getText()).toBe("Forzar y robar");
    expect(form.getCheckBox("domain_card_archived_vault_0_L").isChecked()).toBe(true);
    expect(form.getCheckBox("hp_0").isChecked()).toBe(false);
    expect(form.getTextField("name").isReadOnly()).toBe(false);
    // The unused copies are gone, with the features sheets.
    expect(names.filter((name) => /_p\d$/.test(name))).toEqual([]);
    expect(names.filter((name) => name.startsWith("feature_"))).toEqual([]);
    expect(new Set(names).size).toBe(names.length);
  });

  it("keeps each field's declared font and color, so every reader draws it as the template does", async () => {
    // macOS Preview and the iPhone read this declaration, not the drawing: a
    // rewritten one made them draw white fields in black (owner, 2026-12-17).
    const declared = async (name: string, document: PDFDocument) => {
      const field = document.getForm().getTextField(name).acroField;
      return [field.getDefaultAppearance(), field.getWidgets()[0].getDefaultAppearance()];
    };
    const template = await openTestTemplate();
    const names = ["name", "heritage", "domain_1", "evasion", "domain_card_name_vault_0_L"];
    const before = await Promise.all(names.map((name) => declared(name, template.document)));
    const hydrated = projectPlayerCharacterRecord(
      createTestPlayerCharacterRecord(),
      resourceLanguage("en"),
      { equipment: createTestPlayerCharacterDefinitions().equipment },
    );
    const filled = await PDFDocument.load(
      await fillTemplate(
        template,
        layoutCharacterSheet({
          character: hydrated.character,
          cards: hydrated.cards,
          companion: null,
          language: "en",
          measure: template.measure,
        }),
      ),
    );
    expect(await Promise.all(names.map((name) => declared(name, filled)))).toEqual(before);
    // A field written smaller keeps its font and color and changes only its size.
    const [fitted] = await declared("domain_card_feature_vault_0_L", filled);
    expect(fitted).toMatch(/^\/Helv [\d.]+ Tf \.113725 \.133333 \.188235 rg$/);
  });
});
