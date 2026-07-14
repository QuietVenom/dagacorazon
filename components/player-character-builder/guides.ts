import type { LocalizedText } from "@/lib/i18n-core";

/**
 * On-demand "Rules & guidance" content for the Builder's Equipment and Domain
 * Cards sections. Mechanics are paraphrased from the repository English SRD
 * (02-character-creation, equipment/weapons, equipment/armor, core-materials/
 * domains); item statistics stay on the inspectable cards, never here.
 */

export const equipmentGuide: LocalizedText = {
  en: `### Starting weapons

Choose from the Tier 1 weapon tables: either **one two-handed primary weapon**, or **a one-handed primary weapon plus a one-handed secondary weapon**. Your maximum burden is two hands. You can also keep an extra secondary weapon unequipped in your inventory while a two-handed primary occupies both hands.

Weapons that deal **Magic** damage can only be wielded by characters with a Spellcast trait, which spellcasting Subclass Foundations grant.

### Proficiency and damage

At Level 1 your Proficiency is 1. Proficiency sets **how many damage dice you roll** on a successful attack. With Proficiency 1 and a d8+1 weapon you roll 1d8+1; a flat modifier like that +1 is added once and is never multiplied by Proficiency.

### Armor

Equip one set of Tier 1 armor. Add your level to its base thresholds to get your current Major and Severe damage thresholds. Your Armor Score equals the armor's base score plus any permanent bonuses, and it is how many Armor Slots you have: when you take damage, you can mark one Armor Slot (once per attack) to reduce the severity by one threshold. While unarmored, your base Armor Score is 0, your Major threshold equals your level, and your Severe threshold equals twice your level.

### Starting inventory

You automatically carry a torch, 50 feet of rope, basic supplies, and one handful of gold. Then choose **either** a Minor Health Potion (clear 1d4 Hit Points) **or** a Minor Stamina Potion (clear 1d4 Stress), plus one of your Class's two Class Items. If your Class carries spells, describe the item that holds them. The GM can approve any other narrative items.

Each weapon and armor shows its complete statistics in this section when you preview it.`,
  es: `### Armas iniciales

Elige de las tablas de armas de Tier 1: **un arma principal de dos manos**, o bien **una principal de una mano más una secundaria de una mano**. Tu carga máxima es de dos manos. También puedes conservar una secundaria adicional sin equipar en tu inventario mientras una principal de dos manos ocupa ambas manos.

Las armas que infligen daño **mágico** solo pueden empuñarlas personajes con un Atributo de Conjuro, que otorgan las Fundaciones de Subclase lanzadoras de conjuros.

### Competencia y daño

En el nivel 1 tu Competencia es 1. La Competencia determina **cuántos dados de daño tiras** con un ataque exitoso. Con Competencia 1 y un arma d8+1 tiras 1d8+1; un modificador fijo como ese +1 se suma una sola vez y la Competencia nunca lo multiplica.

### Armadura

Equipa una armadura de Tier 1. Suma tu nivel a sus umbrales base para obtener tus umbrales de daño mayor y severo actuales. Tu Puntuación de Armadura es la puntuación base de la armadura más los bonos permanentes, y es la cantidad de Espacios de armadura que tienes: al recibir daño, puedes marcar un Espacio de armadura (una vez por ataque) para reducir la severidad en un umbral. Sin armadura, tu Puntuación de Armadura base es 0, tu umbral mayor es igual a tu nivel y tu umbral severo es el doble de tu nivel.

### Inventario inicial

Llevas automáticamente una antorcha, 15 metros de cuerda (50 pies), suministros básicos y un puñado de oro. Después elige **o bien** una Poción de salud menor (limpia 1d4 Puntos de Vida) **o bien** una Poción de aguante menor (limpia 1d4 Estrés), más uno de los dos Objetos de Clase de tu Clase. Si tu Clase lleva conjuros, describe el objeto que los contiene. El MJ puede aprobar otros objetos narrativos.

Cada arma y armadura muestra sus estadísticas completas en esta sección al previsualizarla.`,
  pt: `### Armas iniciais

Escolha nas tabelas de armas de Tier 1: **uma arma principal de duas mãos**, ou **uma principal de uma mão mais uma secundária de uma mão**. Sua carga máxima é de duas mãos. Você também pode manter uma secundária extra desequipada no inventário enquanto uma principal de duas mãos ocupa as duas mãos.

Armas que causam dano **mágico** só podem ser empunhadas por personagens com um Traço de Conjuração, concedido pelas Fundações de Subclasse conjuradoras.

### Proficiência e dano

No nível 1 sua Proficiência é 1. A Proficiência define **quantos dados de dano você rola** com um ataque bem-sucedido. Com Proficiência 1 e uma arma d8+1 você rola 1d8+1; um modificador fixo como esse +1 é somado uma única vez e nunca é multiplicado pela Proficiência.

### Armadura

Equipe uma armadura de Tier 1. Some seu nível aos limiares base dela para obter seus limiares de dano maior e severo atuais. Seu Valor de Armadura é o valor base da armadura mais os bônus permanentes, e é a quantidade de Espaços de armadura que você tem: ao sofrer dano, você pode marcar um Espaço de armadura (uma vez por ataque) para reduzir a severidade em um limiar. Sem armadura, seu Valor de Armadura base é 0, seu limiar maior é igual ao seu nível e seu limiar severo é o dobro do seu nível.

### Inventário inicial

Você carrega automaticamente uma tocha, 15 metros de corda (50 pés), suprimentos básicos e um punhado de ouro. Depois escolha **ou** uma Poção de vida menor (limpa 1d4 Pontos de Vida) **ou** uma Poção de vigor menor (limpa 1d4 Estresses), mais um dos dois Itens de Classe da sua Classe. Se sua Classe carrega feitiços, descreva o item que os guarda. O MJ pode aprovar outros itens narrativos.

Cada arma e armadura mostra suas estatísticas completas nesta seção ao ser visualizada.`,
};

