import type { Language, LocalizedText } from "@/lib/i18n-core";
import type { AdvancementKind } from "@/lib/character-creation-catalog";
import type { AdvancementUnavailableReason } from "@/lib/player-character-assessment";

const text = (en: string, es: string, pt: string): LocalizedText => ({
  en,
  es,
  pt,
});
export const levelUpCopy = {
  cardAlreadyOwned: { en: "already acquired", es: "ya adquirida", pt: "já adquirida" },
  traitOptionMarked: { en: "already marked in this Tier", es: "ya marcado en este Tier", pt: "já marcado neste Tier" },
  currentLevel: text(
    "Character's current Level",
    "Nivel actual del personaje",
    "Nível atual do personagem",
  ),
  editingLevel: text("Editing", "Editando", "Editando"),
  totals: text(
    "Marks used across Tiers",
    "Casillas usadas entre Tiers",
    "Marcas usadas entre Tiers",
  ),
  totalsHelp: text(
    "Counts every Tier through Tier {tier}. Unused marks from an earlier Tier stay available.",
    "Cuenta todos los Tiers hasta el Tier {tier}. Las casillas sin usar de un Tier anterior siguen disponibles.",
    "Conta todos os Tiers até o Tier {tier}. As marcas não usadas de um Tier anterior continuam disponíveis.",
  ),
  grantHeading: text(
    "Cards granted by features",
    "Cartas otorgadas por rasgos",
    "Cartas concedidas por características",
  ),
  grantHelp: text(
    "This feature grants one extra Domain Card of your Level or lower from a Domain you have access to. It uses no Advancement and does not replace this Level's Domain Card.",
    "Este rasgo otorga una Carta de Dominio adicional de tu nivel o inferior, de un Dominio al que tengas acceso. No gasta ninguna Mejora ni reemplaza la Carta de Dominio de este nivel.",
    "Esta característica concede uma Carta de Domínio adicional do seu nível ou inferior, de um Domínio ao qual você tenha acesso. Não gasta nenhum Avanço nem substitui a Carta de Domínio deste nível.",
  ),
  grantPending: text("Pending", "Pendiente", "Pendente"),
  grantComplete: text("Chosen", "Elegida", "Escolhida"),
  grantInvalid: text("Needs correction", "Requiere corrección", "Requer correção"),
  grantInvalidHelp: text(
    "This card is no longer eligible for the Level where the feature was gained. Choose another card or deselect it.",
    "Esta carta ya no es elegible para el nivel en que se obtuvo el rasgo. Elige otra carta o deselecciónala.",
    "Esta carta não é mais elegível para o nível em que a característica foi obtida. Escolha outra carta ou desmarque-a.",
  ),
  grantSelect: text("Select card for", "Elegir carta para", "Escolher carta para"),
  grantRejected: text(
    "That card cannot be taken with this feature at this Level.",
    "Esa carta no puede tomarse con este rasgo en este nivel.",
    "Essa carta não pode ser escolhida com esta característica neste nível.",
  ),
  grantAlreadyOwned: text(
    "You already own that card.",
    "Ya tienes esa carta.",
    "Você já possui essa carta.",
  ),
  grantLoadoutFull: text(
    "Your Loadout is full. Choose a card to move to the Vault, or place this one in the Vault.",
    "Tu Equipamiento está lleno. Elige una carta para pasar a la Bóveda o coloca esta en la Bóveda.",
    "Seu Loadout está cheio. Escolha uma carta para mover ao Cofre ou coloque esta no Cofre.",
  ),
  domainCardAboveTierCap: text(
    "That card is above this option's limit: the Tier 2 option takes cards up to Level 4 and the Tier 3 option up to Level 7. Use a later Tier's option for it.",
    "Esa carta supera el límite de esta opción: la de Tier 2 admite cartas hasta nivel 4 y la de Tier 3 hasta nivel 7. Usa la opción de un Tier posterior.",
    "Essa carta ultrapassa o limite desta opção: a de Tier 2 aceita cartas até o nível 4 e a de Tier 3 até o nível 7. Use a opção de um Tier posterior.",
  ),
  capacityRejected: text(
    "Hit Points and Stress cannot go above 12, so this Advancement would have no effect.",
    "Los Puntos de Vida y el Estrés no pueden superar 12, así que esta Mejora no tendría efecto.",
    "Os Pontos de Vida e o Estresse não podem passar de 12, então este Avanço não teria efeito.",
  ),
  experienceNotYetAcquired: text(
    "Only Experiences you already had at this Level can be improved here.",
    "Aquí solo pueden mejorarse Experiencias que ya tenías en este nivel.",
    "Aqui só podem ser melhoradas Experiências que você já tinha neste nível.",
  ),
  traitAlreadyMarked: text(
    "One of those Traits was already increased in this Tier. Marks clear at Levels 5 and 8.",
    "Uno de esos Atributos ya se aumentó en este Tier. Las marcas se limpian en los niveles 5 y 8.",
    "Um desses Traços já foi aumentado neste Tier. As marcas são limpas nos níveis 5 e 8.",
  ),
  addAnother: text("Add another", "Añadir otra", "Adicionar outra"),
  deselect: text("Deselect", "Deseleccionar", "Desmarcar"),
  chooseOption: text(
    "Choose an Advancement",
    "Elige una Mejora",
    "Escolha um Avanço",
  ),
  intro: text(
    "The party levels up together at a narrative milestone chosen by the GM, usually about every three sessions. Tier 1: Level 1 · Tier 2: Levels 2–4 · Tier 3: Levels 5–7 · Tier 4: Levels 8–10.",
    "El grupo sube de nivel junto cuando el MJ decide que ha alcanzado un hito narrativo, normalmente cada tres sesiones. Tier 1: nivel 1 · Tier 2: niveles 2–4 · Tier 3: niveles 5–7 · Tier 4: niveles 8–10.",
    "O grupo sobe de nível junto em um marco narrativo escolhido pelo MJ, geralmente a cada três sessões. Tier 1: nível 1 · Tier 2: níveis 2–4 · Tier 3: níveis 5–7 · Tier 4: níveis 8–10.",
  ),
  achievement: text(
    "1 · New Experience",
    "1 · Nueva Experiencia",
    "1 · Nova Experiência",
  ),
  achievementHelp: text(
    "Write a new Experience at +2. Use the examples as inspiration for your own words.",
    "Escribe una nueva Experiencia con +2. Usa los ejemplos como inspiración para tus propias palabras.",
    "Escreva uma nova Experiência com +2. Use os exemplos como inspiração para suas próprias palavras.",
  ),
  advancements: text("2 · Advancements", "2 · Mejoras", "2 · Avanços"),
  advancementConfirmed: text(
    "Advancement confirmed",
    "Mejora confirmada",
    "Avanço confirmado",
  ),
  advancementHelp: text(
    "Choose two Advancements from this Tier or an earlier Tier with marks remaining. Proficiency and Multiclass each use both slots.",
    "Elige dos Mejoras de este Tier o de uno anterior con espacios disponibles. Competencia y Multiclase usan ambos espacios.",
    "Escolha dois Avanços deste Tier ou de um anterior com espaços disponíveis. Proficiência e Multiclasse usam ambos os espaços.",
  ),
  automatic: text(
    "3 · Automatic gains",
    "3 · Beneficios automáticos",
    "3 · Benefícios automáticos",
  ),
  automaticHelp: text(
    "Already included in your sheet; these gains do not count as choices.",
    "Ya incluidos en tu ficha; estos beneficios no cuentan como elecciones.",
    "Já incluídos na sua ficha; estes benefícios não contam como escolhas.",
  ),
  thresholds: text(
    "All damage thresholds +1",
    "Todos los umbrales de daño +1",
    "Todos os limiares de dano +1",
  ),
  proficiency: text("Proficiency +1", "Competencia +1", "Proficiência +1"),
  traits: text(
    "Clear marked Traits",
    "Limpia las marcas de Atributos",
    "Limpe as marcas de Traços",
  ),
  domain: text(
    "4 · Domain Cards",
    "4 · Cartas de Dominio",
    "4 · Cartas de Domínio",
  ),
  domainHelp: text(
    "Acquire one card at your Level or lower from an available domain. It joins your Loadout, or the Vault when the Loadout is full; rearrange them any time below.",
    "Adquiere una carta de tu nivel o inferior de un Dominio disponible. Entra a tu Equipamiento, o a la Bóveda si el Equipamiento está lleno; reorganízalas cuando quieras aquí abajo.",
    "Adquira uma carta do seu nível ou inferior de um Domínio disponível. Ela entra no seu Loadout, ou no Cofre se o Loadout estiver cheio; reorganize quando quiser logo abaixo.",
  ),
  companionExperience: text(
    "Companion · New Experience",
    "Compañero · Nueva Experiencia",
    "Companheiro · Nova Experiência",
  ),
  companionExperienceHelp: text(
    "Whenever you gain a new Experience, your Companion gains one at +2 too.",
    "Siempre que ganas una nueva Experiencia, tu compañero también gana una con +2.",
    "Sempre que você ganha uma nova Experiência, seu companheiro também ganha uma com +2.",
  ),
  companionJoined: text(
    "Your Companion joins you at this Level. Complete its details in the Companion section; it starts training at Level {level}.",
    "Tu compañero se une a ti en este nivel. Completa sus datos en la sección Compañero; empieza a entrenar en el nivel {level}.",
    "Seu companheiro se junta a você neste nível. Complete os dados dele na seção Companheiro; ele começa a treinar no nível {level}.",
  ),
  training: text(
    "Companion · Training",
    "Compañero · Entrenamiento",
    "Companheiro · Treinamento",
  ),
  trainingHelp: text(
    "Choose one option per Level gained. Expert Training adds one choice and Advanced Training adds two at the Level where you acquire them. Training stays editable on the Character Sheet.",
    "Elige una opción por nivel ganado. Entrenamiento experto añade una elección y Entrenamiento avanzado añade dos en el nivel en que los adquieres. Puedes corregir el entrenamiento en la ficha.",
    "Escolha uma opção por nível ganho. Treinamento especializado adiciona uma escolha e Treinamento avançado adiciona duas no nível em que são adquiridos. Você pode corrigir o treinamento na ficha.",
  ),
  inUse: text(
    "Remove the Intelligent training targeting this Experience before clearing it.",
    "Quita el entrenamiento Inteligente que usa esta Experiencia antes de borrarla.",
    "Remova o treinamento Inteligente que usa esta Experiência antes de apagá-la.",
  ),
  add: text("Select", "Elegir", "Escolher"),
  remove: text("Remove", "Quitar", "Remover"),
  target: text(
    "Intelligent · Experience",
    "Inteligente · Experiencia",
    "Inteligente · Experiência",
  ),
  branch: text("Vicious · Improvement", "Feroz · Mejora", "Feroz · Melhoria"),
  damage: text("Damage die", "Dado de daño", "Dado de dano"),
  range: text("Range", "Alcance", "Alcance"),
  remaining: text(
    "{count} choices remaining",
    "{count} elecciones disponibles",
    "{count} escolhas disponíveis",
  ),
};
export const advancementCopy: Record<
  AdvancementKind,
  { name: LocalizedText; description: LocalizedText }
