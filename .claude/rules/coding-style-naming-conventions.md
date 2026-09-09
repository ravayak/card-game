# Style de code et conventions de nommage

- **TypeScript partout** (`.ts` / `.tsx`), mode strict. Composants React fonctionnels, hooks pour la logique à état.
- **Tout identifiant est en anglais** — variables, fonctions, types, fichiers, clés JSON. Voir [`language.md`](./language.md) et son glossaire du domaine : un concept, un mot, jamais de synonyme.
- Indentation à **2 espaces**, guillemets simples, exports explicites. Les exports par défaut restent réservés aux fichiers de route Next.js.
- **Composants** en `PascalCase` · **hooks** en `useXyz` · **modules utilitaires** en `kebab-case` (`square-name.ts`).
- Les styles vivent dans des classes Tailwind ; les primitives partagées dans `apps/web/components/ui`.
- **Pas de nombre en dur dans le moteur** (ADR-04) : tout ce qui se règle vit dans la configuration injectée.
