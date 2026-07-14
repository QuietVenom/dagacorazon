import type { LocalizedText } from "@/lib/i18n";
import type { BrewType } from "@/lib/storage";

/**
 * SRD reference content surfaced from the Workshop as guidance for the user.
 *
 * `moduleInfo` is the per-module guide rendered in the info dialog (Markdown).
 * `valueExplanations` are short, directed explanations shown next to specific
 * select fields (e.g. an adversary's role), keyed by `${schemaId}.${fieldKey}`
 * → stored value. Keep the stored value canonical; only labels/text localize.
 */

const adversaryGuide: LocalizedText = {
  en: "## Recommended starting point\n\nIf you don't know where to start, start with an existing adversary and adjust it.\n\n- If it is the same `Tier` as the group, it is usually enough to change stats, fiction and some features.\n- If you raise or lower its `Tier`, first change his base statistics with the following table.\n- When moving up from `Tier` it is usually advisable to add features; when lowering it, removing or simplifying them.\n\n## Indicative statistics by Tier\n\n| Statistics | Tier 1 | Tier 2 | Tier 3 | Tier 4 |\n| --- | --- | --- | --- | --- |\n| Attack Modifier | +1 | +2 | +3 | +4 |\n| Damage Dice | 1d6+2 to 1d12+4 | 2d6+3 to 2d12+4 | 3d8+3 to 3d12+5 | 4d8+10 to 4d12+15 |\n| Difficulty | 11 | 14 | 17 | 20 |\n| Thresholds | 7 / 12 | 10 / 20 | 20 / 32 | 25 / 45 |\n\n## Hit Points: how long the fight lasts\n\nThe amount of `HP` mainly defines how long the adversary remains on the scene.\n\n| HP | Usage guide |\n| --- | --- |\n| 1 | Falls with a single successful hit. No thresholds needed. Ideal for Minion. |\n| 2 | It can fall in one blow and safely in two. You only need a Major threshold. |\n| 3 | It can fall due to a large impact. For enemies that can withstand a few hits. |\n| 4-6 | Safe range for a Standard adversary. Lasts several hits without prolonging the fight. |\n| 7-9 | Harder than normal. Use sparingly to avoid slow fights. |\n| 10+ | Very difficult to defeat. Usually only one per encounter, with minor support. |\n\n## Rules of thumb\n\n- If you change `Tier`, first adjust attack, damage, difficulty and thresholds.\n- For a quick encounter, lower `HP` rather than remove identity from the block.\n- For a memorable boss, don't just add numbers: add tactical pressure, multiple threats or interaction with allies.\n- If the fight feels long, it is usually due to too much `HP`, too many tough enemies or too many simultaneous reactions.\n\n> Choose the role of each adversary and use the **?** button next to \"Role\" to see their tactical function.",
  es: `## Punto de partida recomendado

Si no sabes por dónde empezar, parte de un adversario existente y ajústalo.

- Si es del mismo \`Tier\` que el grupo, suele bastar con cambiar estadísticas, ficción y algunos rasgos.
- Si lo subes o bajas de \`Tier\`, cambia primero sus estadísticas base con la tabla siguiente.
- Al subir de \`Tier\` suele convenir añadir rasgos; al bajarlo, quitarlos o simplificarlos.

## Estadísticas orientativas por Tier

| Estadística | Tier 1 | Tier 2 | Tier 3 | Tier 4 |
| --- | --- | --- | --- | --- |
| Modificador de ataque | +1 | +2 | +3 | +4 |
| Dados de daño | 1d6+2 a 1d12+4 | 2d6+3 a 2d12+4 | 3d8+3 a 3d12+5 | 4d8+10 a 4d12+15 |
| Dificultad | 11 | 14 | 17 | 20 |
| Umbrales | 7 / 12 | 10 / 20 | 20 / 32 | 25 / 45 |

## Puntos de vida: cuánto dura el combate

La cantidad de \`PV\` define sobre todo cuánto tiempo permanece el adversario en escena.

| PV | Guía de uso |
| --- | --- |
| 1 | Cae con un solo golpe exitoso. No necesita umbrales. Ideal para Esbirro. |
| 2 | Puede caer de un golpe y con seguridad en dos. Solo necesita umbral Mayor. |
| 3 | Puede caer por un gran impacto. Para enemigos que resisten unos pocos golpes. |
| 4-6 | Rango seguro para un adversario Estándar. Dura varios golpes sin alargar la pelea. |
| 7-9 | Más duro de lo normal. Úsalo con moderación para evitar combates lentos. |
| 10+ | Muy difícil de derrotar. Normalmente solo uno por encuentro, con apoyo menor. |

## Reglas prácticas

- Si cambia de \`Tier\`, ajusta primero ataque, daño, dificultad y umbrales.
- Para un encuentro rápido, baja \`PV\` antes que quitar identidad al bloque.
- Para un jefe memorable, no subas solo números: añade presión táctica, amenazas múltiples o interacción con aliados.
- Si la pelea se siente larga, suele ser por exceso de \`PV\`, demasiados enemigos duros o muchas reacciones simultáneas.

> Elige el rol de cada adversario y usa el botón **?** junto a "Rol" para ver su función táctica.`,
  pt: `## Ponto de partida recomendado

Se não sabe por onde começar, parta de um adversário existente e ajuste.

- Se for do mesmo \`Tier\` que o grupo, costuma bastar mudar estatísticas, ficção e algumas características.
- Se subir ou descer de \`Tier\`, mude primeiro os atributos base com a tabela a seguir.
- Ao subir de \`Tier\` costuma convir adicionar características; ao descer, remover ou simplificar.

## Atributos orientativos por Tier

| Atributo | Tier 1 | Tier 2 | Tier 3 | Tier 4 |
| --- | --- | --- | --- | --- |
| Modificador de ataque | +1 | +2 | +3 | +4 |
| Dados de dano | 1d6+2 a 1d12+4 | 2d6+3 a 2d12+4 | 3d8+3 a 3d12+5 | 4d8+10 a 4d12+15 |
| Dificuldade | 11 | 14 | 17 | 20 |
| Limiares | 7 / 12 | 10 / 20 | 20 / 32 | 25 / 45 |

## Pontos de vida: quanto dura o combate

A quantidade de \`PV\` define sobretudo quanto tempo o adversário permanece em cena.

| PV | Guia de uso |
| --- | --- |
| 1 | Cai com um único golpe bem-sucedido. Não precisa de limiares. Ideal para Lacaio. |
| 2 | Pode cair de um golpe e com certeza em dois. Só precisa do limiar Maior. |
| 3 | Pode cair por um grande impacto. Para inimigos que resistem a poucos golpes. |
| 4-6 | Faixa segura para um adversário Padrão. Dura vários golpes sem alongar a luta. |
| 7-9 | Mais duro que o normal. Use com moderação para evitar combates lentos. |
| 10+ | Muito difícil de derrotar. Normalmente só um por encontro, com apoio menor. |

## Regras práticas

- Se mudar de \`Tier\`, ajuste primeiro ataque, dano, dificuldade e limiares.
- Para um encontro rápido, baixe \`PV\` antes de tirar a identidade do bloco.
- Para um chefe memorável, não suba só números: adicione pressão tática, ameaças múltiplas ou interação com aliados.
- Se a luta parecer longa, costuma ser por excesso de \`PV\`, inimigos duros demais ou muitas reações simultâneas.

> Escolha a função de cada adversário e use o botão **?** ao lado de "Função" para ver seu papel tático.`,
};

