# Tobacco Outlet website

One-page website for Tobacco Outlet, 916 Mulberry St, Loudon, TN 37774. Built by Space D Studios.

## What's here
- `index.html`: the whole page (layout, styles and scripts in one file)
- `settings.json`: this week's specials, giveaway and jingle. The page reads it on every visit.
- `emails.json`: subject and intro for the specials email
- `images/`, `audio/`: pictures and the store jingle
- `admin/`, `netlify/`: the built-in editor and email sign-up, for hosting on Netlify
- `robots.txt`, `sitemap.xml`: for Google

## Put it online
Any static host works. On GitHub: Settings, then Pages, then deploy from the `main` branch, root folder.

Later, the Studio Noir dashboard takes over specials, giveaway and email sign-ups: run `scripts/connect-site.py` from the dashboard project to add its one connecting line.
