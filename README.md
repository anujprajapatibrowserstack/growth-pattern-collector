# BrowserStack Growth Patterns

A library of interactive wireframes showing how real products encourage sign-ups, upgrades, referrals and continued use. It is built as a BrowserStack internal tool on **DesignStack**, BrowserStack's design system, and is focused on one page: the patterns index.

**Yellow marks the growth pattern; neutral gray is the product context around it.** Each pattern has a working wireframe, a **Guide me** walkthrough that explains the growth choices step by step, and its original screenshot or recording where one can be shown. Light and dark themes are available from the top bar.

## What's in it

- **34 patterns from 8 companies**: Cloudflare (4), ElevenLabs (16), Gamma (5), GitHub (1), Linear (1), Notion (1), Steam (1) and Tally (5).
- **Index** (`?view=experiments`): large search, seven funnel-stage cards with counts, Company and Format filters, sort, and two columns of large pattern cards. Filters live in the URL.
- **Pattern page** (`?view=experiments&experiment=<id>`): back link, Wireframe / Original reference tabs, Guide me, Restart and full-screen mode.

There is no password, no component gallery and no semantic search service. Older `?view=kit` and `?view=guide` links open the index.

## Run locally

Use Node.js 22.12 or newer, plus npm.

```bash
npm ci
```

```bash
npm run dev
```

Open the address Vite prints (normally http://127.0.0.1:5173/).

```bash
npm run build
```

```bash
npm run preview
```

`npm run build` regenerates token CSS, validates token references, theme mappings and contrast pairs, runs TypeScript, then writes a static site to `dist/`. The build uses relative paths (`base: "./"`), so `dist/` works from any folder or host.

## Adding a pattern

Paste a screenshot, video or link and follow [the reference workflow](docs/reference-workflow.md). It covers the admission gate (a visible growth intervention, not just useful UI), capture rules, the wireframe, Guide me, the thumbnail, Design intent, the original reference and the index entry. [AGENTS.md](AGENTS.md) holds the project rules.

| Contract                                               | Covers                                                   |
| ------------------------------------------------------ | -------------------------------------------------------- |
| [Experiment rules](docs/experiment-rules.md)           | Source fidelity, proportions, containers and behavior    |
| [Growth education](docs/growth-education.md)           | Amber growth containers, neutral context and Guide me    |
| [Colour tokens](docs/tokens.md)                        | DesignStack roles, theme boundaries and contrast checks  |
| [Index design](docs/index-design.md)                   | Shell, cards, filters, direct links and reference viewer |
| [Design intent](docs/design-intent.md)                 | The shared growth taxonomy and metadata fields           |
| [Record template](docs/templates/experiment-record.md) | The short evidence and decision record                   |

## Where to work

| Path                                       | Purpose                                                        |
| ------------------------------------------ | -------------------------------------------------------------- |
| `src/components/bstack-shell.tsx`          | BrowserStack top nav, theme toggle, back link                  |
| `src/components/kit.tsx`                   | DesignStack component recipes (Button, Badge, Input, Tabs…)    |
| `src/components/growth-theme.css`          | `growth-scope` / `growth-context` alias mapping                |
| `src/components/growth-education.tsx`      | Guide me (Driver.js) and the colour key                        |
| `src/tokens.json` → `src/tokens.css`       | DesignStack token source and generated CSS (never hand-edit)   |
| `src/experiments/directory.tsx`            | The patterns index                                             |
| `src/experiments/experiment-workspace.tsx` | The pattern page                                               |
| `src/experiments/registry.ts`              | Pattern registry; source metadata lives beside each experiment |
| `src/experiments/descriptions.ts`          | Extra keyword-search descriptions                              |
| `src/experiments/reference-manifest.ts`    | Original-reference assets and availability                     |
| `docs/experiments/`                        | Evidence and decision record for each pattern                  |

## Design system

Tokens follow DesignStack's Tailwind theme (`tailwind-config/_default-theme.scss` in `browserstack/design`): `base` gray for surfaces, text and borders, `brand` blue for primary actions, links and focus, `attention` amber for warnings, plus `danger`, `success` and `info`, and the library's lemon `yellow` ramp for growth components; 4/6/8px radii, DesignStack shadows and Inter. Edit `src/tokens.json`, then run:

```bash
npm run tokens:build
```

```bash
npm run tokens:check
```

Use semantic utilities (`bg-card`, `text-muted-foreground`, `border-border`, `bg-primary`…) rather than raw palette shades. `growth-scope` and `growth-context` only switch aliases; every boundary also paints its own surface and foreground. Dark mode overrides live in `themes.dark` in `src/tokens.json`; `src/theme.ts` owns the toggle. See [Colour tokens](docs/tokens.md).

## Original references

The Notion and Steam recordings and the GitHub event screenshot are public and ship in `public/references/`. Private account captures (ElevenLabs, Cloudflare, Gamma, Tally, Linear) stay in the gitignored `local-references/` folder and are served by the development server. They are never committed or built into `dist/`; the public site shows a short notice in their place. `npm run build:claude` copies the allowlisted screenshots present in `local-references/` into `dist-claude/` for Anuj's private Claude artifact.

## Publishing

Work locally first; publish only when explicitly requested for the current revision. `.github/workflows/deploy.yml` builds and deploys `dist/` to GitHub Pages when run manually from the Actions tab (**Deploy growth patterns**). Pushing does not deploy anything.

For a private Claude artifact, build with `npm run build:claude` and publish `dist-claude/`. Claude's viewer owns the page address and blocks links that change it, so this build keeps the current view in memory: patterns, filters, Guide me and Original reference all work, but a pattern has no shareable direct URL there. Embedded wireframes still load as `./index.html?…&embed=1`. See `src/route.ts`.

## Accessibility

The target is WCAG 2.2 AA. This is a development target, not a certification. For a development-only axe check, add `audit=1` to the index or a pattern URL and read `GROWTH_PATTERNS_A11Y` in the browser console. The token check covers declared colour pairs; rendered states still need visual and keyboard review.

## Stack

React 19, TypeScript, Vite, Tailwind CSS v4, Radix UI primitives, Lucide icons, Driver.js and Inter.
