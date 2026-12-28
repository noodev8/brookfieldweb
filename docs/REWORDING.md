# Rewording the site copy

Goal: replace the drafted copy in `index.html` with wording in the owner's own voice, one section at a time, across several sessions.

## How each session works

1. Claude shows the current wording of the next section as plain text (no HTML).
2. The owner rewrites it in their own words. Rough is fine. Notes like "drop this line" or "say something about X" are fine too.
3. Claude puts the new wording into `index.html` as written, keeping the layout and markup. It fixes typos only, and changes nothing else unless asked.
4. The owner checks the page (double-click `index.html`), then the section is marked done below.

## Sections

| # | Section | id | Status |
|---|---------|----|--------|
| 1 | Hero (top of page) | `top` | Done |
| 2 | Why it matters (stats) | `why` | Done |
| 3 | Your website, in your hands (admin) | `admin` | Done |
| 4 | Rather leave it to us? | `leave-it-to-us` | Done |
| 5 | Real websites (examples) | `work` | Done |
| 6 | Pricing | `pricing` | Done |
| 7 | Four simple steps | `how` | Done |
| 8 | Sectors | `sectors` | Done |
| 9 | Room to grow | `grow` | Done |
| 10 | About | `about` | Done |
| 11 | FAQ | `faq` | In progress: Q2 and Q12 updated; next time go through each question one by one |
| 12 | Get started (contact) | `start` | To do |
| 13 | Header and footer | — | To do |
| 14 | Page title and search description | `<head>` | To do |