> = {
  traits: {
    name: text("Increase Traits", "Aumentar Atributos", "Aumentar Traços"),
    description: text(
      "Gain +1 to two unmarked Traits and mark them.",
      "Gana +1 en dos Atributos sin marcar y márcalos.",
      "Ganhe +1 em dois Traços não marcados e marque-os.",
    ),
  },
  hitPoints: {
    name: text(
      "Gain a Hit Point slot",
      "Ganar un espacio de Puntos de vida",
      "Ganhar um espaço de Pontos de vida",
    ),
    description: text(
      "Permanently gain one Hit Point slot.",
      "Gana permanentemente un espacio de Puntos de vida.",
      "Ganhe permanentemente um espaço de Pontos de vida.",
    ),
  },
  stress: {
    name: text(
      "Gain a Stress slot",
      "Ganar un espacio de Estrés",
      "Ganhar um espaço de Estresse",
    ),
    description: text(
      "Permanently gain one Stress slot.",
      "Gana permanentemente un espacio de Estrés.",
      "Ganhe permanentemente um espaço de Estresse.",
    ),
  },
  experiences: {
    name: text(
      "Increase Experiences",
      "Aumentar Experiencias",
      "Aumentar Experiências",
    ),
    description: text(
      "Permanently gain +1 to two Experiences.",
      "Gana permanentemente +1 en dos Experiencias.",
      "Ganhe permanentemente +1 em duas Experiências.",
    ),
  },
  domainCard: {
    name: text(
      "Additional Domain Card",
      "Carta de Dominio adicional",
      "Carta de Domínio adicional",
    ),
    description: text(
      "Choose an additional card at your Level or lower from an available domain. The Tier 2 option also stops at Level 4 and the Tier 3 option at Level 7. Multiclass domain cards are capped at half your Level, rounded up.",
      "Elige una carta adicional de tu nivel o inferior de un Dominio disponible. Además, la opción de Tier 2 llega hasta nivel 4 y la de Tier 3 hasta nivel 7. Las del Dominio de Multiclase se limitan a la mitad de tu nivel, redondeada hacia arriba.",
      "Escolha uma carta adicional do seu nível ou inferior de um Domínio disponível. Além disso, a opção de Tier 2 vai até o nível 4 e a de Tier 3 até o nível 7. Cartas do Domínio de Multiclasse se limitam à metade do seu nível, arredondada para cima.",
    ),
  },
  evasion: {
    name: text("Increase Evasion", "Aumentar Evasión", "Aumentar Evasão"),
    description: text(
      "Permanently gain +1 Evasion.",
      "Gana permanentemente +1 de Evasión.",
      "Ganhe permanentemente +1 de Evasão.",
    ),
  },
  subclass: {
    name: text("Upgrade Subclass", "Mejorar Subclase", "Melhorar Subclasse"),
    description: text(
      "Take your next Subclass card, then cross out this Tier’s Multiclass option.",
      "Toma la siguiente carta de tu Subclase y tacha la opción de Multiclase de este Tier.",
      "Pegue a próxima carta da sua Subclasse e risque a opção de Multiclasse deste Tier.",
    ),
  },
  proficiency: {
    name: text(
      "Increase Proficiency",
      "Aumentar Competencia",
      "Aumentar Proficiência",
    ),
    description: text(
      "Gain +1 Proficiency. Uses both Advancement slots.",
      "Gana +1 de Competencia. Usa ambos espacios de Mejora.",
      "Ganhe +1 de Proficiência. Usa ambos os espaços de Avanço.",
    ),
  },
  multiclass: {
    name: text("Multiclass", "Multiclase", "Multiclasse"),
    description: text(
      "Gain another Class feature, one of its domains, and a Foundation. Uses both slots; excludes this Tier’s Subclass upgrade and all other Multiclass options.",
      "Gana el rasgo de otra Clase, uno de sus Dominios y una carta de Fundación. Usa ambos espacios; excluye la mejora de Subclase de este Tier y las demás opciones de Multiclase.",
      "Ganhe a característica de outra Classe, um de seus Domínios e uma carta de Fundação. Usa ambos os espaços; exclui a melhoria de Subclasse deste Tier e as demais opções de Multiclasse.",
    ),
  },
};
export const unavailableCopy: Record<
  AdvancementUnavailableReason,
  LocalizedText
