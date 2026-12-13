# APIs-guru/graphql-voyager: Download the GraphQL Voyager graph as SVG or hi-res PNG

_In the author's words:_ Ability to save as SVG or Hi-Res PNG (graphql-voyager issue #62): an export control on the graph lets the user download the rendered schema graph as a standalone SVG (styles embedded, opens in any viewer) or as a PNG at 1x, 2x or 4x resolution; the rest of the UI and the graph render as before.

## What it does

**Benefit:** GraphQL Voyager gets an **Export** button in the top-left corner of the graph. It downloads the schema graph you are looking at as a file you can put in docs, slides or a wiki:

- **Download SVG**: a standalone vector file of the whole graph (with your current settings: root type, Skip Relay, Skip deprecated, Show leaf fields, sort order). Voyager's colours and fonts are written into the file, so it looks the same in a browser, an image viewer, Inkscape or Figma, without Voyager's stylesheet. No scripts and no links to outside files.
- **Download PNG 1x / 2x / 4x**: a PNG of the same graph at 1, 2 or 4 times its natural size, on a white background. Each menu entry shows the size in pixels before you click (the Star Wars demo schema is 3083 × 2803 px at 1x, 6166 × 5606 px at 2x).
- The file is the whole graph at its natural size, not the part currently zoomed into, and nothing is selected or faded in it.
- Sizes the browser cannot encode (over 16384 px on a side or about 120 megapixels) are shown greyed out as "too large for the browser"; SVG always works.
- Nothing else changes: the doc panel, the settings bar, the graph and the zoom buttons are exactly as in stock v2.1.0.

