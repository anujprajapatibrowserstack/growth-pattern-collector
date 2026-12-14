# Working on BrowserStack Growth Patterns

This is Anuj's growth-pattern library, rebuilt as a BrowserStack internal tool on **DesignStack**. It is a single, focused patterns index: interactive wireframes of how real products encourage sign-ups, upgrades, referrals and continued use. Preserve product structure, useful copy, context, and observed behavior; simplify visual identity so the design problem stays clear.

## Default task: reference to indexed pattern

When Anuj pastes a screenshot, video, or link into this project, follow **[docs/reference-workflow.md](docs/reference-workflow.md)** end to end unless the request explicitly has a different scope. First apply the growth-pattern admission gate. A qualifying reference becomes an interactive wireframe, its original references, Guide me explanations, a meaningful thumbnail, structured design intent, and an individual item in the filterable index. Research notes alone are not completion for an admitted pattern. Do not add ordinary product functionality merely by assigning it a growth metric. Explicit event advertising and product/service cross-sell promotions qualify when they present an offer and invite action, including toward an external destination; apply the evidence and classification limits in the canonical workflow.

That document is the canonical sequence. Use these focused contracts when needed:

- [Experiment rules](docs/experiment-rules.md): source fidelity, proportions, containers, behavior, and iteration.
- [Growth education](docs/growth-education.md): amber growth components, neutral context, and Guide me.
- [Colour tokens](docs/tokens.md): DesignStack roles, theme boundaries, component recipes, and contrast verification.
- [Index design](docs/index-design.md): the BrowserStack shell, cards, filters, direct links, and the reference viewer.
- [Design intent](docs/design-intent.md): the shared taxonomy and metadata fields.
- [Experiment record template](docs/templates/experiment-record.md): the short evidence and decision record.

Record intent and assumptions, then proceed with the supported work. Ask only when a material blocker remains. Update an existing experiment when its intent continues; keep its ID, original addition date, and links unless the user removes it from the active library. Save reusable corrections in the relevant contract, with source-specific choices in the experiment record. These rules persist within this repository; do not claim memory outside it.

## Non-negotiable defaults

- **One page.** The patterns index is the first and only page. Do not reintroduce a component gallery, foundations page, growth-guide page, collection browser, curator or search service. Pattern pages (`?view=experiments&experiment=<id>`) open from the index.
- **Looks like a BrowserStack tool.** Use the shared shell in `src/components/bstack-shell.tsx`: dark top navigation with the BrowserStack globe and **Growth Patterns**, white left rail, DesignStack page heading with breadcrumb and underline tabs, white cards with `shadow-sm`. No other branding, no invented products or account menus.
- **No password and no Jev.** The site is a plain static build. Do not add a login gate, Cloudflare Worker, TypeSafe/Jev calls or any model service. Search is keyword-only in the browser.
- Capture **full-screen context**: the entire visible application/browser content viewport, including surrounding navigation, columns, and panels. Do not crop captures to the growth component. Keep original media unchanged; full-page captures are supplemental when useful. Follow the capture rules in the canonical workflow for video, private references, and already-cropped inputs.
- Keep reference proportions and meaningful containers. Abstract irrelevant inner content without erasing placement, page density, clipping boundaries, or scroll relationships. An explicit request for a plain backdrop takes precedence.
- Use DesignStack's amber `attention` palette for the complete visible card, modal, banner, or panel that contains the studied growth mechanism, through shared `--growth-*` tokens and `growth-scope`. Avoid partial amber insets within one cohesive container: include its header, controls, body, illustration, and footer. Keep the surrounding product environment and library controls neutral (DesignStack gray, blue primary actions); thumbnails follow the same boundaries. Guide me may explain a specific child region without giving it a separate color boundary.
- **Guide me is the only growth explanation interface.** Use shared Driver.js targets and the visible color key. Do not add `?` buttons, growth tooltips, pinned help popovers, or a second explanation layer. Preserve original product copy and state-aware guidance. Write Guide me tips in plain language: a short heading and one or two brief sentences about the visible choice and why it helps. Keep jargon and detailed analysis in the experiment notes; follow the writing limits in docs/growth-education.md.
- Each admitted growth pattern is a normal index item with a stable direct URL, Goal/Company/Format filtering, design intent, and Original reference toggle. Require a visible growth intervention; clear navigation, useful task controls, reduced friction, or a speculative metric alone do not qualify. Explicit requests for a specific reconstruction or inclusion override this default. Keep removed items out of the active catalog and routes while preserving source research. A source collection may hold research but must not become a mandatory browsing parent.

## Implementation

- React, TypeScript, Vite, Tailwind CSS v4, Radix primitives, Lucide icons and Driver.js. Inter is bundled through `@fontsource-variable/inter`.
- Reuse `src/components/kit.tsx` (DesignStack recipes: Button, Badge, Input, Select, Tabs, Dialog…), `src/components/patterns.tsx` and `src/components/bstack-shell.tsx` before introducing controls or local variants. `DesignIntent` owns its field icons. Put experiment-specific code under `src/experiments/`.
- Use semantic tokens from `src/tokens.json`, which follows DesignStack (`base` gray, `brand` blue, `attention` amber, `danger`, `success`; 4/6/8px radii; DesignStack shadows). Regenerate `src/tokens.css` with `npm run tokens:build`; never edit it by hand. Theme scopes only select aliases: paint each boundary with an explicit surface/foreground pair. Use the standard `ring` for focus everywhere except genuinely dark `inverse` surfaces. Fix token, theme, and component problems centrally at their owning layer, then check real rendered states. Keep motion token-based and support reduced motion.
- Keep example headings unnumbered. Do not add decorative crosses, eyebrows, rulers, card status/type text, separator dots, or reference-count footers.
- Use semantic HTML, accessible names, keyboard operation, visible focus, and meaningful states. A passing build does not establish sound layout or motion; inspect the visible result and record only completed checks.
- Keep targeted edits scoped to the requested relationship. Preserve unrelated composition, original copy, and saved tuning values. Tuning is optional and development-only; do not add an editor to every experiment.
- Apply relevant installed design or animation skills when useful. An advisory workflow must not turn an authorized implementation into an unnecessary approval detour.

## Local work, originals, and publishing

- Design and review locally first. Keep the local preview available. Local saves and commits are allowed; publish only when Anuj explicitly requests the current revision. Prior deployments do not authorize later publishing.
- The build is a portable static site (`base: "./"`). `.github/workflows/deploy.yml` deploys `dist/` to GitHub Pages only when run manually; a push deploys nothing.
- Preserve original references locally as part of this workflow. Private account/workspace captures (ElevenLabs, Cloudflare, Gamma, Tally, Linear) stay in the gitignored `local-references/` folder, served only by the development endpoint. Because the site has no password, they are never copied into git, `public/`, or the build; production shows a private-capture notice instead. Never expose private transfer URLs or local paths. Publishing a private original requires Anuj's explicit, specific authorization.
- The public reference exceptions are the supplied Notion and Steam recordings and the GitHub event screenshot in `public/references/`. Preserve provenance for the private archives.
- Persist accepted tuning values to project source and exclude the editor from production.
- The earlier password-protected Cloudflare deployment, its Worker and the Jev search service were retired in the BrowserStack rebuild. Dated review records under `docs/reviews/` describe that history; they are not current instructions.
