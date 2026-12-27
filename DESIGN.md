# Prism design system

Prism is a focused technical interview study tool. Use Material 3 as the foundation and Material 3 Expressive selectively to communicate hierarchy and state. Reading should be calm; studying, answering and navigating should be effortless.

## Theme

- Angular Material 22.3.5 and matching CDK. The sole Material theme is `src/styles/theme.scss`, using the public `mat.theme()` API for color, typography and density.
- `src/styles/_theme-colors.scss` is the official Angular Material schematic output from Prism's existing indigo (#4444D0), amber (#B07D00) and warm neutral (#77766F) seeds. Regenerate with `ng generate @angular/material:theme-color` when the identity changes; do not hand-edit the tonal palette.
- Light/dark tokens adapt through CSS `color-scheme`. The existing ThemeService and first-paint class preserve explicit light, dark and system preferences across screens and overlays.
- Use `--mat-sys-primary` with `--mat-sys-on-primary` for the primary action; `--mat-sys-primary-container` with `--mat-sys-on-primary-container` for containing related emphasis. Use `surface`, surface-container levels, `on-surface`, `on-surface-variant`, `outline` and `outline-variant` for hierarchy, and paired error roles for errors.
- All Material component customization must use public theming/override mixins. Never depend on private Material DOM or CSS class names.
- Screen styles consume Material system roles directly; compatibility aliases remain for stored category swatch values and legacy content. Success and source-code syntax colors are explicitly app-specific roles because Material does not define them.

## Typography and layout

- DM Sans is the plain UI font; Fraunces is the brand/display font; JetBrains Mono is for code. Use Material type roles, with readable line height for long study content. Do not shrink text to compensate for a crowded layout.
- Density is 0: prioritize comfortable controls. Use the existing 4px spacing scale for responsive layout; space related elements closer and separate independent sections.
- Use Material system shape tokens. Prefer tonal containment over nested cards, unnecessary outlines and shadows. Tailwind remains for layout utilities; visual appearance belongs to the theme and public Material components.

## Interaction and accessibility

- Primary actions should be easy to identify at a glance. Use color, size, shape and motion in response to a real state or task, not as ornament. Keep familiar navigation and keyboard patterns.
- Aim for WCAG 2.2 AA: normal text at least 4.5:1, large text at least 3:1, necessary non-text boundaries 3:1. Design touch controls around 44–48 CSS pixels (AA minimum 24 CSS pixels subject to exceptions). Support semantic labels, visible and unobscured keyboard focus, responsive text and reduced motion.
- No decorative gradients, glows or idle animations, filler, emoji icons or unnecessary wrappers. Prefer Material components over hand-built equivalents; share only real repeated patterns.
- Angular Material does not promise every newly published Expressive component or motion system. Use verified native APIs; evaluate libraries only with explicit approval.

## Migration sequence

1. Foundation: Angular Material, one theme, existing screen token compatibility, contrast and theme regression checks.
2. Shared components: native Material buttons, selection controls, form fields, overlay dialogs, account menu, progress and feedback. Reuse the thin template-dialog adapter for existing conditional forms; retain Signal Forms, Monaco, Markdown, and data behavior.
3. Screens: compact native category picker on phones; persistent topic rail on desktop; tonal topic progress overview; single flashcard reveal; focused simulation timer; compact auth/preferences and admin menus. Keep study progress, drafts, checked deletion and the Monaco/Markdown content systems intact.

Run lint, tests and production build after each phase. Verify responsive light/dark rendering and interaction before publishing.

