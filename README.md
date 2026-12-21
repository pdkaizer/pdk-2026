# PDK Portfolio 2026

Personal product design portfolio site.

## Stack

- [11ty](https://www.11ty.dev/) — static site generator
- [PostCSS](https://postcss.org/) with `postcss-import` and `postcss-nesting`
- CSS Cascade Layers for specificity management
- Container Queries for responsive design

## Development

```bash
npm install
npm start
```

Runs 11ty and PostCSS in parallel with live reload.

## Build

```bash
npm run build
```

Outputs to `_site/`.

## Adding content

### New photo gallery

Drop your photos into a folder under `src/assets/images/` (e.g. `src/assets/images/Iceland/`), then run:

```bash
npm run new-gallery
```

or pass the folder name directly:

```bash
npm run new-gallery -- Iceland
```

Answer the prompts (title, description, location, date, optional lat/lng, URL slug, cover photo). The script reads the folder and auto-generates the `photos:` front matter array for you, then writes `src/photo-galleries/<slug>.md`. Preview at `/photos/<slug>/`.

### New thoughts post

```bash
npm run new-thought
```

Answer the prompts (title, category, description, tags, date, URL slug, optional OG image) and it writes `src/thoughts/<slug>.md` with the front matter filled in and a placeholder ready to write in. Preview at `/thoughts/<slug>/`.

### New case study

If the case study has an image, drop it into `src/assets/images/work/` named after the slug (e.g. `src/assets/images/work/my-project.png`). Then run:

```bash
npm run new-case-study
```

Answer the prompts (title, category, summary, role, company, year, order on the Work page, tags, URL slug, image and alt text, then optional live project, repo and Design Bytes Resource URLs). The script finds an image named after the slug and uses it for both the thumbnail and the hero. Work page cards crop thumbnails to 4:3; for a wide image such as a device mockup, answer yes to showing the whole image and it adds `thumbnail_fit: contain` so the card scales the image to fit instead. If you give a Resource URL, it can also set `canonical` so the page points search engines to Design Bytes and is left out of the sitemap. It writes `src/case-studies/<slug>.md` with the front matter filled in and placeholder sections ready to write in. Preview at `/work/<slug>/`.

All three scripts are interactive — run them in a real terminal and answer each prompt (pressing Enter accepts the default shown in parentheses).

