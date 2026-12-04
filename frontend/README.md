# WIT-Hub frontend

Run these commands from the `frontend` directory:

```sh
npm install
npm run dev
```

Open the local URL printed in the terminal to preview the site. Run `npm run build` to generate the production site in `dist`, and `npm run preview` to serve that build locally.

The React page components live in `src`. The site keeps separate HTML entry points so existing page links still work. Navigation is shared in `src/SiteChrome.jsx`. Catalog listings load from the approved static content export.

## Publishing catalog content

Internships, events, and student projects are loaded from `public/content/catalog.json`.
That file is a public build asset: do not copy draft seed files into it. The draft
records under `../content/seed` are intentionally excluded until their schema,
content, and (for student projects) publication permission have been reviewed.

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

Open the homepage or a catalog page with `?demo=1` (for example,
`index.html?demo=1`). The normal catalog remains approved-only; demo mode uses a
separate file and labels every listing as unverified. Draft content may be incomplete
or out of date, and student-project publication permission remains unconfirmed.
The demo JSON is a public static asset and can be fetched directly without the UI
label. Do not deploy it to an internet-facing host unless the team has confirmed that
the draft contents are okay to disclose; remove `public/content/catalog.demo.json`
after the demo.
