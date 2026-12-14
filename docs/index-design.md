# Pattern index

## Purpose

This is a curated growth-pattern reference library, presented as a BrowserStack internal tool built with DesignStack. Its main jobs are to recognize a growth intervention, find a relevant pattern, open its wireframe or source, and return later without losing context. Clear hierarchy and precise behavior matter more than ornament.

This document owns the index and reference-viewer contract. Follow [Reference workflow](reference-workflow.md) for the end-to-end process from a pasted reference to a locally reviewed index item.

## Page structure

The patterns index is the only page. There is no component gallery, growth guide page, collection browser or search service. Older `?view=kit`, `?view=guide` and collection links fall back to the index; experiment links keep working.

- **Top navigation** (`TopNav` in `src/components/bstack-shell.tsx`): the dark DesignStack product bar with the BrowserStack globe, “BrowserStack”, and the product name **Growth Patterns**. The logo returns to the index. Do not add other products, account menus or invented navigation.
- **Left rail** (desktop): **Growth goal** and **Company** sections with counts. Selecting an item filters the single result list. Under 1024px the rail is replaced by two Selects above the results.
- **Page heading**: title **Growth patterns**, one sentence explaining the amber/neutral distinction, a meta row (pattern count, company count, last update) and underline **format** tabs (All formats, Single screen, Multi-step flow, Interactive experience) with counts.
- **Toolbar**: keyword search, result count, **Clear all** when filters are active, the growth colour key, and Sort.
- **Card grid**: one column on narrow screens, two at `md`, three at `xl`.

Use `?view=experiments` for the index and `?view=experiments&experiment=<id>` for a pattern. Filters live in `q`, `goal`, `type`, `source` and `sort`. Keep them in experiment return links and breadcrumbs.

## Cards