const colossusGuide: LocalizedText = {
  en: "## What makes a Colossus different\n\nA colossus isn't just a large adversary: it's a set of segments that forces the party to figure out which parts matter, how to reach them, in what order to destroy them, and what risks appear when attacking each section. Always give it an evocative title.\n\n## Recommended starting point\n\n- If you have previous examples, start from one and adjust it.\n- First design the logic of the encounter: access, critical segments, protection, punishments and windows of opportunity.\n- Then assign statistics with the table by `Tier`.\n\n## Indicative statistics by Tier\n\n| Statistics | Tier 1 | Tier 2 | Tier 3 | Tier 4 |\n| --- | --- | --- | --- | --- |\n| Attack Modifier | +2 | +2 | +3 | +4 |\n| Damage Dice | 1d6+2 to 1d12+4 | 2d8+6 to 2d20+2 | 3d8+3 to 3d12+8 | 4d8+10 to 3d20+10 |\n| Difficulty | 13 | 14 | 15 | 17 |\n| Thresholds | 11 / 22 | 16 / 25 | 25 / 48 | 30 / 65 |\n\n## How to defeat a colossus\n\n- Automatically falls when all its segments are destroyed.\n- Many colossi do not require destroying them all because they have `Fatal` segments.\n- How the PCs access those segments is a central part of the design.\n\n## Segment HP\n\n- Normally between `3` and `6 HP` per segment.\n- Repeated segments go on the low end; the crucial ones usually have more.\n- Some may have `0 HP` if they are not vulnerable to direct damage.\n- Beware of invulnerable segments: if players feel like they can't advance, it's frustrating.\n\n## Quick checklist\n\n- Does it have an evocative title?\n- Is there at least one segment whose destruction clearly changes the combat?\n- Can players figure out how to progress without blindly guessing?\n- Does the `HP` distribution reward attacking the important parts?",
  es: `## Qué hace distinto a un Coloso

Un coloso no es solo un adversario grande: es un conjunto de segmentos que obliga al grupo a descubrir qué partes importan, cómo alcanzarlas, en qué orden destruirlas y qué riesgos aparecen al atacar cada sección. Dale siempre un título evocador.

## Punto de partida recomendado

- Si tienes ejemplos previos, parte de uno y ajústalo.
- Diseña primero la lógica del encuentro: acceso, segmentos críticos, protección, castigos y ventanas de oportunidad.
- Después asigna estadísticas con la tabla por \`Tier\`.

## Estadísticas orientativas por Tier

| Estadística | Tier 1 | Tier 2 | Tier 3 | Tier 4 |
| --- | --- | --- | --- | --- |
| Modificador de ataque | +2 | +2 | +3 | +4 |
| Dados de daño | 1d6+2 a 1d12+4 | 2d8+6 a 2d20+2 | 3d8+3 a 3d12+8 | 4d8+10 a 3d20+10 |
| Dificultad | 13 | 14 | 15 | 17 |
| Umbrales | 11 / 22 | 16 / 25 | 25 / 48 | 30 / 65 |

## Cómo se derrota un coloso

- Cae automáticamente cuando todos sus segmentos son destruidos.
- Muchos colosos no requieren destruirlos todos porque tienen segmentos \`Fatal\`.
- Cómo acceden los PJ a esos segmentos es parte central del diseño.

## PV de segmentos

- Lo normal es entre \`3\` y \`6 PV\` por segmento.
- Los segmentos repetidos van en el extremo bajo; los cruciales suelen tener más.
- Algunos pueden tener \`0 PV\` si no son vulnerables al daño directo.
- Cuidado con los segmentos invulnerables: si los jugadores sienten que no pueden avanzar, frustra.

## Checklist rápido

- ¿Tiene un título evocador?
- ¿Hay al menos un segmento cuya destrucción cambie claramente el combate?
- ¿Los jugadores pueden descubrir cómo progresar sin adivinar a ciegas?
- ¿La distribución de \`PV\` recompensa atacar las partes importantes?`,
  pt: `## O que torna um Colosso diferente

Um colosso não é só um adversário grande: é um conjunto de segmentos que obriga o grupo a descobrir quais partes importam, como alcançá-las, em que ordem destruí-las e que riscos surgem ao atacar cada seção. Dê sempre um título evocativo.

## Ponto de partida recomendado

- Se tiver exemplos prévios, parta de um e ajuste.
- Projete primeiro a lógica do encontro: acesso, segmentos críticos, proteção, punições e janelas de oportunidade.
- Depois atribua atributos com a tabela por \`Tier\`.

## Atributos orientativos por Tier

| Atributo | Tier 1 | Tier 2 | Tier 3 | Tier 4 |
| --- | --- | --- | --- | --- |
| Modificador de ataque | +2 | +2 | +3 | +4 |
| Dados de dano | 1d6+2 a 1d12+4 | 2d8+6 a 2d20+2 | 3d8+3 a 3d12+8 | 4d8+10 a 3d20+10 |
| Dificuldade | 13 | 14 | 15 | 17 |
| Limiares | 11 / 22 | 16 / 25 | 25 / 48 | 30 / 65 |

## Como se derrota um colosso

- Cai automaticamente quando todos os seus segmentos são destruídos.
- Muitos colossos não exigem destruir todos porque têm segmentos \`Fatal\`.
- Como os PJs acessam esses segmentos é parte central do design.

## PV dos segmentos

- O normal é entre \`3\` e \`6 PV\` por segmento.
- Segmentos repetidos ficam no extremo baixo; os cruciais costumam ter mais.
- Alguns podem ter \`0 PV\` se não forem vulneráveis a dano direto.
- Cuidado com segmentos invulneráveis: se os jogadores sentem que não avançam, frustra.

## Checklist rápido

- Tem um título evocativo?
- Há ao menos um segmento cuja destruição muda claramente o combate?
- Os jogadores conseguem descobrir como progredir sem adivinhar às cegas?
- A distribuição de \`PV\` recompensa atacar as partes importantes?`,
};

