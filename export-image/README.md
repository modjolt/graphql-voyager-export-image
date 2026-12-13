# APIs-guru/graphql-voyager: Download the GraphQL Voyager graph as SVG or hi-res PNG

_In the author's words:_ Ability to save as SVG or Hi-Res PNG (graphql-voyager issue #62): an export control on the graph lets the user download the rendered schema graph as a standalone SVG (styles embedded, opens in any viewer) or as a PNG at 1x, 2x or 4x resolution; the rest of the UI and the graph render as before.

## Get this feature

_No link to this mod has been added yet, so there is no request to paste. Its author adds one when they publish it (`modjolt export export-image --url <its GitHub address, pinned to a commit>`)._

## What changes

- `package-lock.json`
- `package.json`
- `src/components/ExportMenu.tsx`
- `src/components/GraphViewport.tsx`
- `src/graph/export.ts`
- `src/graph/viewport.ts`

Flagged by the automatic screen (shown again before you approve):

- dependencies or install scripts (package-lock.json, package.json)
- names a new network address: registry.npmjs.org (package-lock.json)
- names a new network address: github.com (package-lock.json)
- names a new network address: www.w3.org (src/graph/export.ts)

## Compatibility and verification

| Field | Value |
|---|---|
| Upstream source | https://github.com/APIs-guru/graphql-voyager.git |
| Base / mod version | v2.1.0 (`07e7e65729bb`) / mod `9f3daebd258e` |
| Last tested | VERIFIED on v2.1.0 · linux-arm64 · Node 22.22.1 · 2026-12-13 |
| Behavioral checks | `svg-png-export`, `large-graph-png` (fail without the mod, pass with it); guards: `stock-unchanged` (must not change) |
| Application regression coverage | not run by the author (your agent can run APIs-guru/graphql-voyager's own tests: `modjolt test`) |
| Runtime | `modjolt use --link` gives you a command that runs the last verified copy |
| Permissions and trust | Someone else's code. Nothing of it runs before your own approval. Its checks, dependency install and build then run in the operating system's sandbox (macOS: sandbox-exec; Linux: bubblewrap): your home folder, other projects and drives closed, writes only inside the app copy, no network (the dependency download alone reaches package registries, and runs no scripts; the dependencies' install scripts, the app's own lifecycle scripts such as `prepare`, and builds then run sandboxed without network and without the git repository). The app then runs with your own rights |
| Dependencies | adds `graphql-voyager-release@npm:graphql-voyager@2.1.0 (devDependencies)`; changes the app's dependencies: `package-lock.json`, `package.json` (installed by the isolated download) |

Author-reported evidence; your agent runs every check again on your copy before the mod is used. A passing check proves the behaviour it tests, not that the code is safe or bug-free. This is not a security certification.

## Make it yours

```text
Extend this mod with my idea: <your idea>. Keep export-image as a pinned parent, verify my new behavior independently and prepare my extension for sharing without publishing it yet.
```

## Update or remove

Ask your agent to update APIs-guru/graphql-voyager or remove this mod. An update carries the mod to the new release and checks it again; if it cannot be made green, your copy stays as it was. `modjolt undo` goes back one step. This covers the app's code only; data the app stored while the mod ran stays.

## Credits and license

- Upstream: [APIs-guru/graphql-voyager](https://github.com/APIs-guru/graphql-voyager.git), MIT; its notice: [UPSTREAM-LICENSE](UPSTREAM-LICENSE). The code change is a modification of APIs-guru/graphql-voyager and is shared under its licence.
- This mod: ModJolt
- Independent mod, not endorsed by the APIs-guru/graphql-voyager project. Made with ModJolt (this line may be removed; licence notices stay).
