import type { TrackerConfig } from "@/lib/types";

export const canvasTexts = {
  title: { en: "Game table", es: "Mesa de juego", pt: "Mesa de jogo" },
  collapsePanel: { en: "Hide panel", es: "Ocultar panel", pt: "Ocultar painel" },
  expandPanel: { en: "Show panel", es: "Mostrar panel", pt: "Mostrar painel" },
  tools: { en: "Tools", es: "Herramientas", pt: "Ferramentas" },
  closePanel: { en: "Close", es: "Cerrar", pt: "Fechar" },
  snapOn: { en: "Snap to Grid: On", es: "Ajuste a cuadrícula: activado", pt: "Ajuste à grade: ativado" },
  snapOff: { en: "Snap to Grid: Off", es: "Ajuste a cuadrícula: desactivado", pt: "Ajuste à grade: desativado" },
  token: { en: "Token", es: "Token", pt: "Token" },
  pc: { en: "Character", es: "Personaje", pt: "Personagem" },
  adversary: { en: "Adversary", es: "Adversario", pt: "Adversário" },
  tokenType: { en: "Token type", es: "Tipo de token", pt: "Tipo de token" },
  counter: { en: "Counter", es: "Contador", pt: "Contador" },
  counterName: { en: "Counter name", es: "Nombre del contador", pt: "Nome do contador" },
  note: { en: "Note", es: "Nota", pt: "Nota" },
  noteName: { en: "Note title", es: "Título de la nota", pt: "Título da nota" },
  addThread: { en: "Add thread", es: "Agregar hilo", pt: "Adicionar tópico" },
  threadPlaceholder: { en: "Write an entry…", es: "Escribe una entrada…", pt: "Escreva uma entrada…" },
  emptyThreads: { en: "No threads yet.", es: "Sin hilos todavía.", pt: "Sem tópicos ainda." },
  colossus: { en: "Colossus", es: "Coloso", pt: "Colosso" },
  image: { en: "Image", es: "Imagen", pt: "Imagem" },
  imageToken: { en: "Token with image", es: "Token con imagen", pt: "Token com imagem" },
  adversariesSection: { en: "Adversaries", es: "Adversarios", pt: "Adversários" },
  fromWorkshop: { en: "Your adversaries", es: "Tus adversarios", pt: "Seus adversários" },
  official: { en: "Official adversary", es: "Adversario oficial", pt: "Adversário oficial" },
  quantity: { en: "Quantity", es: "Cantidad", pt: "Quantidade" },
  addAdversary: { en: "Add to Table", es: "Agregar a la Mesa", pt: "Adicionar à Mesa" },
  selectOne: { en: "— Choose —", es: "— Elegir —", pt: "— Escolher —" },
  emptyWorkshop: {
    en: "Create adversaries in the Workshop and they will appear here, ready for the Table.",
    es: "Crea adversarios en el Taller y aparecerán aquí, listos para la Mesa.",
    pt: "Crie adversários na Oficina e eles aparecerão aqui, prontos para a Mesa.",
  },
  colossusSection: { en: "Colossi", es: "Colosos", pt: "Colossos" },
  officialColossus: { en: "Official colossus", es: "Coloso oficial", pt: "Colosso oficial" },
  fromWorkshopColossus: { en: "Your colossi", es: "Tus colosos", pt: "Seus colossos" },
  emptyWorkshopColossus: {
    en: "Create colossi in the Workshop and they will appear here, ready for the Table.",
    es: "Crea colosos en el Taller y aparecerán aquí, listos para la Mesa.",
    pt: "Crie colossos na Oficina e eles aparecerão aqui, prontos para a Mesa.",
  },
  environmentsSection: { en: "Environments", es: "Entornos", pt: "Ambientes" },
  officialEnvironment: { en: "Official environment", es: "Entorno oficial", pt: "Ambiente oficial" },
  fromWorkshopEnv: { en: "Your environments", es: "Tus entornos", pt: "Seus ambientes" },
  emptyWorkshopEnv: {
    en: "Create environments in the Workshop and they will appear here, ready for the Table.",
    es: "Crea entornos en el Taller y aparecerán aquí, listos para la Mesa.",
    pt: "Crie ambientes na Oficina e eles aparecerão aqui, prontos para a Mesa.",
  },
  equipmentSection: { en: "Equipment", es: "Equipo", pt: "Equipamento" },
  officialEquipment: { en: "Official equipment", es: "Equipo oficial", pt: "Equipamento oficial" },
  fromWorkshopEquip: { en: "Your items", es: "Tus objetos", pt: "Seus itens" },
  emptyWorkshopEquip: {
    en: "Create items in the Workshop and they will appear here, ready for the Table.",
    es: "Crea objetos en el Taller y aparecerán aquí, listos para la Mesa.",
    pt: "Crie itens na Oficina e eles aparecerão aqui, prontos para a Mesa.",
  },
  allCategories: { en: "All categories", es: "Todas las categorías", pt: "Todas as categorias" },
  help: {
    en: "Drag to move · wheel to zoom · select an image to resize",
    es: "Arrastra para mover · rueda para acercar · selecciona una imagen para cambiar su tamaño",
    pt: "Arraste para mover · rolagem para aproximar · selecione uma imagem para alterar seu tamanho",
  },
  helpMobile: {
    en: "Pinch to zoom · tap an item to edit",
    es: "Pellizca para zoom · toca un elemento para editar",
    pt: "Pinça para zoom · toque um elemento para editar",
  },
  name: { en: "Name", es: "Nombre", pt: "Nome" },
  center: { en: "Center", es: "Centrar", pt: "Centralizar" },
  sessions: { en: "Sessions", es: "Sesiones", pt: "Sessões" },
  rangeRuler: { en: "Range ruler", es: "Regla de alcance", pt: "Régua de alcance" },
  tier: { en: "Tier", es: "Nivel", pt: "Nível" },
  imageStorageError: {
    en: "The image could not be saved. Check your browser's available space and try again.",
    es: "No se pudo guardar la imagen. Revisa el espacio disponible del navegador e inténtalo de nuevo.",
    pt: "Não foi possível salvar a imagem. Verifique o espaço disponível no navegador e tente novamente.",
  },
  resizeImage: {
    en: "Change image size",
    es: "Cambiar tamaño de la imagen",
    pt: "Alterar tamanho da imagem",
  },
};

export const PC_TOKEN_COLOR = "#d4a843";
export const ADVERSARY_TOKEN_COLOR = "#b03040";
export const ALL_TRACKERS: TrackerConfig = {
  health: true,
  countdown: true,
  token: true,
};
export const NO_TRACKERS: TrackerConfig = {
  health: false,
  countdown: false,
  token: false,
};