const environmentGuide: LocalizedText = {
  en: "## Recommended starting point\n\nIf you don't know where to start, start from an existing environment and adjust it.\n\n- If it is already at the group’s `Tier`, it is usually enough to change color, fiction and some features.\n- If you raise or lower its `Tier`, first change his base statistics with the following table.\n- If you summon adversaries, also adapt those adversaries to the appropriate `Tier`.\n\n## Indicative statistics by Tier\n\n| Statistics | Tier 1 | Tier 2 | Tier 3 | Tier 4 |\n| --- | --- | --- | --- | --- |\n| Damage Dice | 1d6+1 to 1d8+3 | 2d6+3 to 2d10+2 | 3d8+3 to 3d10+1 | 4d8+3 to 4d10+10 |\n| Difficulty | 11 | 14 | 17 | 20 |\n\n## Important principle\n\nAn environment block does not limit everything that can happen in the scene. Its features help spark the imagination, create pressure and open interesting questions. If another coherent consequence emerges in the fiction, use it.\n\n## Rules of thumb\n\n- For a more dangerous environment, increase damage or add an active feature before filling the scene with extra adversaries.\n- For a memorable environment, change positioning, visibility, movement or resource rules.\n- If you summon creatures, don't let them steal all the spotlight from the main scene.\n- A good environment not only punishes: it also offers information, opportunities or decisions.\n\n> Choose the type of environment and use the **?** button next to \"Type\" to see what threats and features it suggests.",
  es: `## Punto de partida recomendado

Si no sabes por dónde empezar, parte de un entorno existente y ajústalo.

- Si ya está en el \`Tier\` del grupo, suele bastar con cambiar color, ficción y algunos rasgos.
- Si lo subes o bajas de \`Tier\`, cambia primero sus estadísticas base con la tabla siguiente.
- Si invoca adversarios, adapta también esos adversarios al \`Tier\` adecuado.

## Estadísticas orientativas por Tier

| Estadística | Tier 1 | Tier 2 | Tier 3 | Tier 4 |
| --- | --- | --- | --- | --- |
| Dados de daño | 1d6+1 a 1d8+3 | 2d6+3 a 2d10+2 | 3d8+3 a 3d10+1 | 4d8+3 a 4d10+10 |
| Dificultad | 11 | 14 | 17 | 20 |

## Principio importante

Un bloque de entorno no limita todo lo que puede pasar en escena. Sus rasgos sirven para impulsar la imaginación, crear presión y abrir preguntas interesantes. Si en la ficción surge otra consecuencia coherente, úsala.

## Reglas prácticas

- Para un entorno más peligroso, sube daño o añade un rasgo activo antes de llenar la escena de adversarios extra.
- Para un entorno memorable, cambia reglas de posicionamiento, visibilidad, movimiento o recursos.
- Si invoca criaturas, que no roben todo el protagonismo a la escena principal.
- Un buen entorno no solo castiga: también ofrece información, oportunidades o decisiones.

> Elige el tipo de entorno y usa el botón **?** junto a "Tipo" para ver qué amenazas y rasgos sugiere.`,
  pt: `## Ponto de partida recomendado

Se não sabe por onde começar, parta de um ambiente existente e ajuste.

- Se já estiver no \`Tier\` do grupo, costuma bastar mudar cor, ficção e algumas características.
- Se subir ou descer de \`Tier\`, mude primeiro os atributos base com a tabela a seguir.
- Se invocar adversários, adapte também esses adversários ao \`Tier\` adequado.

## Atributos orientativos por Tier

| Atributo | Tier 1 | Tier 2 | Tier 3 | Tier 4 |
| --- | --- | --- | --- | --- |
| Dados de dano | 1d6+1 a 1d8+3 | 2d6+3 a 2d10+2 | 3d8+3 a 3d10+1 | 4d8+3 a 4d10+10 |
| Dificuldade | 11 | 14 | 17 | 20 |

## Princípio importante

Um bloco de ambiente não limita tudo o que pode acontecer em cena. Suas características servem para impulsionar a imaginação, criar pressão e abrir perguntas interessantes. Se na ficção surgir outra consequência coerente, use-a.

## Regras práticas

- Para um ambiente mais perigoso, suba o dano ou adicione uma característica ativa antes de encher a cena de adversários extras.
- Para um ambiente memorável, mude regras de posicionamento, visibilidade, movimento ou recursos.
- Se invocar criaturas, que não roubem todo o protagonismo da cena principal.
- Um bom ambiente não só pune: também oferece informação, oportunidades ou decisões.

> Escolha o tipo de ambiente e use o botão **?** ao lado de "Tipo" para ver que ameaças e características ele sugere.`,
};

