# bipe-web

The public website for Bipe, bipe.chat. pt-BR first, English under `/en/`.

```bash
pnpm install
pnpm build
pnpm preview
```

Clone [bipe-shared](https://github.com/bipe-chat/bipe-shared) and [bipe-app](https://github.com/bipe-chat/bipe-app) next to this repo (`../bipe-shared`, `../bipe-app`). `pnpm build` reads both.

- Page content, feature status and download links come from `../bipe-shared/product/`. Do not write them into a page.
- The site is static. Each page is prerendered to HTML, and a `.md` twin sits beside it. pt-BR is at `/`, English under `/en/`.
- Generated files (`.generated/`) are not edited by hand.

`AGENTS.md` has the full rules.

## Licence and contributing

AGPL-3.0-only, see [LICENSE](LICENSE). Contributions need a DCO sign-off (`git commit -s`): see the [Bipe contributing guide](https://github.com/bipe-chat/.github/blob/main/CONTRIBUTING.md). The Bipe name and logo are not covered by the licence: see [TRADEMARKS.md](https://github.com/bipe-chat/.github/blob/main/TRADEMARKS.md).
