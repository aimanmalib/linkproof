# Changelog

Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). App versions are the Forge versions on the production
environment.

## [2.1.0] - 2026-12-12

### Added

- Workflow validator *Linkproof: no failing campaign links*: holds a transition while a link on the work item fails. It reads
  stored results and lets the transition through if they cannot be read.
- `rovo:mcp` module with the `check_link` tool for other agents, described in `skill.md`.

## [2.0.0] - 2026-12-12

### Added

- Work item panel: seven checks per campaign link (page status and redirects, preview title and description, preview image, card
  type, search indexing, robots.txt and preview bots, UTM tags) with a reason and a fix for each.
- Share card drawn from the page's own tags in three generic styles.
- Fix sub-tasks, one per failing check, created only after the user confirms; never duplicated.
- One status on the work item: Ready to launch or Fix before launch.
- Project page listing every work item with campaign links and the last result of each link.
- Rovo agent *Linkproof* with read-only actions.
- Sample links (five fictional demo pages) that can be loaded and removed in one step.
- English and Bahasa Melayu; light and dark Jira themes.