> = {
  capacity: text(
    "Already at the maximum of 12.",
    "Ya está en el máximo de 12.",
    "Já está no máximo de 12.",
  ),
  limit: text(
    "This Tier’s limit is reached.",
    "Se alcanzó el límite de este Tier.",
    "O limite deste Tier foi atingido.",
  ),
  slots: text(
    "Not enough slots: this choice needs both slots, or both are already used.",
    "No hay suficientes espacios: esta elección necesita ambos, o ambos están ocupados.",
    "Não há espaços suficientes: esta escolha exige ambos, ou ambos já estão ocupados.",
  ),
  excluded: text(
    "Excluded by the Subclass or Multiclass choice in this Tier.",
    "Excluido por la elección de Subclase o Multiclase de este Tier.",
    "Excluído pela escolha de Subclasse ou Multiclasse deste Tier.",
  ),
  "multiclass-taken": text(
    "Multiclass has already been taken.",
    "Ya elegiste Multiclase.",
    "Multiclasse já foi escolhida.",
  ),
  level: text(
    "Available starting at Level 5.",
    "Disponible a partir del nivel 5.",
    "Disponível a partir do nível 5.",
  ),
};
export const companionExamples = text(
  "Bold Distraction · Expert Climber · Fetch · Friendly · Guardian of the Forest · Horrifying · Intimidating · Loyal Until the End · Navigation · Nimble · Nobody Left Behind · On High Alert · Protective · Royal Companion · Scout · Service Animal · Trusted Mount · Vigilant · We Always Find Them · You Can't Hit What You Can't Find",
  "Distracción audaz · Escalador experto · Traer objetos · Amistoso · Guardián del bosque · Aterrador · Intimidante · Leal hasta el final · Orientación · Ágil · Nadie se queda atrás · En alerta máxima · Protector · Compañero real · Explorador · Animal de asistencia · Montura de confianza · Vigilante · Siempre los encontramos · No puedes golpear lo que no puedes encontrar",
  "Distração ousada · Escalador experiente · Buscar objetos · Amigável · Guardião da floresta · Aterrorizante · Intimidador · Leal até o fim · Navegação · Ágil · Ninguém fica para trás · Em alerta máximo · Protetor · Companheiro real · Batedor · Animal de assistência · Montaria de confiança · Vigilante · Sempre os encontramos · Você não pode acertar o que não consegue encontrar",
);
export const levelUpGuide: LocalizedText = {
  en: `${levelUpCopy.intro.en}\n\n## 1. Tier Achievements\nAt Levels 2, 5, and 8, gain a new Experience at +2 and permanently increase Proficiency by 1. At Levels 5 and 8, also clear marked Traits.\n\n## 2. Advancements\nChoose two options with unmarked slots from your Tier or below. Mark a slot when you choose an option; options with multiple marks can be taken more than once.\n\n${Object.values(
    advancementCopy,
  )
    .map((item) => `- **${item.name.en}:** ${item.description.en}`)
    .join(
      "\n",
    )}\n\n## 3. Damage Thresholds\nIncrease every damage threshold by 1. The sheet applies this automatically.\n\n## 4. Domain Cards\nAcquire a card at your Level or lower from a Class domain. Add it to your Loadout or Vault. If your Loadout is full, move a card to the Vault first. You may also exchange a previously acquired card for a different card of the same Level or lower; use the existing card choice to correct it.\n\n## Multiclassing\nStarting at Level 5, gain another Class’s feature, one domain, and a Subclass Foundation. Cards from that domain are limited to half your current Level, rounded up. If your Foundations name different Spellcast traits, choose which one to use for each Spellcast Roll.`,
  es: `${levelUpCopy.intro.es}\n\n## 1. Logros de Tier\nEn los niveles 2, 5 y 8, gana una nueva Experiencia con +2 y aumenta permanentemente la Competencia en 1. En los niveles 5 y 8, limpia también las marcas de Atributos.\n\n## 2. Mejoras\nElige dos opciones con espacios sin marcar de tu Tier o de uno anterior. Marca un espacio al elegir; las opciones con varios espacios pueden elegirse más de una vez.\n\n${Object.values(
    advancementCopy,
  )
    .map((item) => `- **${item.name.es}:** ${item.description.es}`)
    .join(
      "\n",
    )}\n\n## 3. Umbrales de daño\nAumenta todos los umbrales de daño en 1. La ficha lo aplica automáticamente.\n\n## 4. Cartas de Dominio\nAdquiere una carta de tu nivel o inferior de un Dominio de tu Clase. Añádela al Equipamiento o a la Bóveda. Si el Equipamiento está lleno, mueve primero otra carta a la Bóveda. También puedes cambiar una carta adquirida por otra del mismo nivel o inferior; usa la elección existente para corregirla.\n\n## Multiclase\nA partir del nivel 5, gana el rasgo de otra Clase, un Dominio y una carta de Fundación de Subclase. Las cartas de ese Dominio se limitan a la mitad de tu nivel actual, redondeada hacia arriba. Si tus Fundaciones indican distintos Atributos de Conjuro, elige cuál usar en cada tirada de conjuro.`,
  pt: `${levelUpCopy.intro.pt}\n\n## 1. Conquistas de Tier\nNos níveis 2, 5 e 8, ganhe uma nova Experiência com +2 e aumente permanentemente a Proficiência em 1. Nos níveis 5 e 8, limpe também as marcas de Traços.\n\n## 2. Avanços\nEscolha duas opções com espaços não marcados do seu Tier ou de um anterior. Marque um espaço ao escolher; opções com vários espaços podem ser escolhidas mais de uma vez.\n\n${Object.values(
    advancementCopy,
  )
    .map((item) => `- **${item.name.pt}:** ${item.description.pt}`)
    .join(
      "\n",
    )}\n\n## 3. Limiares de dano\nAumente todos os limiares de dano em 1. A ficha aplica isso automaticamente.\n\n## 4. Cartas de Domínio\nAdquira uma carta do seu nível ou inferior de um Domínio da sua Classe. Adicione-a ao Loadout ou ao Cofre. Se o Loadout estiver cheio, mova outra carta para o Cofre primeiro. Você também pode trocar uma carta adquirida por outra do mesmo nível ou inferior; use a escolha existente para corrigi-la.\n\n## Multiclasse\nA partir do nível 5, ganhe a característica de outra Classe, um Domínio e uma carta de Fundação de Subclasse. As cartas desse Domínio se limitam à metade do seu nível atual, arredondada para cima. Se suas Fundações indicarem Traços de Conjuração diferentes, escolha qual usar em cada teste de conjuração.`,
};

