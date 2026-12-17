export type Language = "en" | "es" | "pt";

/** Localized UI text: every user-facing string covers every supported language. */
export type LocalizedText = { en: string; es: string; pt: string };

export const DEFAULT_LANGUAGE: Language = "en";
export const LANGUAGE_COOKIE_KEY = "dagacorazon.lang";
export const LEGACY_LANGUAGE_STORAGE_KEY = "dagacorazon.idioma";

export const languages = ["en", "es", "pt"] as const satisfies readonly Language[];

export function isLanguage(value: unknown): value is Language {
  return typeof value === "string" && languages.includes(value as Language);
}

export const htmlLang = (language: Language) => {
  if (language === "pt") return "pt-BR";
  if (language === "es") return "es-419";
  return "en";
};

export const resourceLanguage = (language: Language): "en" | "es" | "pt-br" =>
  language === "pt" ? "pt-br" : language;

export function languageFromAcceptLanguage(value: string | null): Language {
  if (!value) return DEFAULT_LANGUAGE;

  const preferences = value
    .split(",")
    .map((entry) => {
      const [tag, ...parameters] = entry.trim().toLowerCase().split(";");
      const qualityParameter = parameters.find((parameter) =>
        parameter.trim().startsWith("q="),
      );
      const quality = qualityParameter
        ? Number.parseFloat(qualityParameter.trim().slice(2))
        : 1;
      return { tag, quality: Number.isNaN(quality) ? 0 : quality };
    })
    .filter(({ quality }) => quality > 0)
    .sort((a, b) => b.quality - a.quality);

  for (const { tag } of preferences) {
    const base = tag.split("-")[0];
    if (isLanguage(base)) return base;
  }

  return DEFAULT_LANGUAGE;
}

export function resolveLanguage(
  cookieValue: unknown,
  acceptLanguage: string | null,
): Language {
  return isLanguage(cookieValue)
    ? cookieValue
    : languageFromAcceptLanguage(acceptLanguage);
}

export const t = (text: LocalizedText, language: Language) => text[language];

