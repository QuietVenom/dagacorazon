import type { Language, LocalizedText } from "@/lib/i18n-core";

/**
 * On-demand "Rules & guidance" content for Description-adjacent narrative
 * steps. Mechanics and the example list are taken from the repository English
 * SRD v1.0 (02-character-creation, steps 6, 7 and 9). Nothing here is a
 * selectable preset or a validation rule.
 */

interface ExperienceExampleGroup {
  label: LocalizedText;
  examples: Record<Language, readonly string[]>;
}

/** Official v1.0 SRD "Example Experiences", in SRD order. */
export const experienceExampleGroups: readonly ExperienceExampleGroup[] = [
  {
    label: { en: "Backgrounds", es: "Trasfondos", pt: "Históricos" },
    examples: {
      en: ["Assassin", "Blacksmith", "Bodyguard", "Bounty Hunter", "Chef to the Royal Family", "Circus Performer", "Con Artist", "Fallen Monarch", "Field Medic", "High Priestess", "Merchant", "Noble", "Pirate", "Politician", "Runaway", "Scholar", "Sellsword", "Soldier", "Storyteller", "Thief", "World Traveler"],
      es: ["Asesino", "Herrero", "Guardaespaldas", "Cazarrecompensas", "Chef de la familia real", "Artista de circo", "Estafador", "Monarca caído", "Médico de campaña", "Suma sacerdotisa", "Mercader", "Noble", "Pirata", "Político", "Fugitivo", "Erudito", "Mercenario", "Soldado", "Cuentacuentos", "Ladrón", "Trotamundos"],
      pt: ["Assassino", "Ferreiro", "Guarda-costas", "Caçador de recompensas", "Chef da família real", "Artista de circo", "Vigarista", "Monarca caído", "Médico de campanha", "Suma sacerdotisa", "Mercador", "Nobre", "Pirata", "Político", "Fugitivo", "Erudito", "Mercenário", "Soldado", "Contador de histórias", "Ladrão", "Viajante do mundo"],
    },
  },
  {
    label: { en: "Characteristics", es: "Características", pt: "Características" },
    examples: {
      en: ["Affable", "Battle-Hardened", "Bookworm", "Charming", "Cowardly", "Friend to All", "Helpful", "Intimidating Presence", "Leader", "Lone Wolf", "Loyal", "Observant", "Prankster", "Silver Tongue", "Sticky Fingers", "Stubborn to a Fault", "Survivor", "Young and Naive"],
      es: ["Afable", "Curtido en batalla", "Ratón de biblioteca", "Encantador", "Cobarde", "Amigo de todos", "Servicial", "Presencia intimidante", "Líder", "Lobo solitario", "Leal", "Observador", "Bromista", "Pico de oro", "Dedos largos", "Terco hasta la médula", "Superviviente", "Joven e ingenuo"],
      pt: ["Afável", "Calejado em batalha", "Rato de biblioteca", "Encantador", "Covarde", "Amigo de todos", "Prestativo", "Presença intimidadora", "Líder", "Lobo solitário", "Leal", "Observador", "Brincalhão", "Lábia de prata", "Mãos leves", "Teimoso até o fim", "Sobrevivente", "Jovem e ingênuo"],
    },
  },
  {
    label: { en: "Specialties", es: "Especialidades", pt: "Especialidades" },
    examples: {
      en: ["Acrobat", "Gambler", "Healer", "Inventor", "Magical Historian", "Mapmaker", "Master of Disguise", "Navigator", "Sharpshooter", "Survivalist", "Swashbuckler", "Tactician"],
      es: ["Acróbata", "Apostador", "Sanador", "Inventor", "Historiador de la magia", "Cartógrafo", "Maestro del disfraz", "Navegante", "Tirador de élite", "Experto en supervivencia", "Espadachín", "Estratega"],
      pt: ["Acrobata", "Apostador", "Curandeiro", "Inventor", "Historiador da magia", "Cartógrafo", "Mestre do disfarce", "Navegador", "Atirador de elite", "Especialista em sobrevivência", "Espadachim", "Estrategista"],
    },
  },
  {
    label: { en: "Skills", es: "Habilidades", pt: "Habilidades" },
    examples: {
      en: ["Animal Whisperer", "Barter", "Deadly Aim", "Fast Learner", "Incredible Strength", "Liar", "Light Feet", "Negotiator", "Photographic Memory", "Quick Hands", "Repair", "Scavenger", "Tracker"],
      es: ["Susurrador de animales", "Regateo", "Puntería letal", "Aprende rápido", "Fuerza increíble", "Mentiroso", "Pies ligeros", "Negociador", "Memoria fotográfica", "Manos rápidas", "Reparar", "Rebuscador", "Rastreador"],
      pt: ["Encantador de animais", "Barganha", "Mira mortal", "Aprende rápido", "Força incrível", "Mentiroso", "Pés leves", "Negociador", "Memória fotográfica", "Mãos rápidas", "Consertar", "Catador", "Rastreador"],
    },
  },
  {
    label: { en: "Phrases", es: "Frases", pt: "Frases" },
    examples: {
      en: ["Catch Me If You Can", "Fake It Till You Make It", "First Time's the Charm", "Hold the Line", "I Won't Let You Down", "I'll Catch You", "I've Got Your Back", "Knowledge Is Power", "Nature's Friend", "Never Again", "No One Left Behind", "Pick on Someone Your Own Size", "The Show Must Go On", "This Is Not a Negotiation", "Wolf in Sheep's Clothing"],
      es: ["Atrápame si puedes", "Finge hasta que lo consigas", "A la primera va la vencida", "Mantengan la línea", "No te fallaré", "Yo te atrapo", "Te cubro las espaldas", "El conocimiento es poder", "Amigo de la naturaleza", "Nunca más", "Nadie se queda atrás", "Métete con alguien de tu tamaño", "El espectáculo debe continuar", "Esto no es una negociación", "Lobo con piel de cordero"],
      pt: ["Pegue-me se for capaz", "Finja até conseguir", "De primeira dá certo", "Mantenham a linha", "Não vou decepcionar você", "Eu seguro você", "Eu cubro sua retaguarda", "Conhecimento é poder", "Amigo da natureza", "Nunca mais", "Ninguém fica para trás", "Mexa com alguém do seu tamanho", "O show tem que continuar", "Isto não é uma negociação", "Lobo em pele de cordeiro"],
    },
  },
];

