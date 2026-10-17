# personal-website

Personal link page for Marley Ferguson. Static files, no build step.

## Files

- `index.html` holds the markup and a small script for the copy-email button.
- `styles.css` holds all styling.
- `profile.jpg` (not committed yet) is the profile photo. Add it next to `index.html`. Until it exists, the page shows the initials "MF". A square image around 400x400 works well.

## Editing

Links, bio and contact details are plain HTML inside `<main>` in `index.html`. Colors and fonts are CSS variables at the top of `styles.css`, with separate values for light and dark mode.

## Previewing locally

Open `index.html` in a browser, or run `python3 -m http.server` in this folder and visit `http://localhost:8000`.

## Deploying

Hosted with GitHub Pages from the `main` branch, root folder (Settings > Pages). A custom domain can be added later in the same settings page, plus the matching DNS records at the registrar.
