# Technical Implementation Evidence

## Local development

- PostgreSQL reported healthy in Docker Compose. The Express `/health` route returned HTTP 200 and `{"status":"healthy","database":"connected"}`.
- The browser reached the API through the React server. `/api/properties` returned all three seed listings, and the homepage displayed the listings and the Sponsored banner.
- Jest reported 6 passing tests across 2 suites. The tests covered keyboard access to the property link and save button, search labels, result announcements, URL updates, empty and error states, sponsor disclosure, and invalid sponsor links.

## Accessibility and browser checks

- Chromium keyboard check passed for the skip link, Tab and Shift+Tab inside the property dialog, Escape to close it, and focus return to the listing link. It also verified the Condo filter and that a saved favorite survived a refresh.
- axe-core 4.14.1 reported 0 violations on the homepage. Output: `audit-reports/axe-results.json`.
- Lighthouse on the development homepage reported **49 Performance**, **100 Accessibility**, **96 Best Practices**, and **83 SEO**. It flagged layout shifts and image delivery in the performance section. Output: `audit-reports/lighthouse.report.html`.
- Windows Narrator announced "Showing 1 property" after I selected Condo and "Sponsored" when I reached the View Options link.

## AI reviews

- ChatGPT reviewed the filter labels, sponsor disclosure, and keyboard flow. The property dialog was updated so Tab and Shift+Tab keep focus on its only button. The Chromium check verified that Escape closes the dialog and returns focus to the link.
- I asked Gemini to review SearchFilters.tsx, SponsorBanner.tsx, and PropertyDetails.tsx for keyboard and screen-reader accessibility. It confirmed the filter labels and sponsor description, and found that clearing the selected property could leave the dialog open. I fixed that and added a test. All 7 React tests passed after the change. I kept the Tab behavior for the current one-button dialog and verified the Sponsored announcement with Narrator.

## Production and GitHub

- The production site opened on port 3001 and showed all three listings and the Sponsored banner. The database and API were healthy. The keyboard checks passed, and axe found 0 violations. Production Lighthouse scores were Performance 80, Accessibility 100, Best Practices 100, SEO 83.
- Source code and automated checks are available in [Pull Request #1](https://github.com/Anderson0866/real-estate-platform/pull/1).