References: [Angular Material theming](https://github.com/angular/components/blob/main/guides/theming.md), [custom components/system tokens](https://github.com/angular/components/blob/main/guides/theming-your-components.md), [Material 3 foundations](https://m3.material.io/foundations), [Google's Material 3 Expressive research](https://design.google/library/expressive-material-design-google-research), [WCAG 2.2](https://www.w3.org/TR/WCAG22/).

## Task-first experience — pilot

The Aujourd’hui landing screen uses the existing catalog, account preferences and viewed IDs to recommend the next unread question. Display only factual reading progress, never readiness or mastery. The primary action opens that question without automatically opening Deep Dive; the previous deep-link behavior remains available. The daily challenge uses the existing deterministic, cross-category selection. Simulation still explicitly starts its timer. No learner, admin or catalog API changes, new libraries, or invented daily completion data.

Scope: new home and entry points into existing study flows. Only expose implemented destinations; the full responsive Explorer, Practice and Library navigation will be introduced when those screens are migrated and reviewed.

## Task-first experience — Explorer

Explorer is a dedicated catalog destination. Topics use an accessible Material navigation list, with counts based on the current catalog. Questions are grouped by their existing sections; search shows compact question titles and matching topic names. Opening an answer is deliberate so browsing titles alone cannot count as a viewed answer. At compact widths the answer replaces the list; wider windows retain a list/detail layout. Browser navigation and shareable selected-question URLs preserve search and topic context. Deep Dive remains available without leaving this context.

Reading all answers, flashcards, simulation, shuffle, and topic favorites remain available through explicit controls. Continuous reading uses the original question list and retains its behavior. Search is still local to the loaded catalog and uses the existing question-title matching; topic title suggestions are an additional local navigation aid.

### Practice (S’entraîner)
- One dedicated route, with a native subject selector and three modes. Today and Explorer shortcuts open the selected activity directly; original reading/list deep links remain available.
- One question per step, intentional reveal, previous/skip/next, position (not mastery), and an honest session recap. The existing daily selection is frozen for the session; simulation remains manually started, pausable and timed with the existing monotonic clock.
- Use Material buttons, navigation lists, form fields and progress tokens. A contained primary timer marks an active simulation; question actions remain calm. No invented Expressive API or new library.
- [Material 3 foundations](https://m3.material.io/foundations), [buttons](https://m3.material.io/components/buttons/guidelines), [progress indicators](https://m3.material.io/components/progress-indicators/guidelines), [Google Expressive research](https://design.google/library/expressive-material-design-google-research) and [WCAG 2.2](https://www.w3.org/TR/WCAG22/).
The Material component guideline pages require JavaScript in the text reader. The verified official implementation references are [Angular Material lists](https://github.com/angular/components/blob/main/src/material/list/list.md), [buttons](https://github.com/angular/components/blob/main/src/material/button/button.md), and [progress bars](https://github.com/angular/components/blob/main/src/material/progress-bar/progress-bar.md).

### Bibliothèque and navigation
- Favorites and nonempty personal notes form one deduplicated, account-scoped collection. Filter by type or subject, and search within titles, topics and notes locally (searching personal notes does not put text in the URL).
- On compact and medium widths, open a saved question in a focused reader; at 840px and above, retain the list next to the question and editable note. Removing a favorite or clearing a note never forcibly closes the current reader. Original favorite routes continue to work.
- Four stable destinations with real RouterLink anchors, an explicit current-page state, semantic navigation, a bottom bar on compact screens and top navigation on wider screens. Focused practice sessions retain their own exit action. Angular Material provides text buttons and their state layers, but no official M3 navigation-bar/rail component in the installed version; the app composes a semantic navigation landmark with documented button APIs and system tokens rather than inventing one.
- [M3 navigation bar](https://m3.material.io/components/navigation-bar/guidelines), [canonical layouts](https://m3.material.io/foundations/layout/canonical-layouts), [Angular Material lists](https://github.com/angular/components/blob/main/src/material/list/list.md), [buttons](https://github.com/angular/components/blob/main/src/material/button/button.md), [button toggles](https://github.com/angular/components/blob/main/src/material/button-toggle/button-toggle.md), and [WCAG 2.2](https://www.w3.org/TR/WCAG22/). M3 web pages require JavaScript in the text reader; the underlying Angular component references are available.

### Cross-screen polish
- Remove duplicate destination shortcuts from Today and Practice now that the stable primary navigation is present; retain the one-tap recommended simulation, reading and daily challenge.
- Direct reading is a focused question flow, with the real question position, previous/next navigation and a focus reset when the question changes. Favorites, notes and Deep Dive remain available.
- Keep legacy continuous-reading, multi-card, daily-list and simulation URLs and their existing features. Replace the duplicate category rail/horizontal study toolbar with a native subject selector and one accessible Material menu. Mode filters are reflected in the route; changing a secondary filter does not restart a running simulation. Empty favorites have a recovery action.
- [Angular Material menu](https://github.com/angular/components/blob/main/src/material/menu/menu.md), [button variants](https://github.com/angular/components/blob/main/src/material/button/button.md), [Material 3 usability](https://m3.material.io/foundations/usability), [Google Expressive research](https://design.google/library/expressive-material-design-google-research), [WCAG 2.2](https://www.w3.org/TR/WCAG22/). No new design-system dependency or speculative API.
The M3 usability page was JavaScript-only in the text reader; Google’s Expressive research and Angular’s official menu implementation documentation were readable. The menu retains native focus restoration and keyboard interaction. The same outlined account action stays secondary throughout study views.

### Expressive study actions and intelligent defaults
- Reuse the account-scoped saved-question union for Library, Today and a focused review session. One tap starts reviewing the selected saved collection (all, favorites or notes, optionally a subject); local note search terms never enter the route. The deck snapshots after account loading, never contains note text, and resets on an account change.
- Continue the most relevant partially viewed subject first; a topic flashcard session starts at its first unread question and keeps earlier cards reachable. Fully viewed subjects can be reviewed from the beginning. Labels use factual viewed/revealed counts, not inferred proficiency.
- Reserve large rounded-rectangle filled buttons for actions that advance study, with smaller tonal/outlined alternatives. Thicker rounded Material progress tracks reflect real reading progress or session position. A tertiary-container daily challenge and active simulation clock distinguish activities without decorative colors. The reveal action has no extra enclosing colored card.
- [Google Material 3 Expressive research](https://design.google/library/expressive-material-design-google-research), [Angular Material theming](https://github.com/angular/components/blob/main/guides/theming.md), [buttons](https://github.com/angular/components/blob/main/src/material/button/button.md), and [progress bars](https://github.com/angular/components/blob/main/src/material/progress-bar/progress-bar.md). Installed Angular Material 22.3.5 exposes button height/shape and progress track height/shape overrides; no official expressive spring, morphing shapes, or wavy indicator API was found (see [Angular Material Expressive tracking issue](https://github.com/angular/components/issues/31206)). Those effects are not emulated or claimed. No third-party UI kit.
- Explorer topic pages now offer the next unread question directly, with visible actual progress; continuous reading remains available in the existing Options menu. Today prioritizes a saved-collection review shortcut when there is something to review.