/** Shared UI dictionary (navigation, actions, empty states). */
export const ui = {
  home: { en: "Home", es: "Inicio", pt: "Início" },
  workshop: { en: "Workshop", es: "Taller", pt: "Oficina" },
  table: { en: "Table", es: "Mesa", pt: "Mesa" },
  characters: { en: "Characters", es: "Personajes", pt: "Personagens" },
  community: { en: "Community", es: "Comunidad", pt: "Comunidade" },
  signIn: { en: "Sign in", es: "Entrar", pt: "Entrar" },
  donate: { en: "Donate", es: "Donar", pt: "Doar" },
  install: { en: "Install the app", es: "Instalar la app", pt: "Instalar o app" },
  menu: { en: "Menu", es: "Menú", pt: "Menu" },
  close: { en: "Close", es: "Cerrar", pt: "Fechar" },
  language: { en: "Language", es: "Idioma", pt: "Idioma" },
  save: { en: "Save", es: "Guardar", pt: "Salvar" },
  exportJson: { en: "Export JSON", es: "Exportar JSON", pt: "Exportar JSON" },
  add: { en: "Add", es: "Agregar", pt: "Adicionar" },
  remove: { en: "Remove", es: "Eliminar", pt: "Excluir" },
  preview: { en: "Preview", es: "Vista previa", pt: "Pré-visualização" },
  noItems: { en: "No items yet", es: "Aún no hay elementos", pt: "Ainda não há itens" },
  comingSoon: { en: "Coming soon", es: "Próximamente", pt: "Em breve" },
  traits: { en: "Features", es: "Rasgos", pt: "Características" },
  traitName: { en: "Feature name", es: "Nombre del rasgo", pt: "Nome da característica" },
  traitDesc: {
    en: "Feature description…",
    es: "Descripción del rasgo…",
    pt: "Descrição da característica…",
  },
  rollDice: { en: "Roll dice", es: "Tirar dados", pt: "Rolar dados" },
  about: { en: "About", es: "Acerca de", pt: "Sobre" },
  aboutTitle: { en: "About Dagacorazón", es: "Acerca de Dagacorazón", pt: "Sobre o Dagacorazón" },
  srdSectionTitle: { en: "Legal notice", es: "Aviso legal", pt: "Aviso legal" },
  srdCopyrightTitle: { en: "Copyright", es: "Derechos de autor", pt: "Direitos autorais" },
  srdCopyrightBody: {
    en: "This site includes materials from the Daggerheart System Reference Document 1.0, © Critical Role, LLC. All rights reserved.",
    es: "Este sitio incluye materiales del Daggerheart System Reference Document 1.0, © Critical Role, LLC. Todos los derechos reservados.",
    pt: "Este site inclui materiais do Daggerheart System Reference Document 1.0, © Critical Role, LLC. Todos os direitos reservados.",
  },
  srdAttributionTitle: { en: "Attribution", es: "Atribución", pt: "Atribuição" },
  srdAttributionBody: {
    en: "Public game content created and owned by Darrington Press, LLC. Available at",
    es: "Contenido público del juego creado y propiedad de Darrington Press, LLC. Disponible en",
    pt: "Conteúdo público do jogo criado e de propriedade da Darrington Press, LLC. Disponível em",
  },
  srdLicenseTitle: { en: "License", es: "Licencia", pt: "Licença" },
  srdLicenseBody: {
    en: "Licensed under the Darrington Press Community Gaming License:",
    es: "Licenciado bajo la Darrington Press Community Gaming License:",
    pt: "Licenciado sob a Darrington Press Community Gaming License:",
  },
  srdModificationsTitle: { en: "Modifications", es: "Modificaciones", pt: "Modificações" },
  srdModificationsBody: {
    en: "Stat blocks may include minor edits to correct obvious errors.",
    es: "Los bloques de estadísticas pueden tener ediciones menores para corregir errores evidentes.",
    pt: "Os blocos de estatísticas podem ter edições menores para corrigir erros óbvios.",
  },
  projectSectionTitle: { en: "The project", es: "El proyecto", pt: "O projeto" },
  projectDescription: {
    en: "Dagacorazón is a Daggerheart game and homebrew creation tool for English-, Spanish-, and Portuguese-speaking communities. Create, share, and use adversaries, colossi, environments, and equipment directly at the game table.",
    es: "Dagacorazón es una herramienta de juego y creación de homebrew para Daggerheart, enfocada en la comunidad hispanohablante y lusohablante de LATAM. Permite crear, compartir y usar adversarios, colosos, entornos y equipamiento directamente en la mesa de juego.",
    pt: "O Dagacorazón é uma ferramenta de jogo e criação de homebrew para Daggerheart, voltada para as comunidades hispano e lusófonas da LATAM. Permite criar, compartilhar e usar adversários, colossos, ambientes e equipamentos diretamente na mesa de jogo.",
  },
  techTitle: { en: "Technology", es: "Tecnología", pt: "Tecnologia" },
  techBody: {
    en: "Built with Next.js, TypeScript, Tailwind CSS, and Cannon.js for dice physics. Authentication via Auth.js.",
    es: "Construido con Next.js, TypeScript, Tailwind CSS y Cannon.js para la física de dados. Autenticación vía Auth.js.",
    pt: "Construído com Next.js, TypeScript, Tailwind CSS e Cannon.js para a física dos dados. Autenticação via Auth.js.",
  },
  creatorTitle: { en: "Creator", es: "Creador", pt: "Criador" },
  creatorBody: {
    en: "Created by Izcoatl Avila Marcos. For questions or contact:",
    es: "Hecho por Izcoatl Avila Marcos. Para cualquier duda o contacto:",
    pt: "Feito por Izcoatl Avila Marcos. Para dúvidas ou contato:",
  },
  duality: { en: "Duality", es: "Dualidad", pt: "Dualidade" },
  hope: { en: "Hope", es: "Esperanza", pt: "Esperança" },
  fear: { en: "Fear", es: "Miedo", pt: "Medo" },
  critical: { en: "Critical!", es: "¡Crítico!", pt: "Crítico!" },
  withHope: { en: "with Hope", es: "con Esperanza", pt: "com Esperança" },
  withFear: { en: "with Fear", es: "con Miedo", pt: "com Medo" },
} satisfies Record<string, LocalizedText>;