const exampleList = (language: Language) =>
  experienceExampleGroups
    .map(
      (group) =>
        `- **${group.label[language]}:** ${group.examples[language].join(", ")}`,
    )
    .join("\n");

export const backgroundGuide: LocalizedText = {
  en: `### What a Background is

Develop your character's past by answering the Background questions of your Class. **Modify or replace any question** that doesn't fit the character you want to play.

### No mechanical effect

Your Background has no explicit mechanical effect, but it greatly shapes the character you'll play and the prep your GM will do. Nothing you write here grants an ability, a modifier, or a roll.

### Keep adjusting

Throughout character creation you can revisit earlier choices so they better reflect this Background as your character takes shape.

### Leaving it open is fine

Every answer is optional. If you wish, leave your character's past more ambiguous for now and discover their backstory through play.

### In this Builder

Each question has its own optional answer. You can write your own question in place of a suggested one, and add freeform writing below. Answers written for an earlier Class are kept until you remove them.`,
  es: `### Qué es un Trasfondo

Desarrolla el pasado de tu personaje respondiendo las preguntas de Trasfondo de tu Clase. **Modifica o reemplaza cualquier pregunta** que no encaje con el personaje que quieres interpretar.

### Sin efecto mecánico

Tu Trasfondo no tiene un efecto mecánico explícito, pero influye mucho en el personaje que interpretarás y en la preparación de tu GM. Nada de lo que escribas aquí otorga una habilidad, un modificador ni una tirada.

### Sigue ajustando

Durante toda la creación del personaje puedes revisar elecciones anteriores para que reflejen mejor este Trasfondo a medida que tu personaje toma forma.

### Dejarlo abierto está bien

Todas las respuestas son opcionales. Si lo prefieres, deja el pasado de tu personaje más ambiguo por ahora y descubre su historia durante la partida.

### En este Creador

Cada pregunta tiene su propia respuesta opcional. Puedes escribir tu propia pregunta en lugar de una sugerida y añadir escritura libre debajo. Las respuestas escritas para una Clase anterior se conservan hasta que las quites.`,
  pt: `### O que é um Histórico

Desenvolva o passado do seu personagem respondendo às perguntas de Histórico da sua Classe. **Modifique ou substitua qualquer pergunta** que não combine com o personagem que você quer interpretar.

### Sem efeito mecânico

Seu Histórico não tem efeito mecânico explícito, mas influencia muito o personagem que você vai interpretar e a preparação do seu GM. Nada do que você escrever aqui concede uma habilidade, um modificador ou um teste.

### Continue ajustando

Durante toda a criação do personagem você pode rever escolhas anteriores para que reflitam melhor este Histórico à medida que seu personagem ganha forma.

### Deixar em aberto é válido

Todas as respostas são opcionais. Se preferir, deixe o passado do seu personagem mais ambíguo por enquanto e descubra a história dele durante o jogo.

### Neste Criador

Cada pergunta tem sua própria resposta opcional. Você pode escrever sua própria pergunta no lugar de uma sugerida e acrescentar escrita livre abaixo. As respostas escritas para uma Classe anterior são mantidas até você removê-las.`,
};

