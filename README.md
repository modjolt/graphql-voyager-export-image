# GraphQL Voyager: export the graph as SVG or hi-res PNG

<!-- modjolt:generated start -->
<img src="images/modjolt-mark.png" alt="ModJolt" width="160">

**Official [ModJolt](https://github.com/modjolt/modjolt) mod.** ModJolt: you describe the feature you want in an app, Claude Code builds it, and ModJolt keeps it working when the app updates. Not endorsed by APIs.guru or the GraphQL Voyager project.

![GraphQL Voyager showing the Star Wars schema graph with an Export menu open: Download SVG, PNG 1x 3083×2803, PNG 2x 6166×5606, and PNG 4x disabled as too large for the browser](images/export-menu.png)

In [GraphQL Voyager](https://github.com/APIs-guru/graphql-voyager) **v2.1.0**, an Export button downloads the schema graph as a self-contained SVG or as a PNG at 1x, 2x or 4x.

**Asked for in** [graphql-voyager #62](https://github.com/APIs-guru/graphql-voyager/issues/62) ([our answer](https://github.com/APIs-guru/graphql-voyager/issues/62#issuecomment-7661862916)).

## Install

**Runs on macOS.** Its checks need a browser, so they do not run on a Mac: ModJolt adds the mod and marks it NOT CHECKED ON THIS MAC. It also runs on Linux. Checked on Debian, in a virtual machine.

**1.** Once, in Claude Code:

```text
/plugin install modjolt --marketplace modjolt/modjolt
```

**2.** Paste:

```text
Give me APIs-guru/graphql-voyager with this exact mod: https://github.com/modjolt/graphql-voyager-export-image/tree/b44200d704ead5be5bedfcb3a9c5fb08d734b6e9/export-image and nothing else. Use ModJolt from its Claude Code plugin; if ModJolt is not installed, stop and ask me to run /plugin install modjolt --marketplace modjolt/modjolt first. Use a fresh copy of the graphql-voyager version the mod names. Show me what the mod changes and stop for my own approval before any third-party code runs. Then open the working app.
```

Nothing from the mod runs until you approve it in your own terminal. The link is pinned to commit `b44200d704ead5be5bedfcb3a9c5fb08d734b6e9`.

## What it does and does not do

An Export button at the graph's top-left opens a menu: Download SVG (styles embedded, no outside links or scripts) and Download PNG at 1x, 2x or 4x, each showing its pixel size; sizes a browser can't render are disabled. Checked offline in headless Chrome with real clicks: the SVG has the same size, nodes, texts and edges as the graph on screen, each PNG is exactly the SVG's size times the scale, opaque, not blank and matches the SVG drawn at that scale; the built-in Star Wars schema exports a 6166×5606 PNG at 2x. A guard keeps 12 stock UI snapshots identical. ESLint, tsc, Prettier and CSpell pass; Voyager's Playwright tests (Docker) were not run. Install also fetches the official graphql-voyager@2.1.0 npm package for its prebuilt Graphviz worker. It answers [graphql-voyager#62](https://github.com/APIs-guru/graphql-voyager/issues/62); PR [#147](https://github.com/APIs-guru/graphql-voyager/pull/147) by iviaks is the earlier SVG-only attempt.

**Create.** Ask Claude to extend this mod and keep these checks. That stays on your machine until you share it.

**Share.** A mod you publish is a community mod under your name. It is not an official ModJolt mod.

## Checks and the tested code

| | Application runtime | Check record |
|---|---|---|
| macOS | Native. Installed, built and the feature tried on a Mac, 2026-12-15, with ModJolt 0.4.0-rc.6. | Its checks need a browser and do not run on a Mac when you add the mod. See Linux. |
| Linux | The app runs on Linux. | 2026-12-13, Debian 13 virtual machine. Code: GraphQL Voyager v2.1.0, mod tree `b44200d704ead5be5bedfcb3a9c5fb08d734b6e9`. Evidence: `images/export-menu.png` in that tree. Checks: `svg-png-export`, `large-graph-png` and `stock-unchanged`. |

Checked with Node.js 22. Install: npm ci (the graphviz worker comes from the graphql-voyager 2.1.0 release, pinned in the lock file as graphql-voyager-release). Builds the app before its checks.

Older link: commit `8568a70` (v2.1.0) is no longer the install reference: install `npm ci` plus `npm pack`, refused by 0.4.0-rc.2 for someone else's code; kept so old links resolve.

## Licence

Independent mod, not endorsed by APIs.guru or the GraphQL Voyager project; the code change follows GraphQL Voyager's MIT licence ([UPSTREAM-LICENSE](export-image/UPSTREAM-LICENSE)); this repository's own files (checks, docs) are MIT ([LICENSE](LICENSE)).

Made with [ModJolt](https://github.com/modjolt/modjolt). Make the feature. Keep the change. Share the feature, not the fork.
<!-- modjolt:generated end -->
