import type { PlayerCharacterDescriptionDetailKey } from "@/lib/player-character-record-types";
import type { LocalizedText } from "@/lib/i18n-core";
import type {
  PlayerDomain,
  PlayerStatKey,
} from "@/lib/player-character";

export const copy = {
  sheet: { en: "Character sheet", es: "Hoja de personaje", pt: "Ficha de personagem" },
  localCharacter: {
    en: "Local character",
    es: "Personaje local",
    pt: "Personagem local",
  },
  unavailable: {
    en: "Unavailable until this choice is completed",
    es: "No disponible hasta completar esta elección",
    pt: "Indisponível até esta escolha ser concluída",
  },
  pendingShort: { en: "Pending", es: "Pendiente", pt: "Pendente" },
  buildPending: {
    en: "Character choices pending",
    es: "Elecciones de personaje pendientes",
    pt: "Escolhas de personagem pendentes",
  },
  buildInvalid: {
    en: "Choices need correction",
    es: "Hay elecciones que corregir",
    pt: "Há escolhas que precisam de correção",
  },
  identity: { en: "Identity", es: "Identidad", pt: "Identidade" },
  pronouns: { en: "Pronouns", es: "Pronombres", pt: "Pronomes" },
  heritage: { en: "Heritage", es: "Herencia", pt: "Herança" },
  classAndSubclass: {
    en: "Class & subclass",
    es: "Clase y subclase",
    pt: "Classe e subclasse",
  },
  level: { en: "Level", es: "Nivel", pt: "Nível" },
  tier: { en: "Tier", es: "Tier", pt: "Tier" },
  domains: { en: "Domains", es: "Dominios", pt: "Domínios" },
  multiclass: { en: "Multiclass", es: "Multiclase", pt: "Multiclasse" },
  identityInfo: {
    en: "Character identity",
    es: "Identidad del personaje",
    pt: "Identidade do personagem",
  },
  evasion: { en: "Evasion", es: "Evasión", pt: "Evasão" },
  armor: { en: "Armor", es: "Armadura", pt: "Armadura" },
  armorSlots: {
    en: "Armor Slots",
    es: "Espacios de armadura",
    pt: "Espaços de armadura",
  },
  traits: { en: "Character traits", es: "Atributos del personaje", pt: "Traços do personagem" },
  minor: { en: "Minor", es: "Menor", pt: "Menor" },
  major: { en: "Major", es: "Mayor", pt: "Maior" },
  severe: { en: "Severe", es: "Severo", pt: "Severo" },
  hitPoints: { en: "Hit Points", es: "Puntos de vida", pt: "Pontos de vida" },
  stress: { en: "Stress", es: "Estrés", pt: "Estresse" },
  hope: { en: "Hope", es: "Esperanza", pt: "Esperança" },
  proficiency: { en: "Proficiency", es: "Competencia", pt: "Proficiência" },
  primary: { en: "Primary", es: "Principal", pt: "Principal" },
  secondary: { en: "Secondary", es: "Secundaria", pt: "Secundária" },
  experiences: { en: "Experiences", es: "Experiencias", pt: "Experiências" },
  effectsAndFeatures: {
    en: "Effects & features",
    es: "Efectos y rasgos",
    pt: "Efeitos e características",
  },
  active: { en: "Active", es: "Activo", pt: "Ativo" },
  equip: { en: "Equip", es: "Equipar", pt: "Equipar" },
  unequip: { en: "Unequip", es: "Desequipar", pt: "Desequipar" },
  handsOccupied: {
    en: "These weapons cannot be equipped together: they require more than two hands. Unequip one first.",
    es: "No puedes equipar ambas armas a la vez: requieren más de dos manos. Desequipa una primero.",
    pt: "Você não pode equipar as duas armas ao mesmo tempo: elas exigem mais de duas mãos. Desequipe uma primeiro.",
  },
  inventory: { en: "Inventory", es: "Inventario", pt: "Inventário" },
  gold: { en: "Gold", es: "Oro", pt: "Ouro" },
  handfuls: { en: "Handfuls", es: "Puñados", pt: "Punhados" },
  bags: { en: "Bags", es: "Bolsas", pt: "Bolsas" },
  chests: { en: "Chests", es: "Cofres", pt: "Baús" },
  supply: { en: "Supply", es: "Suministro", pt: "Suprimento" },
  consumable: { en: "Consumable", es: "Consumible", pt: "Consumível" },
  classItem: { en: "Class Item", es: "Objeto de Clase", pt: "Item de Classe" },
  spellCarrier: { en: "Spell carrier", es: "Portador de conjuros", pt: "Portador de feitiços" },
  physicalWeapon: { en: "Physical weapon", es: "Arma física", pt: "Arma física" },
  magicWeapon: { en: "Magic weapon", es: "Arma mágica", pt: "Arma mágica" },
  secondaryWeapon: { en: "Secondary weapon", es: "Arma secundaria", pt: "Arma secundária" },
  wheelchair: { en: "Wheelchair", es: "Silla de ruedas", pt: "Cadeira de rodas" },
  loot: { en: "Item", es: "Objeto", pt: "Item" },
  removeSupply: { en: "Remove supply", es: "Quitar suministro", pt: "Remover suprimento" },
  decrease: { en: "Decrease", es: "Reducir", pt: "Diminuir" },
  increase: { en: "Increase", es: "Aumentar", pt: "Aumentar" },
  equipped: { en: "Equipped", es: "Equipado", pt: "Equipado" },
  slotPrimary: { en: "Primary weapon", es: "Arma principal", pt: "Arma principal" },
  slotSecondary: { en: "Secondary weapon", es: "Arma secundaria", pt: "Arma secundária" },
  viewItem: { en: "Details", es: "Ver detalle", pt: "Ver detalhe" },
  closeItem: { en: "Close", es: "Cerrar", pt: "Fechar" },
  editDetails: { en: "Edit details in the Builder", es: "Editar detalles en el Creador", pt: "Editar detalhes no Criador" },
  buildCounts: {
    en: "{pending} pending · {invalid} invalid",
    es: "{pending} pendientes · {invalid} inválidas",
    pt: "{pending} pendentes · {invalid} inválidas",
  },
  emptySlot: { en: "No item equipped", es: "Sin objeto equipado", pt: "Nenhum item equipado" },
  markStress: { en: "Mark Stress", es: "Marcar Estrés", pt: "Marcar Estresse" },
  spendHope: { en: "Spend Hope", es: "Gastar Esperanza", pt: "Gastar Esperança" },
  tabs: { en: "Character Sheet sections", es: "Secciones de la hoja", pt: "Seções da ficha" },
  tabCards: { en: "Domain & Features", es: "Dominio & Rasgos", pt: "Domínio & Características" },
  tabVault: { en: "Vault", es: "Bóveda", pt: "Cofre" },
  tabInventory: { en: "Inventory", es: "Inventario", pt: "Inventário" },
  tabCompanion: { en: "Companion", es: "Compañero", pt: "Companheiro" },
  tabDetails: { en: "Details", es: "Detalles", pt: "Detalhes" },
  rest: { en: "Rest", es: "Descanso", pt: "Descanso" },
  actionModule: { en: "Action module: defenses and active weapons", es: "Módulo de acción: defensas y armas activas", pt: "Módulo de ação: defesas e armas ativas" },
  inventoryManagement: { en: "Inventory Management", es: "Gestión de Inventario", pt: "Gestão de Inventário" },
  inventoryKind: { en: "Item location", es: "Ubicación del objeto", pt: "Local do item" },
  trackEquipped: { en: "Equipped items", es: "Objetos equipados", pt: "Itens equipados" },
  trackInventory: { en: "Inventory items", es: "Objetos del inventario", pt: "Itens do inventário" },
  itemTrait: { en: "Trait", es: "Atributo", pt: "Traço" },
  itemRange: { en: "Range", es: "Alcance", pt: "Alcance" },
  itemDamage: { en: "Damage", es: "Daño", pt: "Dano" },
  itemBurden: { en: "Burden", es: "Carga", pt: "Carga" },
  oneHanded: { en: "One-Handed", es: "Una mano", pt: "Uma mão" },
  twoHanded: { en: "Two-Handed", es: "Dos manos", pt: "Duas mãos" },
  itemBaseThresholds: { en: "Base thresholds", es: "Umbrales base", pt: "Limiares base" },
  itemBaseScore: { en: "Base score", es: "Puntuación base", pt: "Pontuação base" },
  hitPointsShort: { en: "HP", es: "PV", pt: "PV" },
  tabCardsShort: { en: "Cards", es: "Cartas", pt: "Cartas" },
  tabAction: { en: "Action", es: "Acción", pt: "Ação" },
  tabMore: { en: "More", es: "Más", pt: "Mais" },
  moreKind: { en: "Section", es: "Sección", pt: "Seção" },
  characterState: { en: "Character state", es: "Estado del personaje", pt: "Estado do personagem" },
  resources: { en: "Resources", es: "Recursos", pt: "Recursos" },
  damageThresholds: { en: "Damage thresholds", es: "Umbrales de daño", pt: "Limiares de dano" },
  markHpCount: { en: "Mark {count} HP", es: "Marca {count} PV", pt: "Marque {count} PV" },
  countOfTotal: { en: "{label}: {value} of {total}", es: "{label}: {value} de {total}", pt: "{label}: {value} de {total}" },
  markHitPoint: { en: "Mark Hit Point", es: "Marcar Punto de Vida", pt: "Marcar Ponto de Vida" },
  clearHitPoint: { en: "Clear Hit Point", es: "Limpiar Punto de Vida", pt: "Limpar Ponto de Vida" },
  clearStressSlot: { en: "Clear Stress", es: "Limpiar Estrés", pt: "Limpar Estresse" },
  gainHope: { en: "Gain Hope", es: "Ganar Esperanza", pt: "Ganhar Esperança" },
  markArmorSlot: { en: "Mark Armor Slot", es: "Marcar Espacio de Armadura", pt: "Marcar Espaço de Armadura" },
  clearArmorSlot: { en: "Clear Armor Slot", es: "Limpiar Espacio de Armadura", pt: "Limpar Espaço de Armadura" },
  editCharacter: { en: "Edit character", es: "Editar personaje", pt: "Editar personagem" },
  notes: { en: "Description", es: "Descripción", pt: "Descrição" },
  narrativeBackground: { en: "Background", es: "Trasfondo", pt: "Histórico" },
  narrativeConnections: { en: "Connections", es: "Conexiones", pt: "Conexões" },
  narrativeFreeform: { en: "Freeform writing", es: "Escritura libre", pt: "Escrita livre" },
  narrativeOwnQuestion: { en: "Own question", es: "Pregunta propia", pt: "Pergunta própria" },
  narrativeEarlierClass: { en: "Earlier {class} prompt", es: "Pregunta anterior de {class}", pt: "Pergunta anterior de {class}" },
  narrativeEmpty: { en: "Nothing written yet.", es: "Aún no hay nada escrito.", pt: "Ainda não há nada escrito." },
  baseValue: { en: "Base value", es: "Valor base", pt: "Valor base" },
  activeModifiers: { en: "active modifiers", es: "modificadores activos", pt: "modificadores ativos" },
  noModifiers: { en: "No active modifiers", es: "Sin modificadores activos", pt: "Sem modificadores ativos" },
  beastformAttack: { en: "Beastform attack", es: "Ataque de forma animal", pt: "Ataque da forma animal" },
  weaponRestricted: { en: "Weapon attacks are unavailable while Beastform is active.", es: "Los ataques con armas no están disponibles durante la forma animal.", pt: "Ataques com armas ficam indisponíveis durante a forma animal." },
} satisfies Record<string, LocalizedText>;

