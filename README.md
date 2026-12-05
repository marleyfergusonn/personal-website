# personal-website

Personal link page for Marley Ferguson. Static files, no build step.

## Files

- `index.html` holds the markup and a small script for the copy-email button.
- `styles.css` holds all styling.
- `profile.jpg` is the profile photo (square, 480x480). Replace it with another square image to change it. If the file is missing, the page falls back to the initials "MF".

## Editing

Links, bio and contact details are plain HTML inside `<main>` in `index.html`. Colors and fonts are CSS variables at the top of `styles.css`. The site is always dark, whatever the visitor's device setting.

## Previewing locally

Open `index.html` in a browser, or run `python3 -m http.server` in this folder and visit `http://localhost:8000`.

## Tests

Tests run in a real Chromium browser with [Playwright](https://playwright.dev). They check the content, every link (destination, new-tab behavior, keyboard order, hover and focus states), the profile photo fallback, the copy-email button, the always-dark theme and its contrast, reduced motion, and layout from 320px to 1280px wide.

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
