# Status

Site: https://efraimjohn.github.io/Japanese-Study-Hub-Online/ (not switched on yet). Read this file and `README.md` first.

## Change log

| Date | What | Note |
|---|---|---|
| 2026-12-23 | Connected to Supabase | Not yet tried from a browser: needs the login and GitHub Pages |
| 2026-12-23 | First version | Login, logout, sync, offline; kanji hub main page with the N5 deck. Tested with a stand-in for Supabase, not yet with the real one |

## To do

Done (2026-12-23): Supabase project created (Seoul region), `src/setup.sql` run, security rules tested on the real database (owner sees own data, another user and a visitor see nothing), URL + publishable key in `app/config.js`.

Owner:

1. Supabase: Authentication → Users → Add user, auto-confirm.
2. Supabase: Authentication → Sign In / Providers: turn off new sign-ups.
3. GitHub: Settings → Pages → Deploy from a branch → `main`, `/ (root)`.

Then:

- First login: upload `kanji-hub-online.html` once.
- The 5 checks on phone + tablet: same login on both; 5 reviews + 1 star travel; both offline, no review lost; opens without internet; nothing visible without login.

## Known limits

- Supabase pauses a free project after about a week of low activity and the free plan has no backups. The site keeps working from the browser; resume the project on supabase.com.
- Restoring an older copy is not built: the site starts empty. Needed before real progress is brought in.
