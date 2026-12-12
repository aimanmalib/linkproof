# Linkproof: Marketplace listing draft

Draft fields for the listing form of the listing app (`config/forge-apps.json` `listing.id`, D48). The form is filled by hand
in the partner account. Machine-readable source: `listing.json` (field limits in `limits.json`; the test
`tests/marketplace-listing.test.ts` keeps this file and `listing.json` equal). Images: `logo.png` (144×144) and `banner.png`
(1120×548), rendered by `node scripts/marketplace-aset.mjs` (D55). Policy texts: `PRIVACY.md`, `SUPPORT.md`. Screenshots:
`docs/bukti/l5/`, `docs/bukti/l7/` (light and dark Jira themes); the panel and project page only, demo pages are fictional.

## App name

Linkproof

## Tagline

Check campaign links on a Jira work item before launch.

## Summary

Linkproof checks each campaign link on a work item: the share card people will see, search indexing, robots.txt rules for
preview bots, the redirect chain and UTM tags. Failing checks become fix sub-tasks you confirm first.

## Highlights

1. **See the share card before you post.** The panel draws the card from the page's own tags in three generic card styles, and
   says when the image is missing, too small or blocked.
2. **Catch what hides a page.** `noindex` in the page or in the `X-Robots-Tag` header, robots.txt rules that block preview bots
   (RFC 9309), and redirect chains that are too long or leave `https`.
3. **Turn failures into work.** One fix sub-task per failing check, listed for you to confirm first, never duplicated. The work
   item shows one status, and the project page lists every link with its last result.

## Product, pricing, categories

- Product: Jira, Cloud (Atlassian Forge). Pricing: free (D5).
- Categories: Utilities, Project management. If the form names them differently, pick the closest two.
- Keywords: campaign, links, utm, seo, launch.

## More details

Marketing teams plan launches in Jira, but the links in a campaign are checked by hand, if at all. Linkproof adds a panel to the
work item: paste the campaign links, or read them from a URL field, and each one is checked on the spot. Every check gives a
pass, warning or fail, the reason in plain words and the fix.

Checks: HTTP status, share card title and description, share image (size and type), card tags, `noindex` and `X-Robots-Tag`,
robots.txt for preview bots, and UTM tags (required keys, and the campaign name when you set one). Thresholds such as time limits,
image size and the redirect limit have defaults you can change.

The project page lists the work items that have links, the ones that need attention first. An optional Rovo agent answers
"is this link ready?" and "which links still fail?" with the same checks.

Linkproof reads pages as text only. It never runs a page's scripts, fetches `https` addresses only, and refuses IP addresses
and internal host names.

## Privacy and security answers

- **Data stored:** the links added to a work item, their campaign name and the last result of each check, in the app's own
  Forge storage on the customer's site. A status is written to a work item property. No page content is stored.
- **Personal data:** none collected. Work item ids and keys are used to file results; no user names, e-mail addresses or
  account ids are stored.
- **Data leaving Atlassian:** the app requests only the public `https` addresses a user adds (the page, its robots.txt and
  its share image). Nothing is sent to any other service; no analytics, no AI model.
- **Permissions:** read work items, write work items (the status property, and fix sub-tasks only after the user confirms),
  app storage, and fetch of public web pages. Jira calls run as the signed-in user, so Jira's own permissions apply.
- **Hosting:** runs on Atlassian Forge; no external server.

## Links

- Documentation: `https://linkproof.sasateguh.com/` (guide for judges = `docs/JUDGES.md`).
- Privacy policy: `https://linkproof.sasateguh.com/privacy`
- Support: `https://linkproof.sasateguh.com/support`
- Support contact field of the form: the partner account's own address. The support page points to the listing contact;
  a public address set in `site/kit.config.json` `policy.contact` shows on the page after a redeploy (D50).
