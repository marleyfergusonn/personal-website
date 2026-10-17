# personal-website

Personal link page for Marley Ferguson. One static file, no build step.

## Files

- `index.html` is the whole site: markup, styles and a small script.
- `profile.jpg` (not committed yet) is the profile photo. Add it next to `index.html`. Until it exists, the page shows the initials "MF". A square image around 400x400 works well.

## Editing

Links, bio and contact details are plain HTML inside `<main>` in `index.html`. Colors and fonts are CSS variables at the top of the `<style>` block, with separate values for light and dark mode.

## Previewing locally

Open `index.html` in a browser, or run `python3 -m http.server` in this folder and visit `http://localhost:8000`.

## Deploying

Hosted with GitHub Pages from the `main` branch, root folder (Settings > Pages). A custom domain can be added later in the same settings page, plus the matching DNS records at the registrar.
