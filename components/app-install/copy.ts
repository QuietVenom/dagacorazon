import type { InstallPlatform } from "@/lib/app-install";
import type { LocalizedText } from "@/lib/i18n-core";

export const installCopy = {
  title: {
    en: "Install the app",
    es: "Instalar la app",
    pt: "Instalar o app",
  },
  intro: {
    en: "Add Dagacorazón to your home screen and open it from its own icon, like any app.",
    es: "Agrega Dagacorazón a tu pantalla de inicio y ábrela desde su propio icono, como cualquier app.",
    pt: "Adicione o Dagacorazón à sua tela inicial e abra pelo próprio ícone, como qualquer app.",
  },
  online: {
    en: "An internet connection is required.",
    es: "Se necesita conexión a internet.",
    pt: "É necessária uma conexão com a internet.",
  },
  install: {
    en: "Install Dagacorazón",
    es: "Instalar Dagacorazón",
    pt: "Instalar o Dagacorazón",
  },
  prompting: {
    en: "Waiting for your answer…",
    es: "Esperando tu respuesta…",
    pt: "Aguardando sua resposta…",
  },
  installed: {
    en: "Dagacorazón is installed on this device.",
    es: "Dagacorazón está instalada en este dispositivo.",
    pt: "O Dagacorazón está instalado neste dispositivo.",
  },
  dismissed: {
    en: "The installation was not completed. You can follow the steps below.",
    es: "La instalación no se completó. Puedes seguir los pasos de abajo.",
    pt: "A instalação não foi concluída. Você pode seguir os passos abaixo.",
  },
  failed: {
    en: "The browser could not open the installation. Follow the steps below.",
    es: "El navegador no pudo abrir la instalación. Sigue los pasos de abajo.",
    pt: "O navegador não conseguiu abrir a instalação. Siga os passos abaixo.",
  },
  charactersTitle: {
    en: "Your characters",
    es: "Tus personajes",
    pt: "Seus personagens",
  },
  characters: {
    en: "Your characters are kept on this device, in the browser where you made them. To see them in the installed app, download them first and load them there.",
    es: "Tus personajes se guardan en este dispositivo, en el navegador donde los creaste. Para verlos en la app instalada, descárgalos primero y cárgalos ahí.",
    pt: "Seus personagens ficam guardados neste dispositivo, no navegador onde você os criou. Para vê-los no app instalado, baixe-os primeiro e carregue-os lá.",
  },
  charactersLink: {
    en: "Go to my characters",
    es: "Ir a mis personajes",
    pt: "Ir para meus personagens",
  },
  stepsTitle: {
    en: "Step by step",
    es: "Paso a paso",
    pt: "Passo a passo",
  },
  device: { en: "Device", es: "Dispositivo", pt: "Dispositivo" },
} satisfies Record<string, LocalizedText>;

export const PLATFORM_NAMES: Record<InstallPlatform, string> = {
  ios: "iOS",
  android: "Android",
};

export type InstallStepIcon = "browser" | "share" | "menu" | "add" | "open";

export type InstallStep = { icon: InstallStepIcon; text: LocalizedText };

/** The steps of each platform, in order. Another platform is another entry. */
export const INSTALL_GUIDES: Record<InstallPlatform, readonly InstallStep[]> = {
  ios: [
    {
      icon: "browser",
      text: {
        en: "Open Dagacorazón in Safari.",
        es: "Abre Dagacorazón en Safari.",
        pt: "Abra o Dagacorazón no Safari.",
      },
    },
    {
      icon: "share",
      text: {
        en: "Tap the Share button.",
        es: "Toca el botón Compartir.",
        pt: "Toque no botão Compartilhar.",
      },
    },
    {
      icon: "add",
      text: {
        en: "Choose “Add to Home Screen”.",
        es: "Elige «Agregar a Inicio».",
        pt: "Escolha “Adicionar à Tela de Início”.",
      },
    },
    {
      icon: "open",
      text: {
        en: "Tap Add, then open Dagacorazón from its icon.",
        es: "Toca Agregar y abre Dagacorazón desde su icono.",
        pt: "Toque em Adicionar e abra o Dagacorazón pelo ícone.",
      },
    },
  ],
  android: [
    {
      icon: "browser",
      text: {
        en: "Open Dagacorazón in Chrome.",
        es: "Abre Dagacorazón en Chrome.",
        pt: "Abra o Dagacorazón no Chrome.",
      },
    },
    {
      icon: "menu",
      text: {
        en: "Tap the browser menu (the three dots).",
        es: "Toca el menú del navegador (los tres puntos).",
        pt: "Toque no menu do navegador (os três pontos).",
      },
    },
    {
      icon: "add",
      text: {
        en: "Choose “Install app” or “Add to Home screen”.",
        es: "Elige «Instalar app» o «Agregar a la pantalla principal».",
        pt: "Escolha “Instalar app” ou “Adicionar à tela inicial”.",
      },
    },
    {
      icon: "open",
      text: {
        en: "Confirm, then open Dagacorazón from its icon.",
        es: "Confirma y abre Dagacorazón desde su icono.",
        pt: "Confirme e abra o Dagacorazón pelo ícone.",
      },
    },
  ],
};
