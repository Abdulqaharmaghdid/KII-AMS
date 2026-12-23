# KII Application Portal

Run `.\start.bat` from this folder (or `npm start`). It needs Node.js 22.13+ and no extra packages.
Keep the window open; press Ctrl+C to stop the server.

- Applicant portal: http://localhost:8091/index.html
- Staff portal: http://localhost:8091/admin-login.html (first start: `admin@kii.org` / `admin123`, must be changed)
- Phones and other computers on the same network: use the "On your network" address printed by the server.
- Public demo (browser-only mode, per-visitor data): https://abdulqaharmaghdid.github.io/KII-AMS/

## Local server (`server/server.cjs`)

- One shared database for every browser and device: `data/kii.db` (SQLite) and uploaded files in `data/files/`.
  The server backs the whole folder up automatically once a day into `data/backups/` (14 days kept);
  run `npm run backup` for a manual snapshot. The `data` folder is excluded from Git — keep your own
  off-machine copies of it for real production use.
- Sign-up, sign-in and sign-out are checked by the server (HttpOnly session cookies, 5-attempt lockout,
  staff sessions end after 60 minutes of inactivity). Password hashes never leave the server.
- Each applicant receives only their own account, applications, case record, messages, chat and files.
  Staff-only parts of a case (evaluations, decisions, KPIs, checklists, procurement, internal documents)
  are hidden from applicants and cannot be changed by them. Changes are merged record by record, so
  several people can work at the same time.
- Form Builder changes, settings and application codes (`EDU013` …) are shared and unique for everyone.
- The first time the server starts empty, a browser that already holds data from the earlier version
  offers to upload it (records and files).
- `js/server-sync.js` connects the pages to the server. If the pages are opened without the server
  (e.g. a plain static host), everything still works inside that one browser as before.

Email messages are still logged inside the system. Set the `KII_MAIL_URL` environment variable to a
mail-sending webhook (any service that accepts a JSON POST of `{to, subject, text}`) to send real
emails for recorded notifications; when unset, nothing leaves the server.

## Deployment

- `fly.toml` + `Dockerfile` run the same server on Fly.io (`fly deploy`; create the `kii_data`
  volume once: `fly volumes create kii_data --size 1`).
- The repo's GitHub Pages site serves the static pages in browser-only mode; every push to `main`
  republishes it automatically.
- **Careers on Pages:** once the server is deployed, set `window.KII_API_BASE` in `careers.html`
  to the server URL (e.g. `https://kii-ams.fly.dev`) — vacancies and applications then work
  cross-origin (`/api/jobs` and `/api/apply` allow CORS). Without a server, use
  **Export careers file** in HR → Vacancies to download `jobs.json`, commit it to the site root,
  and set `window.KII_CAREERS_EMAIL` — candidates see real vacancies and apply by a pre-filled
  email. If staff copy share links from a private URL, set `window.KII_PUBLIC_URL` in
  `admin.html` to the public site address so links point to Pages.
- After changing files under `js/` or `css/`, run `npm run bump` so browsers pick up the new
  versions (`?v=srv-…` tags), then commit and push.

## Project structure

- Root HTML files: applicant entry, authentication, application, dashboard and staff pages.
- `js/common.js`: shared storage, authentication helpers, dates and HTML escaping.
- `js/auth.js`: applicant sign-up and sign-in.
- `js/application-merged.js`: current ten-step application and draft migration (older drafts are upgraded automatically).
- `js/application-legacy.js`: original fourteen-section renderer, loaded for
  older submitted or withdrawn applications. It is required compatibility code.
- `js/application-locations.js` and `js/world-cities.csv`: searchable locations,
  universities and postal-code suggestions; source attribution is in the JavaScript.
- `js/dashboard.js`: applicant ideas, tasks, messages and milestones.
- `js/ams.js`: staff roles, records, workflow and applicant synchronization.
- `js/admin.js`: staff management screens, including the Master Admin **Form Builder**
  (Staff portal → Form Builder): edit, add, hide, reorder and delete application questions.
- `js/form-schema.js`: generated list of built-in questions used by the Form Builder.
  Regenerate after changing the form schema with `npm run form-schema`.
- `docs/KII-AMS-Review-and-Engineering-Brief.md`: system review and the production rebuild brief.
- `css/`: shared applicant styles and staff styles.
- `tests/`: current form, legacy/staff, workflow and browser regression checks.

## Development checks

The application itself does not need Node.js or npm. For tests, install a current
Node.js LTS version (22.13 or newer in the 22.x series, or 24+) and run:

```powershell
npm ci
npm test
npm run test:browser
npm run test:server   # real server, three separate browsers, import of old browser data
```

The browser test uses installed Google Chrome. To use installed Microsoft Edge:

```powershell
$env:KII_BROWSER_CHANNEL = "msedge"
npm run test:browser
```

Tests use isolated browser storage and local request interception. They do not
start a server or modify applicant records in your normal browser. Screenshots
are temporary and deleted when the browser test finishes.

`node_modules` is generated by `npm ci`; it can be deleted after testing without
affecting the portals. `package-lock.json` pins the test dependencies.

The video fixture `tests/fixtures/statement.mp4` is the CC0 flower sample from
https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4, used to
verify real MP4 duration and file storage.