export const trainingCopy = {
  intelligent: {
    name: text("Intelligent", "Inteligente", "Inteligente"),
    description: text(
      "Your companion gains a permanent +1 bonus to a Companion Experience of your choice.",
      "Tu compañero gana un bonificador permanente de +1 a una Experiencia del compañero que elijas.",
      "Seu companheiro ganha um bônus permanente de +1 em uma Experiência do companheiro que você escolher.",
    ),
  },
  "light-in-the-dark": {
    name: text("Light in the Dark", "Luz en la oscuridad", "Luz na escuridão"),
    description: text(
      "Use this as an additional Hope slot your character can mark.",
      "Úsalo como un espacio de Esperanza adicional que tu personaje puede marcar.",
      "Use isto como um espaço adicional de Esperança que seu personagem pode marcar.",
    ),
  },
  "creature-comfort": {
    name: text("Creature Comfort", "Consuelo animal", "Conforto animal"),
    description: text(
      "Once per rest, when you take time during a quiet moment to give your companion love and attention, you can gain a Hope or you can both clear a Stress.",
      "Una vez por descanso, cuando dediques un momento tranquilo a darle cariño y atención a tu compañero, puedes ganar una Esperanza o ambos pueden limpiar un Estrés.",
      "Uma vez por descanso, ao dedicar um momento tranquilo para dar carinho e atenção ao seu companheiro, você pode ganhar uma Esperança ou ambos podem limpar um Estresse.",
    ),
  },
  armored: {
    name: text("Armored", "Blindado", "Blindado"),
    description: text(
      "When your companion takes damage, you can mark one of your Armor Slots instead of marking one of their Stress.",
      "Cuando tu compañero recibe daño, puedes marcar uno de tus Espacios de armadura en vez de marcar uno de sus Estrés.",
      "Quando seu companheiro recebe dano, você pode marcar um dos seus Espaços de armadura em vez de marcar um Estresse dele.",
    ),
  },
  vicious: {
    name: text("Vicious", "Feroz", "Feroz"),
    description: text(
      "Increase your companion’s damage dice or range by one step (d6 to d8, Close to Far, etc.).",
      "Aumenta los dados de daño o el alcance de tu compañero en un paso (d6 a d8, Cerca a Lejos, etc.).",
      "Aumente os dados de dano ou o alcance do seu companheiro em um passo (d6 para d8, Perto para Longe etc.).",
    ),
  },
  resilient: {
    name: text("Resilient", "Resiliente", "Resiliente"),
    description: text(
      "Your companion gains an additional Stress slot.",
      "Tu compañero gana un espacio de Estrés adicional.",
      "Seu companheiro ganha um espaço adicional de Estresse.",
    ),
  },
  bonded: {
    name: text("Bonded", "Vinculado", "Vinculado"),
    description: text(
      "When you mark your last Hit Point, your companion rushes to your side to comfort you. Roll a number of d6s equal to the unmarked Stress slots they have and mark them. If any roll a 6, your companion helps you up. Clear your last Hit Point and return to the scene.",
      "Cuando marcas tu último Punto de Vida, tu compañero corre a tu lado para reconfortarte. Tira tantos d6 como espacios de Estrés sin marcar tenga y márcalos. Si alguno obtiene un 6, tu compañero te ayuda a levantarte. Limpia tu último Punto de Vida y vuelve a la escena.",
      "Quando você marca seu último Ponto de Vida, seu companheiro corre para confortar você. Role um número de d6 igual aos espaços de Estresse não marcados dele e marque-os. Se algum resultado for 6, seu companheiro ajuda você a se levantar. Limpe seu último Ponto de Vida e volte à cena.",
    ),
  },
  aware: {
    name: text("Aware", "Alerta", "Alerta"),
    description: text(
      "Your companion gains a permanent +2 bonus to their Evasion.",
      "Tu compañero gana un bonificador permanente de +2 a su Evasión.",
      "Seu companheiro ganha um bônus permanente de +2 em sua Evasão.",
    ),
  },
};

/** Localized explanations for rule rejections the player can act on. */
const ruleErrorCopy: Record<string, LocalizedText> = {
  "capacity-limit": levelUpCopy.capacityRejected,
  "domain-card-above-tier-cap": levelUpCopy.domainCardAboveTierCap,
  "experience-not-yet-acquired": levelUpCopy.experienceNotYetAcquired,
  "trait-already-marked-in-tier": levelUpCopy.traitAlreadyMarked,
  "domain-card-already-owned": levelUpCopy.grantAlreadyOwned,
  "loadout-exchange-required": levelUpCopy.grantLoadoutFull,
};

/** A known rule rejection in the active language; other errors keep their code. */
export function describeRuleError(error: unknown, language: Language): string {
  const code = error instanceof Error ? error.message : String(error);
  const copy = ruleErrorCopy[code];
  return copy ? copy[language] : code;
}
