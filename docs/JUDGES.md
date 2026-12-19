**Site needed: Jira only. Rovo is optional and not needed for any step below.**

# Linkproof: guide for judges (about 10 minutes)

Linkproof checks the campaign links on a Jira work item before launch: the share card people will see, `noindex` and
`X-Robots-Tag`, robots.txt rules that block preview bots, the redirect chain, and UTM tags. The sample below uses five fictional
demo pages, one for each kind of problem.

## Install

Open the install link on the submission page, choose your Jira site and accept. The app asks to read and write work items (to keep
its status on the work item and to create fix sub-tasks only when you confirm) and to fetch public web pages (the links you check).

## Steps

1. Open a task or story in any project (not a sub-task: fix tasks are created as its sub-tasks). Click **Linkproof** under the work
   item title; the panel opens on the work item.
2. Click **Load sample**. The sample links are added and checked at once; the work item shows the status lozenge.
3. Compare the results with the table below. Open a failing link to see the share card drawn from the page's own tags (three card
   styles) and, for each check, the reason and the fix.
4. Click **Create fix tasks**. Linkproof lists the sub-tasks first (the count is in the table below); **Create … sub-task(s)**
   creates them. Ask again: none are added.
5. Open **Linkproof** in the project's sidebar (under Apps). The project page lists every work item with campaign links, one row
   per link with its last result; the filter shows only failing, warning, unchecked or passing links. Click a work item key to
   go back to it.
6. Paste any public `https` link in **Try your own URL** and click **Add link**. For example `https://linkproof.sasateguh.com/` (not a demo
   page): **UTM tags** fails (the link has no tags) and **Page status and redirects** passes; the other checks report what the page serves at
   that moment. The same engine on 19 real pages, with this one: `docs/TEST-RESULTS.md` «Real pages». And on home pages of
   popular public sites («Public pages»): On the home pages of 384 popular public sites, Linkproof found at least one failing check on 177 (46%), most often Preview image (173) and Preview title and description (11).
7. Click **Remove sample** and confirm once. See [Remove](#remove) for what goes.

## Numbers you should see

<!-- numbers:start (scripts/judges-doc.mjs --write; do not edit by hand) -->
| Sample link (demo page) | Result | Checks passed | What it catches |
|---|---|---|---|
| [linkproof.sasateguh.com/demo/good](https://linkproof.sasateguh.com/demo/good) | Pass | 7 of 7 | — |
| [linkproof.sasateguh.com/demo/no-image](https://linkproof.sasateguh.com/demo/no-image) | Fail | 6 of 7 | Preview image (Fail) |
| [linkproof.sasateguh.com/demo/noindex](https://linkproof.sasateguh.com/demo/noindex) | Fail | 6 of 7 | Search indexing (Fail) |
| [linkproof.sasateguh.com/demo/robots-blocked](https://linkproof.sasateguh.com/demo/robots-blocked) | Fail | 6 of 7 | robots.txt and preview bots (Fail) |
| [linkproof.sasateguh.com/demo/bad-utm](https://linkproof.sasateguh.com/demo/bad-utm) | Fail | 6 of 7 | UTM tags (Fail) |

Work item after the checks: **Fix before launch**, 5 of 5 links checked, 4 failing.
«Create fix tasks» offers **4** sub-tasks, one per failing check; asking again creates none.
Your own link: answered within 10 s (default limit, configurable), or a clear error.
<!-- numbers:end -->

## Optional: Rovo

Not needed for the steps above. On a site with Rovo, open Rovo chat, choose the agent **Linkproof** (it is listed with the
site's agents once the app is installed) and ask these three questions after step 4. The agent only reads: it never changes the
work item, its links or the stored results.

1. On any page: *Is https://linkproof.sasateguh.com/demo/robots-blocked ready to share?*
   The agent checks the page now (action `check-link`) and answers **Fail**: robots.txt blocks the preview bots from that page,
   with the fix. The other checks of that row in the table above are reported as a count.
2. On the sample work item: *Which campaign links on this work item still fail, and why?*
   The agent reads the stored results (action `campaign-status`) and names the failing links of the table above with the same
   reasons the panel shows, plus the number of fix sub-tasks already created.
3. On the project's Linkproof page or any page of the project: *Which work items in this project are not ready to launch?*
   The agent lists the work items that need attention first: the sample work item, **Fix before launch**. To name another project
   or work item, put its key in the question (for example *What is the status of LP-12?*).

The first question is also offered as a conversation starter. If Rovo is not on the site, nothing else in this guide changes.

## Optional: MCP client

Not needed for the steps above. Linkproof's MCP server has one read-only tool, `check_link`: it runs the same seven checks as the
panel on one public web address and stores nothing.

1. A site admin allows MCP access for the app: Atlassian Administration → Apps → Sites → your site → Connected apps.
2. In an MCP client, add the server `https://mcp.atlassian.com/forge/bb68df2b-974f-4c15-90fd-6b73471858ca` and sign in on the
   Atlassian consent screen. Calls run with your permissions on the chosen site.
3. Ask: *Is https://linkproof.sasateguh.com/demo/robots-blocked ready to share?* The client calls `check_link` and the answer is
   **Fail**: robots.txt blocks the preview bots from that page, with the fix. Nothing in Jira changes.

## Optional: hold the launch transition

Not needed for the steps above, and it needs a Jira admin. From app version 2.1.0 Linkproof adds a workflow validator,
**Linkproof: no failing campaign links**. It reads the results the panel stored and runs no check of its own.

1. In the sample work item's project, open Project settings → Workflows and edit the workflow. Select the transition that
   launches a campaign (for example into **Done**), open **Validators**, add **Linkproof: no failing campaign links** and
   publish the workflow. In a team-managed project, add it from the rules of that transition.
2. After step 4, move the sample work item through that transition. Jira refuses it: the message counts the failing links of the
   table above and names them by host and path, without the UTM query.
3. Click **Remove sample** (or fix the pages and click **Re-check**), then try again: the transition goes through. Links with
   warnings only never hold it. If Linkproof cannot read its stored results, it lets the transition through rather than lock the
   workflow.

## Remove

- **Remove sample** asks once and lists what goes: the five sample links and their stored results, the fix sub-tasks Linkproof made
  for them (deleted in Jira, as you), and the campaign name the sample set. Links you added yourself stay. If Jira does not let you
  delete a sub-task, Linkproof names it and removes nothing else, so you can delete it by hand and run **Remove sample** again.
- To remove the app: Jira settings → Apps → Manage apps → Linkproof → Uninstall.

## What the app creates on your site

- App storage on your site: the links of each work item, the last result of each link, the campaign name and URL field you set,
  which fix sub-tasks it created, and one short line per work item (each link's last result) for the project page.
- The work item property `linkproof.status` (the lozenge value).
- Sub-tasks labelled `linkproof`, only after you confirm.
- Requests go only to the links you add (each redirect hop), their robots.txt and their preview image. Nothing on the checked page
  is run, only `http(s)` links are fetched, and IP addresses and internal host names are refused.
