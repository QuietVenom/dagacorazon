import type { LocalizedText } from "@/lib/i18n-core";
import type { RangerCompanionTrainingId } from "@/lib/ranger-companion";

const text = (en: string, es: string, pt: string): LocalizedText => ({ en, es, pt });

/** The name and the official text of each Companion training. */
export const trainingCopy: Record<
  RangerCompanionTrainingId,
  { name: LocalizedText; description: LocalizedText }
> = {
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