export const statCopy: Partial<Record<PlayerStatKey, LocalizedText>> = {
  evasion: copy.evasion,
  armorScore: copy.armor,
  armorSlots: copy.armorSlots,
  attackRolls: { en: "Attack Rolls", es: "Tiradas de Ataque", pt: "Testes de Ataque" },
  spellcastRolls: { en: "Spellcast Rolls", es: "Tiradas de Conjuro", pt: "Testes de Conjuração" },
  damageRolls: { en: "Damage Rolls", es: "Tiradas de Daño", pt: "Rolagens de Dano" },
  physicalDamageRolls: { en: "Physical Damage Rolls", es: "Tiradas de Daño físico", pt: "Rolagens de Dano físico" },
  proficiency: copy.proficiency,
  majorThreshold: { en: "Major Threshold", es: "Umbral Mayor", pt: "Limiar Maior" },
  severeThreshold: { en: "Severe Threshold", es: "Umbral Severo", pt: "Limiar Severo" },
};

export const traitCopy: Record<
  Extract<PlayerStatKey, "agility" | "strength" | "finesse" | "instinct" | "presence" | "knowledge">,
  { label: LocalizedText; actions: LocalizedText }
> = {
  agility: {
    label: { en: "Agility", es: "Agilidad", pt: "Agilidade" },
    actions: { en: "Sprint · Leap · Maneuver", es: "Correr · Saltar · Maniobrar", pt: "Correr · Saltar · Manobrar" },
  },
  strength: {
    label: { en: "Strength", es: "Fuerza", pt: "Força" },
    actions: { en: "Lift · Smash · Grapple", es: "Levantar · Destrozar · Forcejear", pt: "Erguer · Esmagar · Agarrar" },
  },
  finesse: {
    label: { en: "Finesse", es: "Fineza", pt: "Finesse" },
    actions: { en: "Control · Hide · Tinker", es: "Controlar · Ocultarse · Manipular", pt: "Controlar · Esconder-se · Manipular" },
  },
  instinct: {
    label: { en: "Instinct", es: "Instinto", pt: "Instinto" },
    actions: { en: "Perceive · Sense · Navigate", es: "Percibir · Sentir · Orientarse", pt: "Perceber · Sentir · Navegar" },
  },
  presence: {
    label: { en: "Presence", es: "Presencia", pt: "Presença" },
    actions: { en: "Charm · Perform · Deceive", es: "Encantar · Actuar · Engañar", pt: "Encantar · Atuar · Enganar" },
  },
  knowledge: {
    label: { en: "Knowledge", es: "Conocimiento", pt: "Conhecimento" },
    actions: { en: "Recall · Analyze · Comprehend", es: "Recordar · Analizar · Comprender", pt: "Recordar · Analisar · Compreender" },
  },
};

