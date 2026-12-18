# Discord Components V2 Playground

A no-build visual playground for composing Discord Components V2 messages and modals, previewing components, and exporting JSON, JavaScript, or Python.

## Run locally

Open `site/index.html` in a browser, or serve the `site` directory with any static file server:

```sh
python3 -m http.server 8000 --directory site
```

The editor includes all 24 component types in the Discord reference. Text Display content renders Discord Markdown, including formatting, headings, subtext, masked links, lists, code blocks, quotes, and spoilers. Drag components into the preview, edit their properties live, or drag them out of the preview to remove them. Both side panels can be collapsed, and drafts are saved in the current browser's local storage.

Use **Message** mode to build Components V2 messages and **Modal** mode to compose modal submissions. Modal-only fields are grouped under Labels, and the generated modal payload uses Discord's interaction callback format. Switch the result tabs to copy JSON, JavaScript, or Python output.

## Deploy to GitHub Pages

The workflow in `.github/workflows/pages.yml` publishes `site/` when changes are pushed to `stable` or `main`. In the repository's **Settings → Pages**, set the build and deployment source to **GitHub Actions**. The resulting site is served directly from the static files; no build step or package installation is required.

## Notes

- Components V2 messages require the `IS_COMPONENTS_V2` flag (`32768`).
- Message output includes the `IS_COMPONENTS_V2` flag (`32768`) and a `components` array. Modal output is an interaction callback payload (`type: 9`) with modal metadata and components.
- Generated snippets are starting points; adapt interaction handling and library-specific calls to your application.
- Component reference: [Discord Developer Documentation](https://docs.discord.com/developers/components/reference).