# Linkproof privacy

Linkproof is a Jira app that runs on Atlassian Forge. It has no server of its own. The public page of this policy is
https://linkproof.sasateguh.com/privacy; this file is the source for the privacy fields of the listing form.

## What Linkproof stores

- The links a user adds to a work item, the campaign name set for them, and the last result of each check, with the time of
  the check.
- One status value in a work item property, so the work item and the project page can show it.

All of it stays in the app's own Forge storage on the customer's Jira site. No page content is stored: a page is read, checked
and dropped.

## Personal data

None is collected. Work item ids and keys are used to file results. No user names, e-mail addresses or account ids are stored.

## What leaves Atlassian

Linkproof requests only the public `https` addresses a user adds: the page itself, the site's robots.txt and the page's share
image. It refuses IP addresses and internal host names, and never runs a page's scripts. Nothing is sent to any other service:
no analytics, no tracking, no AI model.

## Permissions

- Read work items, to find the links and the campaign name.
- Write work items: the status property, and fix sub-tasks only after the user confirms them.
- App storage, for the links and results above.
- Fetch public web pages, for the checks.

Jira calls run as the signed-in user, so Jira's own permissions apply.

## Removing data

A user can remove any link from the panel, which removes its stored result too. «Remove sample» on a work item removes the
sample links, their results and the sample fix sub-tasks. Uninstalling the app follows Atlassian's Forge rules for app storage.
