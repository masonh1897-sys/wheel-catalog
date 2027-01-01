# Wheel catalog (test site, password protected)

Visitors must enter a shared password before they can see anything.

- `site/`: the website. Products are in `site/wheels.js`.
- `server.js`: the login page and the server. It has no dependencies.

## Deploy on Render

1. New > **Web Service** (not Static Site) and pick this repository.
2. Language: Node. Build Command: `npm install`. Start Command: `npm start`.
3. Add an environment variable named `SITE_PASSWORD`, at least 10 characters. Do not write it in this repository.

Change `SITE_PASSWORD` to lock everyone out and set a new password. A login lasts 7 days.

Do not host this with GitHub Pages or as a static site: those skip the login. While this repository is public, anyone can read the catalog's files here without the password.

## Run it locally

    SITE_PASSWORD=choose-a-password npm start

Then open http://localhost:3000. Run the tests with `npm test`.

## Before going live

1. Replace the sample products in `site/wheels.js`.
2. Replace the sample contact details and the "Sample products" and "test site" lines in `site/index.html`.