const equipmentGuide: LocalizedText = {
  en: "## General rule by Tier\n\n`Tier 1` equipment is usually simple. As the `Tier` goes up, it can become more powerful or specialized. Remember that even basic equipment scales well in the hands of high-level characters, because their proficiency, level, and upgrades increase its impact.\n\n## Three major categories\n\n- `Weapons` (weapons)\n- `Armor`\n- `Loot`\n\n## Weapons\n\n- Define: `Tier`, trait, range, damage, damage type and burden.\n- Damage is written as `dX+Y` (e.g. `d10+3`); The number of dice is given by the character's proficiency.\n- The burden indicates one or two hands: weapons whose total burden exceeds `2` are normally not handled.\n\n## Armor\n\n- Record base thresholds, base score and features if applicable.\n- The `Major` and `Severe` thresholds receive a bonus equal to the wearer's level.\n- Therefore, do not inflate your initial numbers too much.\n\n## Loot\n\n- The simplest category: name and a feature that describes what it does.\n- Loot is usually reusable; Consumables is lost when used.\n\n## Rules of thumb\n\n- For a weapon, think first about the fantasy of use and then about range, trait and load.\n- For armor, remember that it already scales with the user's level.\n- For loot, prioritize clear, evocative effects over long text.\n\n> Choose the type of equipment and use the **?** button next to \"Type\" to see what defines each category.",
  es: `## Regla general por Tier

El equipo de \`Tier 1\` suele ser sencillo. A medida que sube el \`Tier\`, puede volverse más potente o especializado. Recuerda que incluso el equipo básico escala bien en manos de personajes de nivel alto, porque su competencia, nivel y mejoras aumentan su impacto.

## Tres grandes categorías

- \`Weapons\` (armas)
- \`Armor\` (armadura)
- \`Loot\` (botín)

## Armas

- Definen: \`Tier\`, atributo, rango, daño, tipo de daño y carga.
- El daño se escribe como \`dX+Y\` (p. ej. \`d10+3\`); la cantidad de dados la da la competencia del personaje.
- La carga indica una o dos manos: normalmente no se manejan armas cuya carga total supere \`2\`.

## Armadura

- Registra umbrales base, puntuación base y rasgos si aplica.
- Los umbrales \`Mayor\` y \`Severo\` reciben un bono igual al nivel de quien la lleva.
- Por eso, no infles demasiado sus números iniciales.

## Botín

- La categoría más simple: nombre y un rasgo que describa qué hace.
- El botín general suele ser reutilizable; el consumible se pierde al usarlo.

## Reglas prácticas

- Para un arma, piensa primero en la fantasía de uso y luego en rango, atributo y carga.
- Para armadura, recuerda que ya escala con el nivel del usuario.
- Para botín, prioriza efectos claros y evocadores sobre texto largo.

> Elige el tipo de equipo y usa el botón **?** junto a "Tipo" para ver qué define a cada categoría.`,
  pt: `## Regra geral por Tier

O equipamento de \`Tier 1\` costuma ser simples. Conforme o \`Tier\` sobe, pode ficar mais potente ou especializado. Lembre que mesmo o equipamento básico escala bem nas mãos de personagens de nível alto, porque proficiência, nível e melhorias aumentam seu impacto.

## Três grandes categorias

- \`Weapons\` (armas)
- \`Armor\` (armadura)
- \`Loot\` (saque)

## Armas

- Definem: \`Tier\`, traço, alcance, dano, tipo de dano e carga.
- O dano é escrito como \`dX+Y\` (ex. \`d10+3\`); a quantidade de dados vem da proficiência do personagem.
- A carga indica uma ou duas mãos: normalmente não se usam armas cuja carga total passe de \`2\`.

## Armadura

- Registra limiares base, pontuação base e características, se houver.
- Os limiares \`Maior\` e \`Severo\` recebem um bônus igual ao nível de quem a usa.
- Por isso, não infle demais seus números iniciais.

## Saque

- A categoria mais simples: nome e uma característica que descreva o que faz.
- O saque geral costuma ser reutilizável; o consumível se perde ao usar.

## Regras práticas

- Para uma arma, pense primeiro na fantasia de uso e depois em alcance, traço e carga.
- Para armadura, lembre que ela já escala com o nível do usuário.
- Para saque, priorize efeitos claros e evocativos em vez de texto longo.

> Escolha o tipo de equipamento e use o botão **?** ao lado de "Tipo" para ver o que define cada categoria.`,
};

