import type { Language } from "@/lib/i18n-core";
import { t } from "@/lib/i18n-core";
import type { PlayerCharacterSheet } from "@/lib/player-character";
import { copy } from "@/components/player-character-sheet/copy";
import { CollapsibleSection } from "@/components/ui/collapsible-section";

/**
 * Plain feature text for a Sheet rendered without the card runtime. With
 * cards, features are listed once, in the Cards tab's card workspace.
 */
export function FeatureTextList({
  language,
  character,
}: {
  language: Language;
  character: PlayerCharacterSheet;
}) {
  return (
      <CollapsibleSection
        sectionKey="features"
        title={t(copy.effectsAndFeatures, language)}
        className="rounded-card border border-edge bg-ink p-4 sm:p-5"
      >
        <div className="grid gap-3 sm:grid-cols-2">
          {character.features.map((feature) => (
            <article
              key={feature.id}
              className="rounded-lg border border-edge bg-field p-4"
            >
              <p className="font-display text-[10px] font-bold uppercase tracking-widest text-gold">
                {feature.source}
              </p>
              <h3 className="mt-2 text-xl font-semibold text-bone">
                {feature.name}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-mist">
                {feature.description}
              </p>
            </article>
          ))}
        </div>
      </CollapsibleSection>
  );
}
