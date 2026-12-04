# AstroLabe — presentation site

The public site of [AstroLabe](https://astrolabepractice.com), practice management for professional astrologers. The app itself is a separate project (`app.astrolabepractice.com`); this site only links to it.

| Folder | What it is |
|---|---|
| `theme/astrolabe/` | The WordPress theme (classic PHP, no build step, ACF free with Local JSON). Its notes are in `theme/README.md`, outside the theme folder: everything in the theme folder is served by the site. |
| `prototype/` | The approved static prototype (`index.html`) and the logo proposal (`brand.html`). |
| `prototype/tools/logos.mjs` | Builds every logo file from geometry and copies the chosen ones into the theme. |
| `prototype/tools/wordmark/` | The “AstroLabe” wordmark in outlines (Newsreader Medium, SIL OFL). |
| `prototype/social/` | The default social image (Open Graph / X), 1200 × 630, and its source. |
| `tools/sync-theme.ps1` | Mirrors the theme between the local WordPress and `theme/astrolabe/`. |

Documentation is in Serbian, the site itself in English.

## Local setup (Windows / WAMP)

- WordPress: `C:\wamp64\www\astrolabe.online.website__10.2026`, http://dev.lcl.astrolabe.website
- `wp-content\themes\astrolabe` is a **real folder** with the same files as `theme\astrolabe` in this repository (since 4 Dec 2026; it was a junction before, which All-in-One WP Migration skips). The WordPress copy is the one the site runs and the one ACF writes `acf-json/` into; the repository keeps it under version control:

  ```powershell
  .\tools\sync-theme.ps1 -From wp     # after editing in WordPress or ACF: WordPress -> repo, then review git diff and commit
  .\tools\sync-theme.ps1 -From repo   # after git pull or editing here: repo -> WordPress
  ```

  The script mirrors (`robocopy /MIR`): files missing on the source side are deleted on the other side. Sync from the side that has the latest change.
- Logos: `node prototype/tools/logos.mjs` (writes into `theme/astrolabe`, then `sync-theme.ps1 -From repo`).

## Production

Hetzner Webhosting (WordPress), separate from the app server. The live site is an **All-in-One WP Migration** export of the local WordPress: database, theme, plugins and uploads in one file. After an import: Settings → Permalinks → Save, ACF → Field Groups with nothing on *Sync available*, a new admin password (the import brings the local one), and “Discourage search engines” stays on until launch.

- Since 4 Dec 2026 Yoast SEO is configured on the live site itself. A full import from the local site would replace those settings, so theme changes go up as a zip (`git archive --format=zip --prefix=astrolabe/ HEAD:theme/astrolabe`, then Appearance → Themes → Add New Theme → Upload → *Replace current with uploaded*), unless the local Yoast settings are brought in line first.
- An import adds and overwrites files but never deletes them: a file removed locally (for example from the theme) has to be deleted on the live site by hand.
- Do not trash an ACF field group on either site to clean up a duplicate: ACF then deletes the group's `acf-json/<key>.json` too, since duplicates share the key. Remove duplicates locally with Local JSON switched off (`acf_update_setting( 'json', false )`), then export again.
