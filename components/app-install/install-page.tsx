"use client";

import Link from "next/link";
import { useState, useSyncExternalStore, type ComponentType } from "react";
import {
  AddSquareIcon,
  CheckCircleIcon,
  InstallIcon,
  MoreIcon,
  PhoneIcon,
  ShareIcon,
} from "@/components/icons";
import { GoldFrame, PillGroup, SectionTitle } from "@/components/ui/primitives";
import {
  INSTALL_PLATFORMS,
  installPlatform,
  type InstallPlatform,
  type InstallState,
} from "@/lib/app-install";
import { t, useLanguage, type LocalizedText } from "@/lib/i18n";
import { useAppInstall } from "./app-install-provider";
import {
  INSTALL_GUIDES,
  PLATFORM_NAMES,
  installCopy,
  type InstallStepIcon,
} from "./copy";

const STEP_ICONS: Record<InstallStepIcon, ComponentType<{ size?: number }>> = {
  browser: PhoneIcon,
  share: ShareIcon,
  menu: MoreIcon,
  add: AddSquareIcon,
  open: CheckCircleIcon,
};

const PLATFORM_OPTIONS = INSTALL_PLATFORMS.map((value) => ({
  value,
  label: PLATFORM_NAMES[value],
}));

/** What the page says about the last prompt, when it did not end in an install. */
const PROMPT_RESULT: Record<"dismissed" | "failed", LocalizedText> = {
  dismissed: installCopy.dismissed,
  failed: installCopy.failed,
};

const subscribeToNothing = () => () => {};
const readDevicePlatform = (): InstallPlatform =>
  installPlatform({
    userAgent: navigator.userAgent,
    platform: navigator.platform,
    maxTouchPoints: navigator.maxTouchPoints,
  });
const serverPlatform = (): InstallPlatform => "android";

export function InstallPage() {
  const { language } = useLanguage();
  const { state, requestInstall } = useAppInstall();
  const devicePlatform = useSyncExternalStore(
    subscribeToNothing,
    readDevicePlatform,
    serverPlatform,
  );
  // The device's own guide comes first until the player picks the other.
  const [picked, setPicked] = useState<InstallPlatform | null>(null);
  const platform = picked ?? devicePlatform;

  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8 sm:px-5 sm:py-12">
      <header className="flex flex-col gap-2">
        <h1 className="font-display text-2xl font-bold tracking-wide text-bone uppercase">
          {t(installCopy.title, language)}
        </h1>
        <p className="text-base text-vellum">{t(installCopy.intro, language)}</p>
        <p className="text-sm text-ash">{t(installCopy.online, language)}</p>
      </header>

      <InstallStatus state={state} onInstall={requestInstall} />

      {state.kind === "installed" ? null : (
        <>
          <GoldFrame as="section" aria-labelledby="install-characters" className="flex flex-col gap-3 p-4">
            <SectionTitle id="install-characters">
              {t(installCopy.charactersTitle, language)}
            </SectionTitle>
            <p className="text-base text-vellum">
              {t(installCopy.characters, language)}
            </p>
            <Link
              href="/personaje"
              className="flex min-h-11 items-center justify-center self-start rounded-md border border-gold-dim px-4 font-display text-[11px] font-bold tracking-[0.12em] text-gold uppercase transition-colors hover:border-gold hover:bg-gold/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-bright"
            >
              {t(installCopy.charactersLink, language)}
            </Link>
          </GoldFrame>

          <GoldFrame as="section" aria-labelledby="install-steps" className="flex flex-col gap-4 p-4">
            <SectionTitle id="install-steps">
              {t(installCopy.stepsTitle, language)}
            </SectionTitle>
            <div className="flex justify-center">
              <PillGroup
                label={t(installCopy.device, language)}
                options={PLATFORM_OPTIONS}
                value={platform}
                onChange={setPicked}
                size="sm"
              />
            </div>
            <ol className="flex flex-col gap-3">
              {INSTALL_GUIDES[platform].map((step, index) => {
                const Icon = STEP_ICONS[step.icon];
                return (
                  <li
                    key={step.icon}
                    className="flex items-center gap-3 rounded-md border border-edge bg-field p-3"
                  >
                    <span
                      aria-hidden="true"
                      className="grid size-8 flex-none place-items-center rounded-full border border-gold-dim font-mono text-sm text-gold"
                    >
                      {index + 1}
                    </span>
                    <span className="min-w-0 flex-1 text-base text-bone">
                      {t(step.text, language)}
                    </span>
                    <span aria-hidden="true" className="flex-none text-gold-dim">
                      <Icon size={20} />
                    </span>
                  </li>
                );
              })}
            </ol>
          </GoldFrame>
        </>
      )}
    </main>
  );
}

function InstallStatus({
  state,
  onInstall,
}: {
  state: InstallState;
  onInstall: () => void;
}) {
  const { language } = useLanguage();
  switch (state.kind) {
    case "installed":
      return (
        <p role="status" className="flex items-center gap-2.5 rounded-md border border-gold-dim bg-ink p-4 text-base text-bone">
          <span aria-hidden="true" className="flex-none text-gold">
            <CheckCircleIcon size={20} />
          </span>
          {t(installCopy.installed, language)}
        </p>
      );
    case "promptReady":
    case "prompting":
      return (
        <button
          type="button"
          disabled={state.kind === "prompting"}
          onClick={onInstall}
          className="flex min-h-12 items-center justify-center gap-2.5 self-start rounded-md bg-gold px-5 font-display text-xs font-bold tracking-[0.12em] text-abyss uppercase transition-colors hover:bg-gold-bright focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-bright disabled:opacity-60 max-sm:self-stretch"
        >
          <InstallIcon size={18} />
          {t(
            state.kind === "prompting" ? installCopy.prompting : installCopy.install,
            language,
          )}
        </button>
      );
    case "manual":
      return state.last ? (
        <p role="status" className="text-sm text-ash">
          {t(PROMPT_RESULT[state.last], language)}
        </p>
      ) : null;
    default: {
      const unhandled: never = state;
      return unhandled;
    }
  }
}
