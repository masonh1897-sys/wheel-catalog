# Wheel catalog (test site)

A plain static site with no build step. Open `index.html` to view it.

- `wheels.js`: the products. Edit this to add your own.
- `index.html`: page text and contact details
- `styles.css`, `app.js`, `favicon.svg`: look, behaviour, icon

## Deploy

- **Render**: put these files at the top level of a Git repository. In Render choose New > Static Site, pick the repository, leave Build Command empty and set Publish Directory to `.`. Or choose New > Blueprint, which reads `render.yaml`.
- **Netlify**: drag this folder onto https://app.netlify.com/drop
- **Cloudflare Pages / Vercel**: upload this folder, or connect its repository. No build command; the output directory is this folder.
- **GitHub Pages**: push these files to a repository, then Settings > Pages > Deploy from a branch.
- **Ordinary web hosting**: upload the files to the public folder (often `public_html`).

## Before going live

1. Replace the sample products in `wheels.js`.
2. Replace the sample contact details and the "Sample products" and "test site" lines in `index.html`.
3. Delete the `noindex` line in `index.html` so search engines can list the site.