export const domainGuide: LocalizedText = {
  en: `### The nine Domains

Every Class reaches two of the nine Domains: Arcana (Druid, Sorcerer), Blade (Guardian, Warrior), Bone (Ranger, Warrior), Codex (Bard, Wizard), Grace (Bard, Rogue), Midnight (Rogue, Sorcerer), Sage (Druid, Ranger), Splendor (Seraph, Wizard), and Valor (Guardian, Seraph). Your selected Class decides which two you can draw from.

### Choosing your first cards

At character creation you take **two different Level 1 cards** from your Class's two Domains: one from each Domain, or both from the same Domain — whichever fits your character. Both start active in your Loadout at no cost.

### Reading a card

- **Level** — you can never acquire a card of a level higher than your character's.
- **Domain** — the card must belong to one of your Class's two Domains.
- **Type** — *abilities* are typically non-magical, *spells* are magical, and *grimoires* (unique to Codex) bundle a collection of lesser spells.
- **Recall Cost** — the Stress you mark to swap the card from your Vault into your Loadout during play; swapping during downtime is free.
- **Features** — the card's complete official rules, shown on every card in this section.

### Growing your collection

Each time you level up you acquire one more Domain Card at or below your level. Your Loadout holds up to five active cards; the rest rest in your Vault until you recall them.

### Optional: coordinate with your table

If another player's Class shares one of your Domains, you can agree on who takes which card so the party covers more ground. This is friendly table advice, not a rule — two characters may absolutely choose the same card.`,
  es: `### Los nueve Dominios

Cada Clase accede a dos de los nueve Dominios: Arcana (Druida, Hechicero), Filo (Guardián, Guerrero), Hueso (Explorador, Guerrero), Códice (Bardo, Mago), Gracia (Bardo, Pícaro), Medianoche (Pícaro, Hechicero), Sabio (Druida, Explorador), Esplendor (Serafín, Mago) y Valor (Guardián, Serafín). Tu Clase seleccionada decide de cuáles dos puedes elegir.

### Elegir tus primeras cartas

Al crear tu personaje tomas **dos cartas distintas de nivel 1** de los dos Dominios de tu Clase: una de cada Dominio o ambas del mismo, según prefieras para tu personaje. Las dos empiezan activas en tu Equipamiento sin coste.

### Leer una carta

- **Nivel** — nunca puedes adquirir una carta de nivel superior al de tu personaje.
- **Dominio** — la carta debe pertenecer a uno de los dos Dominios de tu Clase.
- **Tipo** — las *habilidades* no suelen ser mágicas, los *conjuros* son mágicos y los *grimorios* (exclusivos de Códice) reúnen una colección de conjuros menores.
- **Coste de recuperación** — el Estrés que marcas para pasar la carta de tu Bóveda a tu Equipamiento durante la partida; durante el descanso el cambio es gratuito.
- **Rasgos** — las reglas oficiales completas de la carta, visibles en cada carta de esta sección.

### Ampliar tu colección

Cada vez que subes de nivel adquieres una Carta de Dominio más de tu nivel o inferior. Tu Equipamiento admite hasta cinco cartas activas; el resto espera en tu Bóveda hasta que las recuperes.

### Opcional: coordina con tu mesa

Si la Clase de otro jugador comparte uno de tus Dominios, pueden acordar quién toma cada carta para que el grupo cubra más terreno. Es un consejo amistoso de mesa, no una regla: dos personajes pueden elegir perfectamente la misma carta.`,
  pt: `### Os nove Domínios

Cada Classe acessa dois dos nove Domínios: Arcana (Druida, Feiticeiro), Lâmina (Guardião, Guerreiro), Osso (Patrulheiro, Guerreiro), Códice (Bardo, Mago), Graça (Bardo, Ladino), Meia-noite (Ladino, Feiticeiro), Sábio (Druida, Patrulheiro), Esplendor (Serafim, Mago) e Valor (Guardião, Serafim). Sua Classe selecionada decide de quais dois você pode escolher.

### Escolher suas primeiras cartas

Na criação do personagem você pega **duas cartas distintas de nível 1** dos dois Domínios da sua Classe: uma de cada Domínio ou as duas do mesmo, como preferir para o seu personagem. As duas começam ativas no seu Loadout sem custo.

### Ler uma carta

- **Nível** — você nunca pode adquirir uma carta de nível superior ao do seu personagem.
- **Domínio** — a carta deve pertencer a um dos dois Domínios da sua Classe.
- **Tipo** — as *habilidades* normalmente não são mágicas, os *feitiços* são mágicos e os *grimórios* (exclusivos de Códice) reúnem uma coleção de feitiços menores.
- **Custo de recuperação** — o Estresse que você marca para mover a carta do seu Cofre para o seu Loadout durante o jogo; durante o descanso a troca é gratuita.
- **Características** — as regras oficiais completas da carta, visíveis em cada carta desta seção.

### Ampliar sua coleção

A cada subida de nível você adquire mais uma Carta de Domínio do seu nível ou inferior. Seu Loadout comporta até cinco cartas ativas; as demais aguardam no seu Cofre até serem recuperadas.

### Opcional: combine com sua mesa

Se a Classe de outro jogador compartilha um dos seus Domínios, vocês podem combinar quem pega cada carta para o grupo cobrir mais terreno. É um conselho amistoso de mesa, não uma regra: dois personagens podem perfeitamente escolher a mesma carta.`,
};
