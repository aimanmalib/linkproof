# Linkproof site

The public site of Linkproof, a Jira app that checks campaign links before launch: the waiting page, the five `/demo/` pages the
app checks, `/privacy` and `/support`, and the full site with a live checker (open since `site.publicAt`; a preview token opened it before).

## Judges: quick start (under 5 minutes)

No login, no API key. The checker runs the Jira app's own check code in the browser.

1. Open the site. The hero shows the real share card of `/demo/no-image`, its image check stamped as failing.
2. Click **Check a demo link**. The first page is checked on arrival; pick each of the five pages and find the one check it fails.
3. Switch the card style (chat, professional, social feed) to see the same tags drawn three ways.
4. Click **Read the judge guide** for the steps inside Jira.

| Where to look | What it shows |
|---|---|
| `/` | The problem in one sentence, the live checker, install, what is real |
| `/judges` | The judge guide (`docs/JUDGES.md`, generated into `data/judges.json`) |
| `/demo/` | The five fixture pages, open before launch |

## Run it

```bash
npm ci
npm run build
npm run start        # http://localhost:3000
```

Node 22 or newer. `npm run dev` for development.

## Change it without touching code

| What | Where |
|---|---|
| Name, event, URL, links to slides / video / source, accent colour, corner radius, languages | `kit.config.json` |
| Every visible sentence, in English and Malay | `messages/en.json`, `messages/ms.json` |
| Demo pages and preview bots | `data/demo-pages.json` |
| Video link, install link, launch time | `kit.config.json` (`video`, `install`, `site.publicAt`) |
| Fonts, type scale, spacing, base colours | `design/tokens.json`, then `npm run tokens` |

The design rules are in [DESIGN.md](DESIGN.md).

## Tests

```bash
npm test             # no colour or size outside tokens, same keys in every language, motion rules
npm run e2e          # judge path + visual floor, WebKit iPhone 13 and Chromium 1440 (needs a build)
```

The e2e suite walks the judge path above (every demo page fails exactly its one defect), the language switch and the launch switch. The floor checks
every page at 320 px and in both languages: no horizontal overflow, every tappable thing at least 44 px, clean console.

## Deploy

`Dockerfile` builds a standalone image. `deploy/` holds a compose file, a Traefik route with compression, and
`deploy.sh` (build, start, verify, roll back). Copy `deploy/site.env.example` to `deploy/site.env` first.

## Third-party code

See [THIRD_PARTY.md](THIRD_PARTY.md): shadcn/ui components (MIT), Figtree and Geist Mono (OFL 1.1), and the npm packages.

## Honest limits

- The checker on the site reads only this site's demo pages: a browser may not read other sites. The Jira app checks any public
  https link.
- The demo pages are a fictional campaign.
