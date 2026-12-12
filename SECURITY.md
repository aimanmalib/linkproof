# Security

Linkproof fetches public web pages on behalf of Jira users, so the guards around that fetch matter most.

## What the app does and does not do

- It fetches only `http` and `https` links. IP literals, `localhost`, internal host names (`.local`, `.internal` and the other
  suffixes in `config/checks.json`) and links with a user name or password are refused before any request.
- Every redirect hop is checked again by the same guards, with a limit on hops, time and body size (`config/checks.json`).
- It never runs the scripts of the page it checks. It reads the HTML the server sends and the site's robots.txt.
- Results are stored in Forge storage on the Jira site that installed the app. The app sends no data to any other service.
- It creates fix sub-tasks only after the user confirms the list.

## Reporting a problem

Email hello@sasateguh.com with the steps to reproduce. Please do not open a public issue for a security problem. You will get a
reply within five working days, and a fix or a plan once the problem is confirmed.

## Supported versions

Only the latest version of the app receives fixes.