export const domainCopy: Record<PlayerDomain, LocalizedText> = {
  Arcana: { en: "Arcana", es: "Arcana", pt: "Arcana" },
  Blade: { en: "Blade", es: "Filo", pt: "Lâmina" },
  Bone: { en: "Bone", es: "Hueso", pt: "Osso" },
  Codex: { en: "Codex", es: "Códice", pt: "Códice" },
  Grace: { en: "Grace", es: "Gracia", pt: "Graça" },
  Midnight: { en: "Midnight", es: "Medianoche", pt: "Meia-noite" },
  Sage: { en: "Sage", es: "Sabio", pt: "Sábio" },
  Splendor: { en: "Splendor", es: "Esplendor", pt: "Esplendor" },
  Valor: { en: "Valor", es: "Valor", pt: "Valor" },
};

export const rangeCopy = {
  Melee: { en: "Melee", es: "Cuerpo a cuerpo", pt: "Corpo a corpo" },
  "Very Close": { en: "Very Close", es: "Muy cerca", pt: "Muito perto" },
  Close: { en: "Close", es: "Cerca", pt: "Perto" },
  Far: { en: "Far", es: "Lejos", pt: "Longe" },
  "Very Far": { en: "Very Far", es: "Muy lejos", pt: "Muito longe" },
} satisfies Record<string, LocalizedText>;

