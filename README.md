# Zelin Wu · 吴泽林

[Academic homepage](https://wu2ze2lin2.github.io/) · [Google Scholar](https://scholar.google.com/citations?user=BqlG7woAAAAJ) · [ORCID](https://orcid.org/0000-0003-3817-8384)

This is a static bilingual site. Open `index.html` directly or serve the repository root. No build step or external font service is required.

## Updating the page

- Edit the English and Chinese text together in `index.html`. The first four news items are shown initially. Earlier items belong in `#archive`.
- Add papers as `article` elements under `#publications`, newest first. Set a unique ID and space-separated `data-group` values. Use `journal` or `conference`, with optional `first`, `stroke`, and `multi` tags. Update both DOI links and the BibTeX template. The year on the left is the publication year, which may differ from the conference year.
- Update layout and theme colors in `style.css`. Interactions are in `main.js`.
- The portrait is accompanied by decorative line art. Research figures are from the original homepage. Inter and Newsreader are bundled as Latin subsets under the SIL Open Font License. See the license files in `fonts/`.
