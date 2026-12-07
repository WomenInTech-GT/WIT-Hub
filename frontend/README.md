# WIT-Hub frontend

Run these commands from the `frontend` directory:

```sh
npm install
npm run dev
```

Open the local URL printed in the terminal to preview the site. Run `npm run build` to generate the production site in `dist`, and `npm run preview` to serve that build locally.

The React page components live in `src`. The site keeps separate HTML entry points so existing page links still work. Navigation is shared in `src/SiteChrome.jsx`. Catalog listings load from the approved static content export unless the search API is configured.

## Connecting the search API

Approved-mode listings on the internships, events, and projects pages can query the
PostgreSQL-backed API. Draft/demo preview mode deliberately continues to use its
separate static file, so unapproved records are never sent to or exposed by the API.

Set `VITE_SEARCH_API_URL` to the backend origin before starting Vite or building the
frontend. For local development, start the API as described in `../search/README.md`,
then run the frontend with:

```sh
VITE_SEARCH_API_URL=http://127.0.0.1:8000 npm run dev
```

In the deployed frontend build, set the variable to the hosted API origin. If the
frontend and API share an origin, use that origin; otherwise configure the API's
CORS allowlist to include the frontend's origin. The variable is embedded at build
time. If it is unset, the site keeps using its approved static catalog.

The API mode searches at most 100 results per request, and only returns approved
records. The frontend keeps the current static catalog behavior when the API URL is
not configured. The database must be migrated and contain approved records for API
search to return listings.

## Publishing catalog content

The approved-only catalog is `public/content/catalog.json`; do not copy draft seed
files into it. By default, the site displays a separately exported, clearly labeled
draft preview from `public/content/catalog.demo.json`. Both files are public build
assets.

After the editorial approvals are complete, run the exporter from the repository root:

```sh
python -m scripts.export_public_catalog
```

Run it in the Python environment described in `../content/seed/README.md`. The
exporter validates the records using the catalog import workflow and writes only
approved, valid internships, events, and projects to this file. Review the generated
diff, then build the frontend from this directory. The current seed catalog has no
approved records, so the public file is intentionally empty until reviews are complete.

## Unverified demo preview

For a demo, build a separate preview asset from draft records:

```sh
python -m scripts.export_demo_catalog
```

The draft preview is the default view and uses a separate file from the approved
catalog. Every page labels the draft listings as unverified, and links to the
approved-only view. Add `?approved=1` to any page URL (for example,
`index.html?approved=1`) to see only editorially approved records.

The demo JSON is a public static asset and can be fetched directly without the UI
label. The current build therefore discloses all included draft details to anyone
who can access the site. The eight student-project entries are included because the
requester confirmed permission to display them; this does not mean the records are
editorially approved. Regenerate `public/content/catalog.demo.json` with
`python -m scripts.export_demo_catalog` whenever the seed changes, before building
or deploying the site.
