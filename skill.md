---
name: linkproof-check-link
description: Check a campaign link before it is shared, using the Linkproof MCP tool check_link. Use when someone asks whether a web address is ready to post, why its share preview looks wrong, or whether search engines and preview bots can read it.
---

# Linkproof: check a campaign link

Linkproof is a Jira app. Its MCP server has one read-only tool, `check_link`. The tool fetches one public web address
and returns what a share preview, a search engine and a campaign report will see. It stores nothing and changes nothing
in Jira.

## Connect

- Server URL: `https://mcp.atlassian.com/forge/bb68df2b-974f-4c15-90fd-6b73471858ca`
- Linkproof must be installed on the Jira site, and a site admin must allow MCP access for the app
  (Atlassian Administration → Apps → Sites → the site → Connected apps).
- The client signs in through the Atlassian consent screen. Calls run with that user's permissions on the chosen site.

## Call

`check_link` takes:

| Input | Required | Meaning |
| --- | --- | --- |
| `url` | yes | The public `http` or `https` address, as the user wrote it. |
| `campaign` | no | The campaign name that the link's `utm_campaign` must equal. Pass it only when the user names one. |

Linkproof refuses addresses that are not `http(s)`, IP addresses, and internal host names. It never runs the page's
scripts, so content that only appears after JavaScript runs is not seen. Preview bots do not see it either.

## Read the answer

- `verdict` is `pass`, `warn` or `fail` for the whole link; `verdictLabel` is the same word for people.
- `complete: false` means the page could not be read, so only some checks ran. Say so and do not call the link ready.
- `checks` lists each check in the order to report it: `og-text`, `og-image`, `twitter-card`, `robots-preview`,
  `noindex`, `http-status`, `utm`. Each has `name`, `verdict`, `reason` and, when something is wrong, `fix`.
- `preview` is the share card that was found (title, description, image). `finalUrl` and `redirects` describe the
  redirect chain.
- `ok: false` comes with a `message` that can be shown as it is.

## Answer the user

1. Start with the overall verdict in one sentence.
2. List every `fail`, then every `warn`, each with its `reason` and `fix` in the tool's words. Do not invent fixes.
3. If everything passes, say the link is ready and name the share card title.

Example: "Is https://linkproof.sasateguh.com/demo/robots-blocked ready to share?" → call `check_link` with that `url`.
The answer is **Fail**: robots.txt blocks the preview bots, so share previews show no card.
