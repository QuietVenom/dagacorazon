"use client";

import { useMemo } from "react";
import {
  equipmentCategoryGroups,
  schemas,
  type CreatorGroupTab,
} from "@/lib/creators";
import { useBrews, type BrewType, type SavedBrew } from "@/lib/storage";
import { useCanvas } from "@/lib/canvas";
import { resourceLanguage, t, useLanguage, type LocalizedText } from "@/lib/i18n";
import type { ResourceLanguage } from "@/lib/resource-types";
import {
  brewName,
  buildBackup,
  emptyBrewTemplate,
  serializeBrew,
} from "@/lib/resource-transfer";
import { downloadJsonFile } from "@/lib/browser-download";
import { useCharacterRepository } from "@/lib/character-storage";
import { getLobbyCharacters } from "@/components/character-lobby/presentation";
import { equipmentDefinitions } from "@/lib/equipment-catalog";
import {
  characterFilename,
  characterTemplate,
  serializeCharacterFile,
} from "@/lib/player-character-transfer";
import {
  CharacterExportSection,
  CharacterRepairReport,
} from "@/components/resources/character-sections";
import { InfoModal } from "@/components/info-popovers";
import {
  BackupExportSection,
  CanvasExportSection,
  ResourceDropzone,
  SavedResourceLibrary,
  TemplateDownloads,
} from "@/components/resources/resource-hub-sections";
import {
  useResourceHubController,
  type ResourceHubStatus,
} from "@/components/resources/use-resource-hub-controller";

const copy = {
  title: { en: "Resources", es: "Recursos", pt: "Recursos" },
  subtitle: {
    en: "Import and export your creations, characters, and canvases as files.",
    es: "Importa y exporta tus creaciones, personajes y lienzos como archivos.",
    pt: "Importe e exporte suas criações, personagens e lienzos como arquivos.",
  },
  importedCharacter: { en: "Imported character:", es: "Personaje importado:", pt: "Personagem importado:" },
  setAside: { en: "entry(ies) left out", es: "elemento(s) no incluido(s)", pt: "item(ns) não incluído(s)" },
  characters: { en: "character(s)", es: "personaje(s)", pt: "personagem(ns)" },
  failedCharacters: {
    en: "character(s) could not be restored",
    es: "personaje(s) no pudieron restaurarse",
    pt: "personagem(ns) não puderam ser restaurados",
  },
  characterTemplate: { en: "Character", es: "Personaje", pt: "Personagem" },
  errorCharacter: {
    en: "This character file cannot be loaded. Download the character template and start from it.",
    es: "Este archivo de personaje no se puede cargar. Descarga la plantilla de personaje y parte de ella.",
    pt: "Este arquivo de personagem não pode ser carregado. Baixe o modelo de personagem e comece por ele.",
  },
  errorCharacterStorage: {
    en: "Your saved characters need recovery before a character can be added.",
    es: "Tus personajes guardados requieren recuperación antes de poder añadir uno.",
    pt: "Seus personagens salvos precisam de recuperação antes de adicionar um.",
  },
  export: { en: "Export", es: "Exportar", pt: "Exportar" },
  unnamed: { en: "(unnamed)", es: "(sin nombre)", pt: "(sem nome)" },
  importedBrew: { en: "Imported item:", es: "Objeto importado:", pt: "Objeto importado:" },
  importedCanvas: { en: "Imported canvas:", es: "Lienzo importado:", pt: "Lienzo importado:" },
  importedBackup: { en: "Backup restored:", es: "Respaldo restaurado:", pt: "Backup restaurado:" },
  createdInLibrary: { en: "item(s) added to the library", es: "objeto(s) agregado(s) a la biblioteca", pt: "objeto(s) adicionado(s) à biblioteca" },
  objects: { en: "item(s)", es: "objeto(s)", pt: "objeto(s)" },
  canvases: { en: "canvas session(s)", es: "lienzo(s)", pt: "lienzo(s)" },
  missingImage: { en: "No image found", es: "No se encontró imagen", pt: "Imagem não encontrada" },
  partial: {
    en: "Some canvas sessions could not be restored.",
    es: "Algunas sesiones de lienzo no pudieron restaurarse.",
    pt: "Algumas sessões de lienzo não puderam ser restauradas.",
  },
  errorJson: {
    en: "The file is not a valid JSON (did you upload a standalone image?).",
    es: "El archivo no es un JSON válido (¿subiste una imagen suelta?).",
    pt: "O arquivo não é um JSON válido (você enviou uma imagem solta?).",
  },
  errorVersion: {
    en: "This file version is not yet supported.",
    es: "Esta versión del archivo todavía no es compatible.",
    pt: "Esta versão do arquivo ainda não é compatível.",
  },
  errorUnknown: {
    en: "Unrecognized format. Upload a Workshop item, a character, or a canvas exported by Dagacorazón.",
    es: "Formato no reconocido. Sube un objeto del Taller, un personaje o un lienzo exportado por Dagacorazón.",
    pt: "Formato não reconhecido. Envie um objeto da Oficina, um personagem ou um lienzo exportado pelo Dagacorazón.",
  },
};