export const damageTypeCopy = {
  Physical: { en: "Physical", es: "Físico", pt: "Físico" },
  Magical: { en: "Magical", es: "Mágico", pt: "Mágico" },
  "Physical & Magical": { en: "Physical & Magical", es: "Físico y mágico", pt: "Físico e mágico" },
} satisfies Record<string, LocalizedText>;

export const traitKeys = [
  "agility",
  "strength",
  "finesse",
  "instinct",
  "presence",
  "knowledge",
] as const;

/** Short labels of the guided Description, for the Sheet's Details tab. */
export const descriptionLabelCopy: Record<
  PlayerCharacterDescriptionDetailKey,
  LocalizedText
> = {
  clothes: { en: "Clothes", es: "Ropa", pt: "Roupas" },
  eyes: { en: "Eyes", es: "Ojos", pt: "Olhos" },
  body: { en: "Body", es: "Cuerpo", pt: "Corpo" },
  color: { en: "Color", es: "Color", pt: "Cor" },
  attitude: { en: "Attitude", es: "Actitud", pt: "Atitude" },
};

/** Guided Description prompt stems, shared by the Builder and the Sheet. */
export const descriptionPromptCopy: Record<
  PlayerCharacterDescriptionDetailKey,
  LocalizedText
> = {
  clothes: { en: "Clothes that are", es: "Ropa que es", pt: "Roupas que são" },
  eyes: { en: "Eyes like", es: "Ojos como", pt: "Olhos como" },
  body: { en: "Body that's", es: "Cuerpo que es", pt: "Corpo que é" },
  color: { en: "The color of", es: "Del color de", pt: "Da cor de" },
  attitude: { en: "Attitude like", es: "Actitud como la de", pt: "Atitude como a de" },
};
