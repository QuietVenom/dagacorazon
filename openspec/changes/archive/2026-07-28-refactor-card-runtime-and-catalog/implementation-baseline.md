# Implementation Baseline

Captured on 2026-07-28 before implementation edits.

## Verification

- `pnpm cards:check`: passed; 279 card definitions and 24 Beastforms.
- Directed catalog/runtime/manifest tests: 125 passed.
- `pnpm test`: 269 passed across 17 files.
- `pnpm lint`: passed.
- `pnpm exec tsc --noEmit`: passed.
- `pnpm build`: passed with Next.js 16.3.0-canary.49.

## Public facades

- `lib/card-types.ts`: 43 exported type/interface declarations plus 20 exported
  runtime constants.
- `lib/card-runtime.ts`: 66 exported declarations plus
  `MAX_DOMAIN_LOADOUT_SIZE`, `CARD_ACTION_ERROR_CODES`, and `cardStateKey`.
- `lib/card-validation.ts`: `CardCatalogValidationIssue`,
  `validateCardCatalog`, and `assertValidCardCatalog`.

Direct facade consumers at baseline:

- `components/character-cards-panel.test.tsx`
- `components/character-cards-panel.tsx`
- `components/dice-roller.tsx`
- `components/player-character-container.tsx`
- `components/player-character-sheet.test.tsx`
- `components/player-character-sheet.tsx`
- `lib/beastform-catalog.test.ts`
- `lib/beastform-types.ts`
- `lib/card-catalog.test.ts`
- `lib/card-catalog.ts`
- `lib/card-roll-bridge.test.ts`
- `lib/card-roll-bridge.ts`
- `lib/card-runtime.test.ts`
- `lib/card-runtime.ts`
- `lib/card-ui.ts`
- `lib/card-validation.ts`
- `lib/player-character-record.test.ts`
- `lib/player-character-record.ts`
- `lib/ranger-companion.ts`
- `lib/subclass-advanced.test.ts`

The exact exported names remain protected by existing consumer compilation and
the public-contract regression suite added before extraction.

## Generated resource SHA-256

```text
55f8abaaf67d484286f197102b4fdb41559c0ffc97cdc6634ec795b8f6fdd297  resources/cards/content/en/ancestries.json
c839eefa3fa9ab4afe06a2712cb4fa57017ee138348a41c3a3e343bcd48ff031  resources/cards/content/en/beastforms.json
69bbd228b0cdf6cc9db5990a3bcf32e880a1827eca37da910affcfe77e9902d2  resources/cards/content/en/classes.json
5352160ec3372b682a83f4ada748be5202a5ae5101bd62bfea313d6fcc911aed  resources/cards/content/en/communities.json
11b58ddc6f5becbcf111c61ebe8e2e9079ea78ae528e6509e4bf10fe5cb17eff  resources/cards/content/en/domain-arcana.json
51cc422030e40955432cd0c18b0cc7b8b366a48db987d1374496e6874ad39411  resources/cards/content/en/domain-blade.json
6de1a6c8ef42d5d9e2e15a6d6b6023412347a5ba7b310b694d258d62421c8d56  resources/cards/content/en/domain-bone.json
bfea87e671caba7f814d7e416ab9b99ff643aa5cbe7eac0edcefdd59591d5976  resources/cards/content/en/domain-codex.json
ef8d7df8f7f80a1ed6d8fd62f4a9fe3f0fb15fa150319b22b4c7a526c70a3ce6  resources/cards/content/en/domain-grace.json
ce61997a1a9ccef59c20bfab7a70055d69659d162b41c7e5e338b0f099f4b7a0  resources/cards/content/en/domain-midnight.json
c36306d78568889c4aa9e83297206c9c17fd115a5da31b174151e9e64922e78d  resources/cards/content/en/domain-sage.json
e58bb19c25f50126641e561240243585b5c6ce9eb6d26f02c442f3be6b8cfbaa  resources/cards/content/en/domain-splendor.json
44c32f7ef8ebff08d0a6b32f9b71e18ff4403a4db8795ce72bf28ef922bd9f5b  resources/cards/content/en/domain-valor.json
c8341985ad04909cf5322d6d0032d270837f95db87bb5c3d04c3324530cd0c37  resources/cards/content/en/subclasses.json
c8b7fa7ab1c16bf32d5194defa7ac6886cfbbc2e40fcaba94adcbaabe123654e  resources/cards/definitions/ancestries.json
a9682073b10d40769941a3b7115cd91b7027a2104f2cedfee1d4608211474fa9  resources/cards/definitions/beastforms.json
be4b0264e32ab72446314ba1596172482f73186566afc9c62288e209945e49aa  resources/cards/definitions/classes.json
8c4e5b25597e1aed5705ce1676c59a408834b4bc8db9cfcdc3b05198ee93e141  resources/cards/definitions/communities.json
34d48c1d17c0d694c65a381342035fb081720ab35c2af79f28fe01e4b3fe52aa  resources/cards/definitions/domain-arcana.json
ede0e7c937deeec41c1edca7672cbdc5a9589509470cfe3a0523bafb87d205e7  resources/cards/definitions/domain-blade.json
e439aa21ad9c373a5c678b2df7f77c015e8b746041fcc308fc3fe25076040cc3  resources/cards/definitions/domain-bone.json
cf9a814287900cef699450f4915aacfd1298ea884c5d129575ed528ba224f37e  resources/cards/definitions/domain-codex.json
901b3256ae5f053040afbbd6d32c1bfa28b93cdab525f5c42dd6e3fddd3bf8d7  resources/cards/definitions/domain-grace.json
87f5150c85b59bc64a9b774b74bf34448793040705ae7dcd2d497a79189ad5b7  resources/cards/definitions/domain-midnight.json
97df098c3b5d5631d74ce9bcc533e6894ccfdf88e1048d9be4097e434f4d7c79  resources/cards/definitions/domain-sage.json
37f3c36054e7a9d20d27c1686fcf172130288251af185bd801c655451ca938f8  resources/cards/definitions/domain-splendor.json
f257a51973146f5ec7392050cf61ad259ba6a30fabe26605ac20b24cd97373c3  resources/cards/definitions/domain-valor.json
e91ea46e6f9afb5627c3bae6a9139f142ece4d8fabdc443cc907837f7654a751  resources/cards/definitions/subclasses.json
```

## Import direction

At baseline, consumers import only the three public facade files. The runtime
and validation implementations also import the public type facade because no
internal modules exist yet. The refactor's dependency test must preserve
consumer imports while prohibiting new internal modules from importing a
public facade to reach a sibling.

## Validation diagnostics

The catalog suite already covers multiple simultaneous defects, broken action
references, duplicate IDs, invalid expressions, unreachable mechanics,
conditions, state declarations, and resource bounds. The refactor adds focused
fixtures that assert the complete ordered `{ path, message }` result rather
than only matching individual messages.