export const experienceGuide: LocalizedText = {
  en: `### What an Experience is

An Experience is a word or phrase that encapsulates a specific set of skills, personality traits, or aptitudes your character has acquired over the course of their life.

### Using an Experience

When your character makes a move, you can **spend a Hope** to add a relevant Experience's modifier to an **action or reaction roll**.

### At character creation

Your character gets **two Experiences, each with a +2 modifier**.

### Keep it specific

There's no set list to choose from, but an Experience can't be too broadly applicable. "Lucky" and "Highly Skilled" are too broad, because they could apply to virtually any roll.

### No free abilities

An Experience can't grant specific mechanical benefits such as magic spells or special abilities. "Supersonic Flight" and "Invulnerable" imply game-breaking special abilities.

### You and your GM decide

This Builder never rejects a phrase. Whether an Experience is specific enough, and whether it applies to a given roll, is a conversation between you and your GM.

### Example Experiences

These official examples are inspiration only — write your own.

${exampleList("en")}`,
  es: `### Qué es una Experiencia

Una Experiencia es una palabra o frase que resume un conjunto concreto de destrezas, rasgos de personalidad o aptitudes que tu personaje ha adquirido a lo largo de su vida.

### Usar una Experiencia

Cuando tu personaje hace un movimiento, puedes **gastar una Esperanza** para sumar el modificador de una Experiencia pertinente a una **tirada de acción o de Reacción**.

### En la creación del personaje

Tu personaje obtiene **dos Experiencias, cada una con un modificador de +2**.

### Que sea concreta

No hay una lista cerrada, pero una Experiencia no puede ser demasiado amplia. «Afortunado» y «Muy hábil» son demasiado amplias, porque podrían aplicarse a casi cualquier tirada.

### Sin habilidades gratuitas

Una Experiencia no puede otorgar beneficios mecánicos concretos, como conjuros o habilidades especiales. «Vuelo supersónico» e «Invulnerable» implican habilidades especiales que romperían el juego.

### Lo deciden tú y tu GM

Este Creador nunca rechaza una frase. Si una Experiencia es lo bastante concreta, y si se aplica a una tirada determinada, es una conversación entre tú y tu GM.

### Experiencias de ejemplo

Estos ejemplos oficiales son solo inspiración: escribe las tuyas.

${exampleList("es")}`,
  pt: `### O que é uma Experiência

Uma Experiência é uma palavra ou frase que resume um conjunto específico de perícias, traços de personalidade ou aptidões que seu personagem adquiriu ao longo da vida.

### Usar uma Experiência

Quando seu personagem faz um movimento, você pode **gastar uma Esperança** para somar o modificador de uma Experiência relevante a um **teste de ação ou de Reação**.

### Na criação do personagem

Seu personagem recebe **duas Experiências, cada uma com modificador de +2**.

### Seja específico

Não há uma lista fechada, mas uma Experiência não pode ser ampla demais. "Sortudo" e "Muito habilidoso" são amplas demais, porque poderiam se aplicar a praticamente qualquer teste.

### Sem habilidades gratuitas

Uma Experiência não pode conceder benefícios mecânicos específicos, como feitiços ou habilidades especiais. "Voo supersônico" e "Invulnerável" implicam habilidades especiais que quebrariam o jogo.

### Você e seu GM decidem

Este Criador nunca rejeita uma frase. Se uma Experiência é específica o bastante, e se ela se aplica a determinado teste, é uma conversa entre você e seu GM.

### Experiências de exemplo

Estes exemplos oficiais são apenas inspiração: escreva as suas.

${exampleList("pt")}`,
};

