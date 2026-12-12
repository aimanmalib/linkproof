# DESIGN

Read this before writing a screen. It is the contract the code follows, and the tests enforce the parts that can be measured.

## The first screen

A stranger decides in the first screen whether to keep looking. In this order, and nothing else:

1. **One sentence that names the problem** (`home.title`): "The link works. The card it shares is broken."
2. **What the product is, for whom** (`home.lead`): a Jira app for marketing teams.
3. **One primary action** (`home.primary` → `#check`, the live checker) and one outlined action (the judge guide).
4. **How it checks, in one sentence** (`home.how`): the mechanism, not a slogan.
5. **The product**: the real share card of `/demo/no-image` (tags read from the served file, `lib/demo-tags.ts`) in a drawn phone
   on wider screens, its checks stamped beside it. The hero rests on the conflict: the image check fails.

Above it sits the event strip (`notice.*`): what this build is and what the checker can read; slides / video / source links
appear when `kit.config.json` sets them.

## One vertical flow

`/` (pitch → checker → video when `video` is set → install + what is real) → `/judges` (docs/JUDGES.md, generated into
`data/judges.json` by `scripts/judges-laman.mjs` at the repo root). The checker (`components/check/checker.tsx`) runs the Jira
app's engine, bundled for the browser into `lib/engine/linkproof-engine.min.js` (`scripts/enjin-laman.mjs`, D51), on the five
`/demo/` pages of this origin; results read in the panel's order (card, robots, indexing, redirects, UTM). Before
`site.publicAt` all of this sits behind the preview token; `/demo/`, `/privacy`, `/support` are always open.

## Tokens

Values are measured, not picked. Chain: `design/tokens.json` (values) + `kit.config.json` (this entry's identity)
→ `npm run tokens` → `app/tokens.css` + `app/icon.svg` → mapped to Tailwind names in `app/globals.css`.
Change the look by editing the two JSON files. Components contain no colour or size literal (`npm test` fails if one appears).

| Role | Tailwind name | Light value | Use |
|---|---|---|---|
| Page | `background` | `#fffcf6` | page, cards, device screens |
| Ink | `foreground` | `#181818` | text, rules, device bezels, selected state |
| Accent | `primary` | `#ff2f00` | the one primary button, progress, the stamp. Never body text (3.6:1) |
| Accent soft | `accent` | `#ffdfd4` | reserved for emphasis backgrounds |
| Quiet fill | `secondary`, `muted` | ink 6 % / 4 % on page | chat bubbles, secondary badges |
| Rule | `border`, `input` | `#e3e1db`, ink 28 % | table rows, field outlines |

One theme (`kit.config.json` → `theme`). One accent. Set `accent` to a hex to rebrand; text on the accent is chosen by measured contrast.

**Type.** Figtree for everything, Geist Mono for data only (money, clock, ids, links). Self-hosted in `public/fonts`, OFL.
Seven sizes, fluid between phone (390 px) and desktop (1440 px): `text-7xl` hero · `text-3xl` page and section titles ·
`text-xl` sub-headings and captions · `text-lg` lead · `text-base` body · `text-sm` notes and controls · `text-xs` small data.
Headlines are bold with `tracking-display`. Sentence case everywhere. Lines stay under about 70 characters (`max-w-prose`).

**Space.** Tailwind's spacing scale on an 8 px unit; `mt-section` / `pt-section` between sections; `max-w-content` (1280 px) page width.
**Shape.** Radius from `kit.config.json` (`radius`), scaled per role (`rounded-lg` controls, `rounded-xl` cards, `rounded-frame` devices).
Flat surfaces: a border OR the one frame shadow, never both, and no card inside a card.

## Components

`components/ui` is shadcn/ui (add more with `npx shadcn@latest add <name>`; keep every control at least `h-touch`).
`components/kit` is reusable across entries. `components/product` is the sample product and is what you replace.

| Kit component | What it is for |
|---|---|
| `PhoneFrame`, `BrowserFrame` | The product shown as itself, in CSS-only frames |
| `Stepper` (rail, list) | Timed stepper: the bar fills for as long as the step takes |
| `CountUp` | A number that climbs to its new value (money, clock) |
| `Stamp` | The outcome landing, in one word |
| `Segmented` | Two to four exclusive choices, as native radios |
| `NoticeBar`, `BuildStatus` | The honest strip on top, the honest table at the bottom |
| `LangToggle`, `Providers`, `useT()` | Language switch and text lookup |

`lib/run.ts` is the state machine that plays one run against the clock; hero, judge path and stage all read it.
`data/demo.json` holds steps, timings, scenarios and seed rows.

## Motion

- Animate `transform` and `opacity` only. No animated `filter: blur` or `backdrop-filter` (it crashes WebKit), no glass header.
- One unprompted moment per page: the hero run plays once. Everything else answers an action.
- The wow is something that moves and means something: several devices in one screen, a stepper against a clock, a total that climbs.
- `prefers-reduced-motion`: transforms are dropped and the hero shows its end state. State still changes.

## Every screen has all its states

Empty, working, done, and at least one failure that says what happened and what to do next, in the interface's voice.
Buttons say what they do, and the toast repeats the same words. Errors do not apologise and are never vague.
Focus moves to the heading when the state changes; status text is `aria-live`. Every tappable thing is at least 44 px.

## Words

All visible text lives in `messages/en.json` and `messages/ms.json` (same keys, tested). No text in components.
`{name}` and `{event}` come from `kit.config.json`. Name things the way the user would, not the way the system is built.

## Not here

Purple or blue gradients, emoji as icons, a grid of identical cards, rows of decorative line icons, eyebrow labels in capitals,
decorative numbering (01 / 02 / 03), stock photos, "seamless / unlock / revolutionize", fonts or icons from a third-party CDN.

## Starting a new entry from this

1. `kit.config.json`: name, slug, event, URL, repo, accent, radius.
2. `messages/*.json`: the problem sentence first, then the rest. Both languages.
3. `data/demo.json` and `components/product/`: your steps, your scenarios, your three screens.
4. `npm run tokens && npm test && npm run build && npm run e2e`, then `npm run og` for the share card.
5. Update the "What is real in this build" rows (`data/demo.json` → `build`) every time scope changes.