const hubInfo: LocalizedText = {
  en: "Import and export Workshop items, characters, Table canvases, backups, and empty templates. A loaded character is always added as a new one. In the character template, identity, Traits, text, and marks are practical to edit by hand; cards need their own IDs and references, so choices are easier in the Builder.",
  es: "Importa y exporta objetos del Taller, personajes, lienzos de la Mesa, respaldos y plantillas vacías. Un personaje cargado siempre se añade como uno nuevo. En la plantilla de personaje, la identidad, los Atributos, los textos y las marcas son prácticos de editar a mano; las cartas necesitan sus propios identificadores y referencias, así que las elecciones son más fáciles en el Creador.",
  pt: "Importe e exporte itens da Oficina, personagens, lienzos da Mesa, backups e modelos vazios. Um personagem carregado é sempre adicionado como novo. No modelo de personagem, identidade, Traços, textos e marcas são práticos de editar à mão; as cartas precisam de identificadores e referências próprios, então as escolhas são mais fáceis no Criador.",
};

function slugify(value: string): string {
  return (
    value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "recurso"
  );
}

function statusMessage(status: ResourceHubStatus, language: "en" | "es" | "pt") {
  if (
    status.state === "idle" ||
    status.state === "pending" ||
    status.state === "awaiting-confirmation"
  ) {
    return null;
  }
  if (status.state === "failure" && !status.result) return null;
  const result = status.result;
  if (!result) return null;
  if (result.kind === "brew") {
    return `${t(copy.importedBrew, language)} ${result.name || t(copy.unnamed, language)}`;
  }
  if (result.kind === "character") {
    const parts = [`${t(copy.importedCharacter, language)} ${result.name || t(copy.unnamed, language)}`];
    if (result.setAside > 0) parts.push(`${result.setAside} ${t(copy.setAside, language)}`);
    return parts.join(" · ");
  }
  if (result.kind === "canvas") {
    const parts = [`${t(copy.importedCanvas, language)} ${result.name || t(copy.unnamed, language)}`];
    if (result.createdBrews > 0) parts.push(`${result.createdBrews} ${t(copy.createdInLibrary, language)}`);
    if (result.missingImages > 0) parts.push(`⚠ ${t(copy.missingImage, language)} (${result.missingImages})`);
    return parts.join(" · ");
  }
  const parts = [
    `${t(copy.importedBackup, language)} ${result.restoredBrews} ${t(copy.objects, language)} · ${result.restoredSessions} ${t(copy.canvases, language)} · ${result.restoredCharacters} ${t(copy.characters, language)}`,
  ];
  if (result.failedSessions > 0) parts.push(t(copy.partial, language));
  if (result.failedCharacters > 0) {
    parts.push(`${result.failedCharacters} ${t(copy.failedCharacters, language)}`);
  }
  return parts.join(" · ");
}

function errorMessage(status: ResourceHubStatus, language: "en" | "es" | "pt") {
  if (status.state !== "failure") return null;
  if (status.reason === "backup-partial-failure") {
    return status.result?.kind === "backup" && status.result.failedSessions === 0
      ? null
      : t(copy.partial, language);
  }
  if (status.reason === "character-storage-recovery-required") {
    return t(copy.errorCharacterStorage, language);
  }
  if (/^(invalid|unsupported|unknown)-character-/.test(status.reason)) {
    return `${t(copy.errorCharacter, language)} (${status.reason})`;
  }
  if (status.reason === "invalid-json") return t(copy.errorJson, language);
  if (status.reason === "unsupported-version") return t(copy.errorVersion, language);
  return t(copy.errorUnknown, language);
}

const characterDefinitions = { equipment: equipmentDefinitions };