export const connectionsGuide: LocalizedText = {
  en: `### What Connections are

Connections are the relationships between the player characters.

### Share your characters first

Go around the table and have each player describe their character — at a minimum their name, pronouns, description, Experiences, and the answers to their Background questions.

### Use the questions as inspiration

Discuss potential Connections using your Class's Connection questions. They are suggestions you ask the other players about their characters; rewrite them or invent your own.

### Suggest, accept, or reject

Suggest at least one Connection between your character and each other player's character. Accept any suggested Connection you want to explore and reject any you don't.

### No is a complete answer

A player can reject a suggested Connection for any reason. It's okay if there isn't an established Connection between every pair of characters — you can always discover and develop those relationships through play.

### In this Builder

Everything here is optional narrative. Writing a Connection never links to another character's sheet and never changes a mechanic.`,
  es: `### Qué son las Conexiones

Las Conexiones son las relaciones entre los personajes de los jugadores.

### Primero compartan sus personajes

Recorran la mesa y que cada jugador describa a su personaje: como mínimo su nombre, pronombres, descripción, Experiencias y las respuestas a sus preguntas de Trasfondo.

### Usa las preguntas como inspiración

Conversen sobre posibles Conexiones usando las preguntas de Conexión de tu Clase. Son sugerencias que haces a los demás jugadores sobre sus personajes; reescríbelas o inventa las tuyas.

### Sugiere, acepta o rechaza

Sugiere al menos una Conexión entre tu personaje y el de cada otro jugador. Acepta las Conexiones sugeridas que quieras explorar y rechaza las que no.

### «No» es una respuesta completa

Un jugador puede rechazar una Conexión sugerida por cualquier motivo. No pasa nada si no hay una Conexión establecida entre cada par de personajes: siempre pueden descubrir y desarrollar esas relaciones durante la partida.

### En este Creador

Todo aquí es narrativa opcional. Escribir una Conexión nunca enlaza con la hoja de otro personaje ni cambia ninguna mecánica.`,
  pt: `### O que são as Conexões

As Conexões são as relações entre os personagens dos jogadores.

### Primeiro compartilhem seus personagens

Deem a volta na mesa e peçam que cada jogador descreva seu personagem: no mínimo nome, pronomes, descrição, Experiências e as respostas às perguntas de Histórico.

### Use as perguntas como inspiração

Conversem sobre possíveis Conexões usando as perguntas de Conexão da sua Classe. São sugestões que você faz aos outros jogadores sobre os personagens deles; reescreva-as ou invente as suas.

### Sugira, aceite ou recuse

Sugira pelo menos uma Conexão entre seu personagem e o de cada outro jogador. Aceite as Conexões sugeridas que quiser explorar e recuse as que não quiser.

### "Não" é uma resposta completa

Um jogador pode recusar uma Conexão sugerida por qualquer motivo. Tudo bem se não houver uma Conexão estabelecida entre cada par de personagens: vocês sempre podem descobrir e desenvolver essas relações durante o jogo.

### Neste Criador

Tudo aqui é narrativa opcional. Escrever uma Conexão nunca cria vínculo com a ficha de outro personagem nem altera qualquer mecânica.`,
};