Answers [APIs-guru/graphql-voyager#62 "Ability to save as SVG or Hi-Res PNG"](https://github.com/APIs-guru/graphql-voyager/issues/62).

![The Export menu on the Star Wars demo schema, with the PNG sizes; 4x is too large for this schema](images/export-menu.png)

![The downloaded 2x PNG (6166 x 5606 px), shown scaled down](images/png-2x.png)

![The downloaded SVG opened on its own, outside Voyager, at its natural size](images/svg.png)

- **Verified on:** GraphQL Voyager **v2.1.0** (commit `07e7e65729bb`, tagged 2024-09-24; the newest tag and the npm `latest` version; the newest GitHub "release" entry is v2.0.0), macOS (darwin-arm64), **Node 22.22.1**. This changes your own copy of Voyager's demo app (the page `npm start` or the `graphql-voyager` command serves). The library build would get the same button, but only the standalone demo page was tested.
- **Build note:** Voyager's own `npm start` first builds its Graphviz worker with Docker and Emscripten. The mod's setup does not need Docker: `install` also fetches the official `graphql-voyager@2.1.0` package from npm (`npm pack`, integrity-checked by npm), and `build` takes the prebuilt worker from that package's source map (`worker-dist/voyager.worker.js`, checked against the worker hash embedded next to it) and then runs `webpack --env standalone`.

**Checks** (headless Chrome against the built app's own demo page, which loads a schema through its `?url=` parameter, served by the check itself; no internet):

- `svg-png-export` (proof, fails without the mod): with a small fictional "bookshop" schema (Query, Book, Author, Publisher, Review), the graph view has a visible, clickable export button; its menu's **SVG** item downloads a `.svg` that parses as an SVG document, has the same type nodes (ids and every text) and the same 10 edges as the graph on screen and the same width and height, refers to no outside file, contains no scripts, and, rendered on its own outside the app, is drawn in the app's type-header colour. **PNG 1x, 2x and 4x** each download a real PNG whose width and height are the SVG's pixel size times 1, 2 and 4 (1273 × 685, 2546 × 1370, 5092 × 2740), with an opaque background, at least 5% of pixels drawn, the type-header colour present, and the same picture as the SVG drawn at that scale. The graph on screen is unchanged afterwards.
- `large-graph-png` (proof, fails without the mod and failed on the first version of this mod): the same on Voyager's own Star Wars demo schema (7 types, 31 edges): the SVG matches the screen, and **PNG 2x** downloads a 6166 × 5606 px PNG that matches the SVG.
- `stock-unchanged` (guard): the doc panel, the settings bar, the graph SVG and the zoom buttons are DOM-identical (`outerHTML`) to stock v2.1.0 after loading, after selecting the type Book in the doc panel, and after clicking Zoom in (12 snapshots in `checks/stock-dom.json`, recorded from stock with `export.mjs record`, recorded twice and identical; svg-pan-zoom's time-based viewport id is normalised).
- The app's own tests (`modjolt test`): ESLint on the whole repository, TypeScript (`tsc`), Prettier on `src`, `worker`, `tests` and `scripts`, and CSpell on `src` pass on untouched v2.1.0 and with the mod. Voyager's Playwright tests (`npm run testonly`) need Docker and Linux screenshots and were not run.
- The checks need `CHROME` set to the path of Google Chrome or Chromium.

**Limits**

- The export is the whole graph with nothing selected; it does not reproduce the current zoom, a selected type, or hover highlights. Edge labels, which Voyager only shows on hover, are hidden in the file too.
- The file uses Voyager's font list (Helvetica Neue, Helvetica, Arial, sans-serif); a viewer without these fonts substitutes its own.
- Very large schemas: PNG sizes over 16384 px on a side or about 120 megapixels are disabled; if the browser still refuses, a message says so. SVG has no size limit.
- File names are fixed (`graphql-voyager.svg`, `graphql-voyager@2x.png`).
- The button is always shown, also when Voyager is embedded as a library (there is no option to hide it).

## Get this feature

_No link to this mod has been added yet, so there is no request to paste. Its author adds one when they publish it (`modjolt export export-image --url <its GitHub address, pinned to a commit>`)._

## What changes

- `src/components/ExportMenu.tsx`
- `src/components/GraphViewport.tsx`
- `src/graph/export.ts`
- `src/graph/viewport.ts`

Flagged by the automatic screen (shown again before you approve):

- names a new network address: www.w3.org (src/graph/export.ts). These are the standard SVG and XLink namespace names written into the SVG file; nothing is fetched from them.

## Compatibility and verification

| Field | Value |
|---|---|
| Upstream source | https://github.com/APIs-guru/graphql-voyager.git |
| Base / mod version | v2.1.0 (`07e7e65729bb`) / mod `f282e094fd57` |
| Last tested | VERIFIED on v2.1.0 · darwin-arm64 · Node 22.22.1 · 2026-12-12 (UTC) |
| Behavioral checks | `svg-png-export`, `large-graph-png` (fail without the mod, pass with it); guards: `stock-unchanged` (must not change) |
| Application regression coverage | `modjolt test` run by the author on 2026-12-13: ESLint, `tsc`, Prettier and CSpell pass on untouched v2.1.0 and with the mod; the Playwright screenshot tests need Docker and were not run |
| Runtime | `modjolt use --link` gives you a command that runs the last verified copy |
| Permissions and trust | Someone else's code. Nothing of it runs before your own approval. Its checks, dependency install and build then run in the macOS sandbox: your home folder, other projects and drives closed, writes only inside the app copy, no network (the dependency download alone reaches package registries, with no install scripts). The app then runs with your own rights |
| Dependencies | none added to the app. Setup also downloads the official `graphql-voyager@2.1.0` npm package (MIT, about 2 MB) to reuse its prebuilt Graphviz worker instead of building it with Docker |

Author-reported evidence; your agent runs every check again on your copy before the mod is used. A passing check proves the behaviour it tests, not that the code is safe or bug-free. This is not a security certification.

## Make it yours

```text
Extend this mod with my idea: <your idea>. Keep export-image as a pinned parent, verify my new behavior independently and prepare my extension for sharing without publishing it yet.
```

## Update or remove

Ask your agent to update APIs-guru/graphql-voyager or remove this mod. An update carries the mod to the new release and checks it again; if it cannot be made green, your copy stays as it was. `modjolt undo` goes back one step. This covers the app's code only; data the app stored while the mod ran stays.

## Credits and license

- GraphQL Voyager is made by APIs.guru (IvanGoncharov) and the GraphQL Voyager contributors (MIT). The request is #62 by ch3ckmat3 (2018), with 12 thumbs-up; robbyemmert described the SVG + sized PNG export this mod follows.
- Prior work on the same request: mjbcopland's "Download SVG" branch (2018) and [APIs-guru/graphql-voyager#147](https://github.com/APIs-guru/graphql-voyager/pull/147) "[feature] Implement simple saving SVG schemes" by iviaks, open since 2020 (it now conflicts with the current code). #147 saves the SVG without its styles (iviaks noted styles could be embedded); this mod embeds them and adds PNG. If #147 or another native export is merged, this mod can be retired.
- Upstream: [APIs-guru/graphql-voyager](https://github.com/APIs-guru/graphql-voyager.git), MIT; its notice: [UPSTREAM-LICENSE](UPSTREAM-LICENSE). The code change is a modification of APIs-guru/graphql-voyager and is shared under its licence.
- This mod: ModJolt
- Independent mod, not endorsed by the APIs-guru/graphql-voyager project. Made with ModJolt (this line may be removed; licence notices stay).
