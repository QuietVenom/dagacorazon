export const sessionDialogTexts = {
  title: { en: "Canvas sessions", es: "Sesiones del lienzo", pt: "Sessões da tela" },
  description: {
    en: "Switch canvases or take an entire session to another browser.",
    es: "Cambia de lienzo o lleva una sesión completa a otro navegador.",
    pt: "Alterne a tela ou leve uma sessão completa para outro navegador.",
  },
  active: { en: "Active", es: "Activa", pt: "Ativa" },
  empty: { en: "Preparing your sessions…", es: "Preparando tus sesiones…", pt: "Preparando suas sessões…" },
  newName: { en: "Name of the new session", es: "Nombre de la nueva sesión", pt: "Nome da nova sessão" },
  newPlaceholder: { en: "e.g. Final Battle", es: "Ej. Batalla final", pt: "Ex. Batalha final" },
  newSession: { en: "New session", es: "Nueva sesión", pt: "Nova sessão" },
  import: { en: "Import", es: "Importar", pt: "Importar" },
  importing: { en: "Importing…", es: "Importando…", pt: "Importando…" },
  export: { en: "Export active session", es: "Exportar activa", pt: "Exportar ativa" },
  exporting: { en: "Exporting…", es: "Exportando…", pt: "Exportando…" },
  close: { en: "Close", es: "Cerrar", pt: "Fechar" },
  imported: {
    en: "The session was imported and is now active.",
    es: "La sesión se importó y quedó activa.",
    pt: "A sessão foi importada e está ativa.",
  },
  importError: {
    en: "Could not import. Verify that it is a valid session file.",
    es: "No se pudo importar. Verifica que sea un archivo de sesión válido.",
    pt: "Não foi possível importar. Verifique se o arquivo de sessão é válido.",
  },
  exportError: {
    en: "Could not export entire session.",
    es: "No se pudo exportar la sesión completa.",
    pt: "Não foi possível exportar toda a sessão.",
  },
  createError: {
    en: "The session could not be created. Check your browser's available space.",
    es: "No se pudo crear la sesión. Revisa el espacio disponible del navegador.",
    pt: "Não foi possível criar a sessão. Verifique o espaço disponível no navegador.",
  },
  delete: { en: "Delete", es: "Eliminar", pt: "Excluir" },
  cancel: { en: "Cancel", es: "Cancelar", pt: "Cancelar" },
  deleteSession: { en: "Delete session", es: "Eliminar sesión", pt: "Excluir sessão" },
  deleteConfirmation: {
    en: "The canvas and its images will be removed. This action cannot be undone.",
    es: "Se eliminará el lienzo y sus imágenes. Esta acción no se puede deshacer.",
    pt: "A tela e suas imagens serão excluídas. Esta ação não pode ser desfeita.",
  },
  deleteSuccess: {
    en: "The session was deleted.",
    es: "La sesión se eliminó.",
    pt: "A sessão foi excluída.",
  },
  deleteError: {
    en: "Could not delete session.",
    es: "No se pudo eliminar la sesión.",
    pt: "Não foi possível excluir a sessão.",
  },
  editSession: { en: "Edit name", es: "Editar nombre", pt: "Editar nome" },
  sessionName: { en: "Session name", es: "Nombre de la sesión", pt: "Nome da sessão" },
  saveName: { en: "Save name", es: "Guardar nombre", pt: "Salvar nome" },
  renameSuccess: {
    en: "The session name was updated.",
    es: "El nombre de la sesión se actualizó.",
    pt: "O nome da sessão foi atualizado.",
  },
  renameError: {
    en: "Could not update session name.",
    es: "No se pudo actualizar el nombre de la sesión.",
    pt: "Não foi possível atualizar o nome da sessão.",
  },
  keepOneSession: {
    en: "At least one session must be retained.",
    es: "Debe conservarse al menos una sesión.",
    pt: "É necessário manter pelo menos uma sessão.",
  },
  updated: { en: "Updated", es: "Actualizada", pt: "Atualizada" },
};

export type SessionDialogBusy = "import" | "export" | "delete" | null;
export type SessionDialogMessage = {
  tone: "success" | "error";
  text: string;
};
