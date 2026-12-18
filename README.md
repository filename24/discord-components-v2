# Discord Components V2 Playground

A Svelte-powered visual playground for composing Discord Components V2 messages and modals, previewing components, and exporting JSON, JavaScript, or Python.

## Run locally

Install dependencies and start the Vite development server:

```sh
npm ci
npm run dev
```

Create a production build with `npm run build`; `npm run preview` serves that build locally.

The editor includes all 24 component types in the Discord reference. Text Display content renders Discord Markdown, including formatting, headings, subtext, masked links, lists, code blocks, quotes, and spoilers. Drag components into the preview, edit their properties live, or drag them out of the preview to remove them. Both side panels can be collapsed, and drafts are saved in the current browser's local storage.

Use **Message** mode to build Components V2 messages and **Modal** mode to compose modal submissions. Modal-only fields are grouped under Labels, and the generated modal payload uses Discord's interaction callback format. Switch the result tabs to copy JSON, JavaScript, or Python output.

## Source layout

- `src/App.svelte` composes the top bar, component sidebar, preview, result panel, and toast.
- `src/components/` contains one Svelte component for each major workspace region.
- `src/editor.js` coordinates editing interactions and connects the preview to the data helpers.
- `src/lib/catalog.js`, `markdown.js`, `code.js`, `component-tree.js`, and `draft-storage.js` keep component definitions, formatting, payload generation, tree operations, and persistence separate.
- `src/styles.css`, `tokens.css`, and `base.css` hold workspace styling, design tokens, and shared base styles.

## Deploy to GitHub Pages

The workflow in `.github/workflows/pages.yml` builds the Svelte app and publishes `dist/` when changes are pushed to `stable` or `main`. In the repository's **Settings → Pages**, set the build and deployment source to **GitHub Actions**.

## Notes

- Components V2 messages require the `IS_COMPONENTS_V2` flag (`32768`).
- Message output includes the `IS_COMPONENTS_V2` flag (`32768`) and a `components` array. Modal output is an interaction callback payload (`type: 9`) with modal metadata and components.
- JavaScript message output sends raw Discord API component payloads through discord.js REST, avoiding local builder serialization. Call `sendMessage(channel)` with a discord.js channel from your bot's existing handler. Modal output passes the modal API data directly to `interaction.showModal(modal)`.
- Python output is a starting point; adapt interaction handling and library-specific calls to your application.
- Component reference: [Discord Developer Documentation](https://docs.discord.com/developers/components/reference).