export function ResourceHub() {
  const { language } = useLanguage();
  const templateLanguage: ResourceLanguage = resourceLanguage(language);
  const { brews, save, remove } = useBrews();
  const { sessions, exportSession, importSession } = useCanvas();
  const characters = useCharacterRepository();
  const characterNames = useMemo(
    () => characters.records.map((record) => record.identity.name),
    [characters.records],
  );
  const controller = useResourceHubController({
    brews,
    saveBrew: save,
    importSession,
    characters: {
      names: characterNames,
      saveAll: characters.saveAll,
      definitions: characterDefinitions,
    },
  });

  const typeTitle = (type: BrewType) => {
    const schema = schemas.find((candidate) => candidate.id === type);
    return schema ? t(schema.title, language) : type;
  };
  const groups = useMemo(
    () =>
      schemas
        .map((schema) => ({
          type: schema.id,
          list: brews.filter((brew) => brew.type === schema.id),
        }))
        .filter((group) => group.list.length > 0),
    [brews],
  );
  type Template = {
    type: BrewType;
    title: string;
    group?: CreatorGroupTab;
    groupTitle?: string;
  };
  const templates = schemas.reduce<Template[]>((items, schema) => {
    if (schema.id === "equipment") {
      items.push(
        ...equipmentCategoryGroups.map((group) => ({
          type: schema.id,
          title: t(schema.title, language),
          group,
          groupTitle: t(group.label, language),
        })),
      );
    } else {
      items.push({ type: schema.id, title: t(schema.title, language) });
    }
    return items;
  }, []);

  const exportBrew = (brew: SavedBrew) => {
    const name = brewName(brew) || brew.type;
    const extension =
      brew.type === "colossus" ? "colossus.json" : `${brew.type}.json`;
    downloadJsonFile(`${slugify(name)}.${extension}`, serializeBrew(brew));
  };
  const exportCanvas = (id: string) =>
    controller.run("export-canvas", async () => {
      const file = await exportSession(id);
      downloadJsonFile(file.filename, file.contents);
    });
  const exportEverything = () =>
    controller.run("export-backup", async () => {
      const exports = [];
      for (const session of sessions) {
        const file = await exportSession(session.id);
        exports.push(JSON.parse(file.contents));
      }
      downloadJsonFile(
        "respaldo.dagacorazon.json",
        // Damaged characters go in raw so a backup never loses them.
        buildBackup(brews, exports, [
          ...characters.records,
          ...characters.damaged.map((damaged) => damaged.raw),
        ]),
      );
    });
  const downloadTemplate = (type: BrewType, group?: CreatorGroupTab) => {
    const schema = schemas.find((candidate) => candidate.id === type);
    if (!schema) return;
    const filename = group
      ? `plantilla-equipo-${group.id}.json`
      : type === "colossus"
        ? "plantilla.colossus.json"
        : `plantilla-${type}.json`;
    downloadJsonFile(
      filename,
      emptyBrewTemplate(
        type,
        schema.fields,
        templateLanguage,
        group?.values[0],
      ),
    );
  };

  return (
    <main className="animate-fade-in mx-auto max-w-3xl px-5 py-8">
      <div className="flex items-center gap-3">
        <h1 className="font-display text-2xl font-semibold">{t(copy.title, language)}</h1>
        <InfoModal title={t(copy.title, language)} content={t(hubInfo, language)} />
      </div>
      <p className="mt-1 mb-6 text-[15px] text-mist">{t(copy.subtitle, language)}</p>
      <ResourceDropzone
        busy={controller.busy}
        status={statusMessage(controller.status, language)}
        error={errorMessage(controller.status, language)}
        onFile={(file) => void controller.handleFile(file)}
      />
      {controller.status.state === "awaiting-confirmation" ? (
        <CharacterRepairReport
          name={controller.status.name}
          report={controller.status.report}
          onConfirm={controller.confirmImport}
          onCancel={controller.cancelImport}
        />
      ) : null}
      <h2 className="mt-8 mb-3 font-display text-[11px] font-semibold tracking-[0.2em] text-mist uppercase">{t(copy.export, language)}</h2>
      <SavedResourceLibrary groups={groups} typeTitle={typeTitle} onExport={exportBrew} onDelete={remove} />
      <CharacterExportSection
        records={getLobbyCharacters(characters.records)}
        damaged={characters.damaged}
        onExport={(record) =>
          downloadJsonFile(
            characterFilename(record.identity.name),
            serializeCharacterFile(record),
          )
        }
        onExportDamaged={(damaged) =>
          downloadJsonFile(
            characterFilename(damaged.name),
            JSON.stringify(damaged.raw, null, 2),
          )
        }
      />
      <CanvasExportSection sessions={sessions} busy={controller.busy} onExport={(id) => void exportCanvas(id)} />
      <BackupExportSection busy={controller.busy} onExport={() => void exportEverything()} />
      <TemplateDownloads
        templates={templates}
        onDownload={downloadTemplate}
        extra={[
          {
            id: "character",
            title: t(copy.characterTemplate, language),
            onDownload: () =>
              downloadJsonFile("plantilla-personaje.json", characterTemplate()),
          },
        ]}
      />
    </main>
  );
}
