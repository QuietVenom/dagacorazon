"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useReducer,
  useRef,
  type ReactNode,
} from "react";
import {
  INITIAL_INSTALL_STATE,
  nextInstallState,
  type InstallState,
} from "@/lib/app-install";

/** The browser's install prompt, kept until the player asks for it. */
interface InstallPromptEvent extends Event {
  prompt: () => Promise<unknown>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const isInstallPrompt = (event: Event): event is InstallPromptEvent =>
  "prompt" in event && "userChoice" in event;

type AppInstall = { state: InstallState; requestInstall: () => void };

const AppInstallContext = createContext<AppInstall>({
  state: INITIAL_INSTALL_STATE,
  requestInstall: () => {},
});

/**
 * The one listener of the browser's install events. It turns each into an
 * event of `lib/app-install.ts` and keeps the prompt the browser offered.
 * It never opens the prompt by itself: `requestInstall` does, on a press.
 */
export function AppInstallProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(nextInstallState, INITIAL_INSTALL_STATE);
  const offered = useRef<InstallPromptEvent | null>(null);

  useEffect(() => {
    const standalone = window.matchMedia("(display-mode: standalone)");
    const reportStandalone = () =>
      dispatch({
        kind: "standaloneChanged",
        // Safari on iOS reports the installed app with its own flag.
        standalone:
          standalone.matches ||
          (navigator as Navigator & { standalone?: boolean }).standalone === true,
      });
    const onPrompt = (event: Event) => {
      if (!isInstallPrompt(event)) return;
      event.preventDefault();
      offered.current = event;
      dispatch({ kind: "promptOffered" });
    };
    const onInstalled = () => {
      offered.current = null;
      dispatch({ kind: "appInstalled" });
    };
    reportStandalone();
    standalone.addEventListener("change", reportStandalone);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      standalone.removeEventListener("change", reportStandalone);
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const requestInstall = useCallback(() => {
    // A browser lets its prompt be opened once.
    const prompt = offered.current;
    if (!prompt) return;
    offered.current = null;
    dispatch({ kind: "promptOpened" });
    prompt
      .prompt()
      .then(() => prompt.userChoice)
      .then(
        ({ outcome }) => dispatch({ kind: "promptAnswered", outcome }),
        () => dispatch({ kind: "promptFailed" }),
      );
  }, []);

  return (
    <AppInstallContext.Provider value={{ state, requestInstall }}>
      {children}
    </AppInstallContext.Provider>
  );
}

export const useAppInstall = () => useContext(AppInstallContext);
