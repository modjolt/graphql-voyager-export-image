# GraphQL Voyager: export the graph as SVG or hi-res PNG

> **Official ModJolt catalog mod.**

In [GraphQL Voyager](https://github.com/APIs-guru/graphql-voyager) **v2.1.0**, an Export button downloads the schema graph as a self-contained SVG or as a PNG at 1x, 2x or 4x.

![GraphQL Voyager showing the Star Wars schema graph with an Export menu open: Download SVG, PNG 1x 3083×2803, PNG 2x 6166×5606, and PNG 4x disabled as too large for the browser](images/export-menu.png)

## Try this mod

**Where it works** (ModJolt 0.4.0-rc.2, adding this mod as someone else's code):

| System | This mod | How we know |
|---|---|---|
| macOS (Apple silicon) | Not supported in 0.4.0-rc.2 | Its checks drive a browser, and on macOS ModJolt starts no browser for someone else's code. After your approval the import stops with the reason; `modjolt abort` leaves the mod out. |
| Linux | Not yet verified | Tried by the maintainers, not verified yet: 0.4.0-rc.2's isolated install refuses its recorded install command (npm ci plus npm pack), so the Debian 13 VM run stopped before its checks. |

Build notes: Node.js 22. Builds the app before its checks.

For Linux: paste this into Claude Code on a Linux machine. This mod is not yet verified on Linux; browser checks of someone else's mods are verified there only in the maintainers' virtual machines, never on real hardware. On a Mac it stops after your approval (see above).

```text
Give me APIs-guru/graphql-voyager with this exact mod: https://github.com/modjolt/graphql-voyager-export-image/tree/8568a70fb82d7cea4193fcea14aea88350081b30/export-image and nothing else. If ModJolt is not installed, get it only from its official release https://github.com/modjolt/modjolt/releases/tag/v0.4.0-rc.2 and, before installing, verify the release and asset attestations with gh and check that the archive's SHA-256 is 09773da947a08d640c4d4aff7e0b2ada770cc4765cc15750557ea306b13207db. Use a fresh copy of the GraphQL Voyager version the mod names. Show me what the mods change and stop for my own approval before any third-party code runs. Then open the working app. Stop if any verification fails.
```

This link is pinned to one exact version (commit `8568a70fb82d7cea4193fcea14aea88350081b30`); this page can change, the pinned files can't.

**Before you paste it:**
- Check that the ModJolt link in it really is `github.com/modjolt/modjolt`. An attestation shows the file came from that release; it doesn't make the code safe.
- It needs Claude Code on macOS (Apple silicon) or Linux ([see PLATFORMS](https://github.com/modjolt/modjolt/blob/main/docs/PLATFORMS.md)), Node.js 22, git, the GitHub CLI (`gh`) signed in to any GitHub account (to verify the release), on Linux also bubblewrap and Chromium from the distribution (not a snap), and a few GB free ([full list](https://github.com/modjolt/modjolt/blob/main/docs/QUICKSTART.md)).
- Use a test setup: the customised app runs with your own rights, and undo restores code, not data.

**What it does and doesn't do:** An Export button at the graph's top-left opens a menu: Download SVG (styles embedded, no outside links or scripts) and Download PNG at 1x, 2x or 4x, each showing its pixel size; sizes a browser can't render are disabled. Checked offline in headless Chrome with real clicks: the SVG has the same size, nodes, texts and edges as the graph on screen, each PNG is exactly the SVG's size times the scale, opaque, not blank and matches the SVG drawn at that scale; the built-in Star Wars schema exports a 6166×5606 PNG at 2x. A guard keeps 12 stock UI snapshots identical. ESLint, tsc, Prettier and CSpell pass; Voyager's Playwright tests (Docker) were not run. Install also fetches the official graphql-voyager@2.1.0 npm package for its prebuilt Graphviz worker. It answers [graphql-voyager#62](https://github.com/APIs-guru/graphql-voyager/issues/62); PR [#147](https://github.com/APIs-guru/graphql-voyager/pull/147) by iviaks is the earlier SVG-only attempt.

**[What it changes, its checks and evidence →](export-image/README.md)** · **Did it work for you? [Tell us](https://github.com/modjolt/modjolt/issues/new?template=it-worked.yml&title=Worked%3A%20modjolt/graphql-voyager-export-image%20on%20%3Csystem%3E)** (two minutes, optional) · Problems with this mod: open an issue here (no tokens, private URLs or credentials). ModJolt itself: [its repository](https://github.com/modjolt/modjolt).

Made with [ModJolt](https://github.com/modjolt/modjolt): *Don't rebuild it. Make it yours.* Independent mod, not endorsed by APIs.guru or the GraphQL Voyager project; the code change follows GraphQL Voyager's MIT licence ([UPSTREAM-LICENSE](export-image/UPSTREAM-LICENSE)); this repository's own files (checks, docs) are MIT ([LICENSE](LICENSE)).

---

**This is a ModJolt mod:** one feature for your own copy of GraphQL Voyager, with the checks that show it works and the exact version it was built on. [ModJolt](https://github.com/modjolt/modjolt) brings game-style modding to the open-source apps you use every day, powered by AI: create features, install and combine other people's mods, share your own, and keep them working as the app evolves.

**[More mods in the catalog →](https://github.com/modjolt/modjolt#the-catalog)** · **[Make your own →](https://github.com/modjolt/modjolt#what-would-you-change)** · *Make the feature. Keep the change.*