export const moduleInfo: Record<BrewType, LocalizedText> = {
  adversary: adversaryGuide,
  colossus: colossusGuide,
  environment: environmentGuide,
  equipment: equipmentGuide,
};

/**
 * Directed explanations for individual select values, keyed by
 * `${schemaId}.${fieldKey}` → stored value.
 */
export const valueExplanations: Record<
  string,
  Record<string, LocalizedText>
> = {
  "adversary.role": {
    Bruiser: {
      en: "Close range combatant. It usually causes a lot of damage and has more HP than average, with a lower attack and difficulty modifier. Common in area attacks or displacing blows.",
      es: "Combatiente de corta distancia. Suele infligir mucho daño y tener más PV que la media, con menor modificador de ataque y dificultad. Frecuente en ataques de área o golpes que desplazan.",
      pt: "Combatente de curta distância. Costuma causar muito dano e ter mais PV que a média, com menor modificador de ataque e dificuldade. Comum em ataques em área ou golpes que empurram.",
    },
    Horde: {
      en: "Represents large groups of weak enemies. Low difficulty, low attack modifier, and average thresholds. Its damage starts high and is usually reduced by half after taking a lot of damage.",
      es: "Representa grupos numerosos de enemigos débiles. Dificultad baja, modificador de ataque bajo y umbrales promedio. Su daño empieza alto y suele reducirse a la mitad tras recibir bastante daño.",
      pt: "Representa grupos numerosos de inimigos fracos. Dificuldade baixa, modificador de ataque baixo e limiares medianos. Seu dano começa alto e costuma cair pela metade após sofrer bastante dano.",
    },
    Leader: {
      en: "Its statistics exceed other adversaries in his Tier. It deals heavy damage and has high Difficulty. It almost always comes with features to summon, reinforce or focus its allies.",
      es: "Sus estadísticas superan a otros adversarios de su Tier. Inflige mucho daño y tiene dificultad alta. Casi siempre trae rasgos para invocar, reforzar o poner el foco en sus aliados.",
      pt: "Seus atributos superam os de outros adversários do mesmo Tier. Causa muito dano e tem dificuldade alta. Quase sempre traz características para invocar, reforçar ou colocar em foco seus aliados.",
    },
    Minion: {
      en: "It always has 1 HP and does not use thresholds. Does flat damage instead of rolling dice, to speed up the table. Its attack modifier is usually low, but it is dangerous in a group with Group Attack.",
      es: "Siempre tiene 1 PV y no usa umbrales. Inflige daño fijo en vez de tirar dados, para agilizar la mesa. Su modificador de ataque suele ser bajo, pero es peligroso en grupo con Ataque grupal.",
      pt: "Sempre tem 1 PV e não usa limiares. Causa dano fixo em vez de rolar dados, para agilizar a mesa. Seu modificador de ataque costuma ser baixo, mas é perigoso em grupo com Ataque em grupo.",
    },
    Ranged: {
      en: "It usually has fewer thresholds and less HP. It hits hard and avoids Melee range whenever possible.",
      es: "Suele tener menos umbrales y menos PV. Golpea fuerte y evita el cuerpo a cuerpo siempre que puede.",
      pt: "Costuma ter menos limiares e menos PV. Golpeia forte e evita o corpo a corpo sempre que pode.",
    },
    Skulk: {
      en: "It usually has low HP and modest base damage. It shines for its features and experiences: mobility, ambush or extra damage against Vulnerable PCs.",
      es: "Suele tener PV bajo y daño base modesto. Brilla por sus rasgos y experiencias: movilidad, emboscada o daño extra contra PJ Vulnerables.",
      pt: "Costuma ter PV baixo e dano base modesto. Brilha por suas características e experiências: mobilidade, emboscada ou dano extra contra PJs Vulneráveis.",
    },
    Social: {
      en: "Poor combat stats: low HP, low damage, and low thresholds. It is not meant to dominate a direct fight; it excels in Stress, distraction, manipulation or calling for help.",
      es: "Estadísticas de combate pobres: poco PV, poco daño y umbrales bajos. No busca dominar una pelea directa; destaca en Estrés, distracción, manipulación o invocar ayuda.",
      pt: "Atributos de combate fracos: pouco PV, pouco dano e limiares baixos. Não busca dominar uma luta direta; destaca-se em Estresse, distração, manipulação ou em invocar ajuda.",
    },
    Solo: {
      en: "Above average stats, often as a Leader. It differs because it usually acts several times, usually with Relentless. In phased bosses, each phase requires less HP than average.",
      es: "Estadísticas por encima de la media, a menudo como un Líder. Se diferencia porque suele actuar varias veces, normalmente con Implacable. En jefes por fases, cada fase agradece menos PV que la media.",
      pt: "Atributos acima da média, muitas vezes como um Líder. Diferencia-se por costumar agir várias vezes, normalmente com Implacável. Em chefes por fases, cada fase pede menos PV que a média.",
    },
    Standard: {
      en: "Medium and stable profile. It serves to protect other adversaries and round out an encounter.",
      es: "Perfil medio y estable. Sirve para proteger a otros adversarios y completar números.",
      pt: "Perfil médio e estável. Serve para proteger outros adversários e completar números.",
    },
    Support: {
      en: "Low combat stats for its Tier, except for Stress, which is higher to fuel his abilities. Its features manipulate the field, weaken PCs or heal/boost allies.",
      es: "Estadísticas de combate bajas para su Tier, salvo el Estrés, más alto para alimentar sus habilidades. Sus rasgos manipulan el campo, debilitan PJ o curan/potencian aliados.",
      pt: "Atributos de combate baixos para seu Tier, exceto o Estresse, mais alto para alimentar suas habilidades. Suas características manipulam o campo, enfraquecem PJs ou curam/fortalecem aliados.",
    },
  },
  "environment.category": {
    Traversal: {
      en: "It focuses on traversing or overcoming the environment. It proposes clear rules for advancement, navigation or resistance, with consequences for failure. Examples: poisonous swamp, frozen lake, trap gauntlet.",
      es: "Se centra en atravesar o superar el entorno. Propone reglas claras de avance, navegación o resistencia, con consecuencias por fallo. Ejemplos: pantano venenoso, lago helado, gauntlet de trampas.",
      pt: "Foca em atravessar ou superar o ambiente. Propõe regras claras de avanço, navegação ou resistência, com consequências por falha. Exemplos: pântano venenoso, lago gelado, corredor de armadilhas.",
    },
    Social: {
      en: "Combat is not its main interaction. Its features focus on obtaining information, accessing people or resources and suffering consequences for social errors. It usually presses with Stress. Examples: court, gala, opera house.",
      es: "El combate no es su interacción principal. Sus rasgos se enfocan en obtener información, acceder a personas o recursos y sufrir consecuencias por errores sociales. Suele presionar con Estrés. Ejemplos: corte, gala, casa de ópera.",
      pt: "O combate não é sua interação principal. Suas características focam em obter informação, acessar pessoas ou recursos e sofrer consequências por erros sociais. Costuma pressionar com Estresse. Exemplos: corte, gala, casa de ópera.",
    },
    Exploration: {
      en: "It focuses on interactivity and discovery. Its features explain how the PCs interact with the place, what they can discover, and what happens if they make a mistake. Examples: forgotten library, tomb, awake garden.",
      es: "Se centra en interactividad y descubrimiento. Sus rasgos explican cómo interactúan los PJ con el lugar, qué pueden descubrir y qué pasa si se equivocan. Ejemplos: biblioteca olvidada, tumba, jardín despierto.",
      pt: "Foca em interatividade e descoberta. Suas características explicam como os PJs interagem com o lugar, o que podem descobrir e o que acontece se errarem. Exemplos: biblioteca esquecida, tumba, jardim desperto.",
    },
    Event: {
      en: "The most spectacular and specific type: it represents exceptional activities or circumstances (more than a physical space) that alter normal rules. Its features define what changes, what opportunities arise and how it affects PCs and adversaries. Examples: dimensional rift, airship battle, celestial alignment.",
      es: "El tipo más espectacular y específico: representa actividades o circunstancias excepcionales (más que un espacio físico) que alteran las reglas normales. Sus rasgos definen qué cambia, qué oportunidades surgen y cómo afecta a PJ y adversarios. Ejemplos: grieta dimensional, batalla sobre dirigible, alineación celestial.",
      pt: "O tipo mais espetacular e específico: representa atividades ou circunstâncias excepcionais (mais que um espaço físico) que alteram as regras normais. Suas características definem o que muda, que oportunidades surgem e como afeta PJs e adversários. Exemplos: fenda dimensional, batalha sobre dirigível, alinhamento celestial.",
    },
  },
  "equipment.category": {
    "Physical Weapon": {
      en: "Main weapon of physical damage-oriented characters. Defines trait, range, damage (dX+Y; dice provided by competition), damage type, and burden.",
      es: "Arma principal de personajes orientados al daño físico. Define atributo, rango, daño (dX+Y; los dados los da la competencia), tipo de daño y carga.",
      pt: "Arma principal de personagens voltados ao dano físico. Define traço, alcance, dano (dX+Y; os dados vêm da proficiência), tipo de dano e carga.",
    },
    "Magic Weapon": {
      en: "Main weapon of magic damage-oriented characters. Share weapon statistics: trait, range, damage, type and burden.",
      es: "Arma principal de personajes orientados al daño mágico. Comparte las estadísticas de arma: atributo, rango, daño, tipo y carga.",
      pt: "Arma principal de personagens voltados ao dano mágico. Compartilha os atributos de arma: traço, alcance, dano, tipo e carga.",
    },
    "Secondary Weapon": {
      en: "Occupies the free hand when the main weapon is one-handed. It usually provides extra utility and often causes physical damage.",
      es: "Ocupa la mano libre cuando el arma principal es de una mano. Suele aportar utilidad extra y a menudo inflige daño físico.",
      pt: "Ocupa a mão livre quando a arma principal é de uma mão. Costuma trazer utilidade extra e muitas vezes causa dano físico.",
    },
    Wheelchair: {
      en: "Mobility equipment that registers as an item with weapon-type statistics (trait, range, damage, burden) based on its design.",
      es: "Equipo de movilidad que se registra como un objeto con estadísticas tipo arma (atributo, rango, daño, carga) según su diseño.",
      pt: "Equipamento de mobilidade registrado como um item com atributos no estilo de arma (traço, alcance, dano, carga) conforme seu design.",
    },
    Armor: {
      en: "Base protection: base thresholds and base score. Important: Major and Severe thresholds receive a bonus equal to the wearer's level, so do not inflate their starting numbers.",
      es: "Protección base: umbrales base y puntuación base. Importante: los umbrales Mayor y Severo reciben un bono igual al nivel de quien la lleva, así que no infles sus números iniciales.",
      pt: "Proteção base: limiares base e pontuação base. Importante: os limiares Maior e Severo recebem um bônus igual ao nível de quem a usa, então não infle seus números iniciais.",
    },
    Loot: {
      en: "The simplest and most flexible category. It only needs a name and a feature that describes what it does. Loot is usually reusable.",
      es: "La categoría más simple y flexible. Solo necesita nombre y un rasgo que describa qué hace. El botín general suele ser reutilizable.",
      pt: "A categoria mais simples e flexível. Precisa apenas de nome e uma característica que descreva o que faz. O saque geral costuma ser reutilizável.",
    },
    Consumable: {
      en: "Like loot, but is lost when used. Prioritize clear, evocative effects over long text.",
      es: "Como el botín, pero se pierde al usarlo. Prioriza efectos claros y evocadores sobre texto largo.",
      pt: "Como o saque, mas se perde ao usar. Priorize efeitos claros e evocativos em vez de texto longo.",
    },
  },
};

/** Look up a directed explanation for a select value, if one exists. */
export const valueExplanationFor = (
  schemaId: string,
  fieldKey: string,
  value: string,
): LocalizedText | undefined =>
  value ? valueExplanations[`${schemaId}.${fieldKey}`]?.[value] : undefined;

/** Whether a field offers per-value explanations at all (to show the button). */
export const fieldHasExplanations = (schemaId: string, fieldKey: string) =>
  Boolean(valueExplanations[`${schemaId}.${fieldKey}`]);