- White DesignStack card (`bg-card`, `border-border`, 8px radius, `shadow-sm`). The thumbnail sits in a `surface-sunken` well at a consistent landscape ratio with even padding; do not tune gutters per entry.
- Previews are recognition aids. Preserve the full composition and the containers that explain the focal component's placement; do not crop it into isolation or inflate it. Amber marks the studied intervention and neutral the context. Keep previews static and lightweight; do not mount live experiments in the index.
- Under the preview: a quiet “Company · Format” line, the title (the card's single stretched link), a short task-focused summary, the amber goal badge and “Added 13 Oct 2026”. Store the original local-calendar addition date in `addedAt`, independently of `updatedAt`.
- Use plain, recognizable names and preserve existing IDs. Treat library titles and descriptions as navigation copy; never rewrite original copy preserved inside an experiment.
- No status text, separator dots, recording counts, reference footers or decorative eyebrows on cards. The full Design intent record lives on the pattern page.

## Pattern page

- Breadcrumb **Growth patterns › Company › Title**. Company links to the index filtered by that company; Growth patterns restores the previous filters.
- DesignStack page heading with title, summary, amber goal badge, company, format and added date, then underline tabs **Wireframe / Original reference**.
- The wireframe sits in a white card with a toolbar: colour key, Guide me state, Restart, Full screen and **Guide me** (primary).
- **Design intent** and **About this wireframe** are open/closed disclosure cards below. Design intent goal links open the index filtered by that goal.

## Design intent

Preserve the structured classification in [the data contract](design-intent.md): Goal, Also supports when present, Who it’s for, What people do, How it may help, Format, and What to measure, with reasoning and measurement limits as a plain footnote. Use the shared `DesignIntent` renderer and its Lucide field icons (Target, GitBranch, Users, Route, Cog, PanelsTopLeft, ChartColumn) beside visible labels.

Keep the eight growth categories and three overarching outcomes unchanged; `src/growth/taxonomy.ts` is the source for their names and meaning. Proposed outcomes are hypotheses, not claims of observed improvement.

## Find and return

- Search is keyword-only and runs in the browser over titles, company, summaries, `src/experiments/descriptions.ts`, focus, observed behavior, original copy and design-intent fields. All words must match. There is no semantic search, model service or search Worker.
- Goal filters match primary and secondary goals. Counts are faceted: each group counts results under the other active filters. Show only goals with coverage in the active catalog, in taxonomy order.
- Offer **Recently updated** and **Name A–Z** sort, plus **Best match** while a query is present.
- Show the result count and an empty state with one clear reset action. Preserve filters while editing the query.
- Rail items, tabs and Selects are keyboard-operable with visible focus and `aria-pressed`/selected state. Icons accompany visible labels.

## Original references

Use one shared **Wireframe / Original reference** view, driven by asset metadata in `reference-manifest.ts`. Each record identifies the media type, label, original filename, source and availability. URLs are relative so the static build works from any base path.

Videos have native controls, a poster and no autoplay. Images and videos keep their natural aspect ratio and full frame. Multiple assets form a labeled sequence. Opening a reference directly must not flash the wireframe's modal first. Switching views must not leave hidden video playing.

The public originals are the Notion and Steam recordings and the GitHub event screenshot; they ship in `public/references/`. The three separate Steam queue screenshots are unavailable as files; state that plainly.

Private account and workspace captures (ElevenLabs, Cloudflare, Gamma, Tally, Linear) stay in the gitignored `local-references/` folder and are served only by the development endpoint. The published library has no password, so it never contains them: production shows “Private capture, kept out of the published library” in their place. Do not expose private attachment URLs or local paths.

## Ownership and publishing

Admit a reference only when it establishes a specific growth intervention, following [Reference workflow](reference-workflow.md). Explicit user requests for a specific reconstruction or inclusion override the default. Each admitted pattern is a normal, independently filterable item; do not bundle a product's patterns into one card or make a source collection a required browsing parent. A deliberately removed ID must not keep opening through a direct, embedded or legacy route.

The active catalog holds **34 patterns from 8 companies**. The [dated curation record](reviews/2026-10-04/index-curation.md) explains earlier removals.

Registry metadata owns the title, company, stable added date, update date, preview choice, scope, classification and asset relationships. Shared components own the shell, card composition, design-intent rendering and media viewing. Individual experiments own their behavior and original copy.

Work locally first. Publish only after Anuj explicitly requests the current revision. The GitHub Pages workflow is manual (`workflow_dispatch`) and builds the static site without private originals.

## Review criteria

The revised composition and viewer need their own checks; earlier build and accessibility results do not verify them.

- Recognize each experiment from its thumbnail, source, and title.
- Find an entry through the goal row, source, format, or search, and recover from an empty result. Confirm that inactive/removed entries do not affect counts, search, available goals, or direct routes.
- Open the wireframe or original reference directly; return with search and filters intact.
- Expand design intent without navigation or conflicting card targets.
- Operate filters, links, disclosures, reference switching, and media controls by keyboard with visible focus.
- Check narrow reflow at 320px and a representative desktop width, including long titles and expanded details.
- Check video playback and pause behavior when changing views, direct-link refresh, and media URLs in a production build.
- Record only completed checks. Treat automated accessibility findings as evidence for the tested states, not certification.

## Historical review — 2026-10-03

- Production build passes, including TypeScript and all 127 defined token contrast pairs.
- Reviewed the gallery at desktop and 320px. The page has no horizontal overflow at 320px; reference media and the embedded Notion modal fit the narrow frame.
- Verified search, combined goal/type filters, empty-state reset, alphabetical sorting, keyboard disclosure, and filter persistence after opening and returning from an experiment.
- Both original recordings load without media errors and remain paused on entry. Steam playback works; switching to the wireframe unmounts the video. Production copies match the included originals byte-for-byte.
- Direct original-reference URLs load the media view. Keyboard arrow/Enter navigation switches views. The Steam queue remains on game 2 and Notion remains on Skills after a reference round trip.
- Axe reported no violations in the tested index and Notion reference states. Manual-review items were color contrast and video captions; both source recordings have no audio track. These checks do not establish full accessibility conformance or test every future media type.
- Code review found no blockers in filter context, reference routing, state preservation, inactive panels, playback cleanup, or GitHub Pages asset paths.

This historical review predates later additions and does not verify subsequent revisions. Publication status must be checked for the current revision.
