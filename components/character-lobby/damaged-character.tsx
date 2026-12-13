import { characterLobbyCopy as copy } from "@/components/character-lobby/copy";
import { t, type Language } from "@/lib/i18n-core";

/** A plain-language reason for a damaged character, from its typed error. */
export function describeCharacterDamage(error: Error, language: Language): string {
  const code = error.message.split(":")[0];
  if (code === "unsupported-character-version") return t(copy.damagedVersion, language);
  if (code === "unknown-character-definition") return t(copy.damagedDefinition, language);
  if (code === "invalid-character-card-state") return t(copy.damagedCardState, language);
  return t(copy.damagedShape, language);
}

/** The explanation shared by the lobby card and the Sheet and Builder routes. */
export function CharacterDamageDetails({
  error,
  language,
}: {
  error: Error;
  language: Language;
}) {
  return (
    <>
      <p className="mt-2 text-sm leading-relaxed text-mist">
        {t(copy.damagedBody, language)}
      </p>
      <p className="mt-2 text-sm text-bone">{describeCharacterDamage(error, language)}</p>
      <p className="mt-2 text-xs text-mist">
        {t(copy.damagedWhere, language)}:{" "}
        <code className="wrap-break-word">{error.message}</code>
      </p>
    </>
  );
}
