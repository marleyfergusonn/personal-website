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

## Tests

Tests run in a real Chromium browser with [Playwright](https://playwright.dev). They check the content, every link (destination, new-tab behavior, keyboard order, hover and focus states), the profile photo fallback, the copy-email button, light and dark themes, reduced motion, and layout from 320px to 1280px wide.

```sh
npm install
npm run test:setup   # one time: downloads Chromium
npm test
```

**Coverage must stay at 100%.** While the tests run, Chromium records which CSS rules in `styles.css` and which lines of the inline script actually ran. A final check fails the run if any rule or line was never exercised, and names it. So when you add a rule or a function, add a test that triggers it.

To run a subset while working, skip that check: `SKIP_COVERAGE_GATE=1 npx playwright test -g "copy"`.

The same tests run automatically on every pull request and on pushes to `main` (`.github/workflows/test.yml`), so a change that lowers coverage or breaks the page shows up as a failed check before it can be merged.

The expected name, bio, email and links live in `tests/site.js`. Update that file when the content changes.

## Deploying

Hosted with GitHub Pages from the `main` branch, root folder (Settings > Pages). A custom domain can be added later in the same settings page, plus the matching DNS records at the registrar.
