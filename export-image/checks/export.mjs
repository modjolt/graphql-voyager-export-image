// Drives the built GraphQL Voyager demo page (the app's own index.html) in headless Chrome. The page
// loads a fixed, fictional test schema (bookshop-introspection.json) from this script's local
// server through its own ?url= parameter, exactly as a user points Voyager at an endpoint.
//
//   node export.mjs export     the graph view has an export control; "SVG" downloads a standalone SVG
//                              with the same type nodes, fields and edges as the graph on screen and
//                              its colours embedded; "PNG 1x/2x/4x" download PNGs whose size is the
//                              graph's size times the scale and whose pixels match the SVG     (proof)
//   node export.mjs unchanged  the doc panel, the settings bar, the graph SVG and the zoom buttons
//                              are DOM-identical to stock v2.1.0 (stock-dom.json), after load,
//                              after selecting a type and after zooming in                      (guard)
//   node export.mjs record     writes stock-dom.json (run on stock only)
//
// Needs the app built into $MODJOLT_BUILD/app (the build command does that) and CHROME set to the
// path of a Google Chrome or Chromium binary.
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const mode = process.argv[2];
if (!["export", "unchanged", "record"].includes(mode)) {
  console.error("usage: node export.mjs export|unchanged|record");
  process.exit(2);
}
const ROOT = path.join(process.env.MODJOLT_BUILD || process.env.APEX_BUILD || "", "app");
if (!fs.existsSync(path.join(ROOT, "voyager.standalone.js"))) {
  console.error(`no built app at ${ROOT} (run the build first)`);
  process.exit(2);
}
if (!process.env.CHROME || !fs.existsSync(process.env.CHROME)) {
  console.error("set CHROME to the path of a Google Chrome or Chromium binary");
  process.exit(2);
}
const BASELINE = path.join(HERE, "stock-dom.json");
const INTROSPECTION = fs.readFileSync(path.join(HERE, "bookshop-introspection.json"));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let done = false;
const fail = (msg) => { console.error(`FAIL: ${msg}`); cleanup(); process.exit(1); };

// ---- a tiny static server: the built app and the test schema's endpoint -------------------
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".png": "image/png", ".ico": "image/x-icon", ".map": "application/json", ".svg": "image/svg+xml" };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (p === "/graphql") {
    res.writeHead(200, { "content-type": "application/json" });
    return res.end(INTROSPECTION);
  }
  const file = path.join(ROOT, path.normalize(p === "/" ? "/index.html" : p));
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const origin = `http://127.0.0.1:${server.address().port}`;

// ---- headless Chrome over the DevTools protocol ----------------------------------------
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "voyager-chrome-"));
const downloads = fs.mkdtempSync(path.join(os.tmpdir(), "voyager-dl-"));
const chrome = spawn(process.env.CHROME, [
  // --no-sandbox: the check already runs inside the operating-system sandbox
  "--headless=new", "--no-sandbox", "--disable-gpu", "--disable-crash-reporter", "--disable-breakpad",
  "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--disable-background-networking",
  "--disable-sync", "--hide-scrollbars", "--force-device-scale-factor=1", "--window-size=1400,900",
  `--user-data-dir=${profile}`, "--remote-debugging-port=0", "about:blank",
], { stdio: ["ignore", "ignore", "pipe"] });
let chromeErr = "";
chrome.stderr.on("data", (d) => (chromeErr += d));
function cleanup() {
  done = true;
  try { chrome.kill("SIGKILL"); } catch {}
  try { server.close(); } catch {}
  for (const d of [profile, downloads]) try { fs.rmSync(d, { recursive: true, force: true }); } catch {}
}
process.on("exit", cleanup);
process.on("unhandledRejection", (e) => fail(String(e?.stack || e)));
process.on("uncaughtException", (e) => fail(String(e?.stack || e)));
setTimeout(() => fail("timed out"), 280_000);
chrome.on("exit", (code, sig) => { if (!done) fail(`Chrome stopped (${code ?? sig}): ${chromeErr.slice(-800)}`); });

let port;
for (let i = 0; i < 300 && !port; i++) {
  const f = path.join(profile, "DevToolsActivePort");
  if (fs.existsSync(f)) port = fs.readFileSync(f, "utf8").split("\n")[0].trim() || undefined;
  if (!port) await sleep(100);
}
if (!port) fail(`Chrome did not start: ${chromeErr.slice(-500)}`);

const connect = async (url) => {
  const ws = new WebSocket(url);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let nextId = 1;
  const pending = new Map();
  const listeners = [];
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
    } else if (msg.method) for (const l of listeners) l(msg);
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = nextId++;
    const timer = setTimeout(() => { pending.delete(id); reject(new Error(`no answer from Chrome to ${method}`)); }, 30_000);
    pending.set(id, { resolve: (v) => { clearTimeout(timer); resolve(v); }, reject: (e) => { clearTimeout(timer); reject(e); } });
    ws.send(JSON.stringify({ id, method, params }));
  });
  return { send, on: (l) => listeners.push(l) };
};
const version = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json();
const browser = await connect(version.webSocketDebuggerUrl);
const page = await connect((await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === "page").webSocketDebuggerUrl);
const { send } = page;

// Downloads land in a temporary folder under a generated name; we track them by their events.
const dl = new Map();
browser.on((m) => {
  if (m.method === "Browser.downloadWillBegin") dl.set(m.params.guid, { name: m.params.suggestedFilename, state: "started" });
  if (m.method === "Browser.downloadProgress" && dl.has(m.params.guid)) dl.get(m.params.guid).state = m.params.state;
});
await browser.send("Browser.setDownloadBehavior", { behavior: "allowAndName", downloadPath: downloads, eventsEnabled: true });

const evaluate = async (expr) => {
  const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true, userGesture: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result.value;
};
const waitFor = async (expr, what, ms = 60_000) => {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try { if (await evaluate(expr)) return; } catch {}
    await sleep(200);
  }
  let state = "";
  try { state = await evaluate(`location.href + " | " + document.querySelectorAll("g.node").length + " nodes | " + (document.body.innerText || "").replace(/\\s+/g, " ").slice(0, 300)`); } catch (e) { state = String(e); }
  fail(`waited ${ms / 1000}s for ${what} (page: ${state})`);
};
const click = async (x, y) => {
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y });
  await send("Input.dispatchMouseEvent", { type: "mousePressed", x, y, button: "left", clickCount: 1 });
  await send("Input.dispatchMouseEvent", { type: "mouseReleased", x, y, button: "left", clickCount: 1 });
  await sleep(400);
};
// Clicks the middle of an element, after checking that a person could click it there (visible, on top).
const clickEl = async (elExpr, what) => {
  const box = await evaluate(`(() => { const el = (${elExpr}); if (!el) return null;
    const r = el.getBoundingClientRect(); const x = r.x + r.width / 2, y = r.y + r.height / 2;
    const hit = document.elementFromPoint(x, y);
    return { x, y, w: r.width, h: r.height, onTop: !!hit && (hit === el || el.contains(hit)) }; })()`);
  if (!box) fail(`could not find ${what}`);
  if (!(box.w > 0 && box.h > 0) || !box.onTop) fail(`${what} is not visible or is covered (${JSON.stringify(box)})`);
  await click(box.x, box.y);
};
await send("Page.enable");
await send("Runtime.enable");
await send("Network.enable");
// the demo page includes an analytics tag; the check runs offline, so it is blocked up front
await send("Network.setBlockedURLs", { urls: ["*googletagmanager.com*"] });
await send("Emulation.setDeviceMetricsOverride", { width: 1400, height: 900, deviceScaleFactor: 1, mobile: false });

const TYPES_SHOWN = ["Query", "Book", "Author", "Publisher", "Review"];
const H = `
  const outerSvg = () => { const n = document.querySelector(".graphql-voyager g.node"); if (!n) return null;
    let s = n.ownerSVGElement; while (s.ownerSVGElement) s = s.ownerSVGElement; return s; };
  const norm = (s) => (s || "").replace(/\\s+/g, " ").trim();
  const nodesOf = (root) => [...root.querySelectorAll("g.node")].map((g) => ({ id: g.id,
    text: [...g.querySelectorAll("text")].map((t) => norm(t.textContent)).filter(Boolean).join(" | ") }))
    .sort((a, b) => a.id.localeCompare(b.id));
  const edgesOf = (root) => [...root.querySelectorAll("g.edge")].map((g) => (g.getAttribute("data-from") || "") + " => " + (g.getAttribute("data-to") || "")).sort();
`;
const load = async () => {
  await send("Page.navigate", { url: `${origin}/index.html?url=${encodeURIComponent(origin + "/graphql")}` });
  await waitFor(`(() => { ${H} const s = outerSvg(); return !!s && s.querySelectorAll("g.node").length >= 5
    && !!document.querySelector('[aria-label="Zoom in"]') && !!s.querySelector(".svg-pan-zoom_viewport"); })()`, "the test schema's graph");
  await sleep(800);
  const names = await evaluate(`(() => { ${H} return nodesOf(outerSvg()).map((n) => n.id); })()`);
  for (const t of TYPES_SHOWN) if (!names.some((n) => n === "TYPE::" + t)) fail(`the graph does not show type ${t} (nodes: ${names.join(", ")})`);
};

if (mode === "export") {
  await load();
  const live = await evaluate(`(() => { ${H} const s = outerSvg(); return { nodes: nodesOf(s), edges: edgesOf(s),
    header: getComputedStyle(s.querySelector("g.node .type-title polygon")).fill,
    size: [s.getAttribute("width"), s.getAttribute("height")] }; })()`);
  // The export control: a button in the graph view labelled (or titled) export/download.
  const FIND_BTN = `[...document.querySelectorAll(".graphql-voyager button")].find((b) =>
    /export|download|save/i.test((b.getAttribute("aria-label") || "") + " " + (b.title || "") + " " + b.textContent)
    && !b.closest(".doc-panel"))`;
  if (!(await evaluate(`!!(${FIND_BTN})`))) {
    const labels = await evaluate(`[...document.querySelectorAll(".graphql-voyager button")].map((b) => b.getAttribute("aria-label") || b.textContent.trim()).filter(Boolean).join(", ")`);
    fail(`the graph view has no export control (no button labelled export, download or save; buttons: ${labels})`);
  }
  const ITEM = (re) => `[...document.querySelectorAll('[role="menuitem"]')].find((m) => ${re}.test(m.innerText))`;
  const download = async (re, what) => {
    await clickEl(FIND_BTN, "the export button");
    await waitFor(`!!(${ITEM(re)})`, `the menu item ${what}`, 10_000);
    const before = new Set(dl.keys());
    await clickEl(ITEM(re), `the menu item ${what}`);
    const end = Date.now() + 60_000;
    let guid;
    while (Date.now() < end) {
      guid = [...dl.keys()].find((g) => !before.has(g));
      if (guid && dl.get(guid).state === "completed") break;
      if (guid && dl.get(guid).state === "canceled") fail(`the ${what} download was canceled`);
      await sleep(200);
    }
    if (!guid || dl.get(guid).state !== "completed") fail(`clicking ${what} downloaded nothing within 60 s`);
    await sleep(300);
    // the menu closes after a choice
    await waitFor(`!(${ITEM(re)})`, `the menu to close after ${what}`, 10_000);
    return { name: dl.get(guid).name, bytes: fs.readFileSync(path.join(downloads, guid)) };
  };

  // --- SVG -----------------------------------------------------------------------------
  const svg = await download("/\\bSVG\\b/i", "SVG");
  if (!/\.svg$/i.test(svg.name)) fail(`the SVG download is named "${svg.name}", expected *.svg`);
  const svgText = svg.bytes.toString("utf8");
  const s = await evaluate(`(async () => { ${H}
    const text = ${JSON.stringify(svgText)};
    const doc = new DOMParser().parseFromString(text, "image/svg+xml");
    const root = doc.documentElement;
    if (doc.querySelector("parsererror") || root.localName !== "svg" || root.namespaceURI !== "http://www.w3.org/2000/svg")
      return { error: "not a well-formed SVG document: " + text.slice(0, 200) };
    const vb = (root.getAttribute("viewBox") || "").trim().split(/[\\s,]+/).map(Number);
    const external = [...doc.querySelectorAll("*")].flatMap((e) => [...e.attributes]
      .filter((a) => /href$/.test(a.name) && !a.value.startsWith("#")).map((a) => e.localName + " " + a.name + "=" + a.value));
    // Render the file on its own, as an image in a blank canvas, outside the app's stylesheet.
    const img = new Image();
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(text);
    try { await img.decode(); } catch (e) { return { error: "the SVG does not render as an image: " + e }; }
    const c = document.createElement("canvas"); c.width = img.naturalWidth; c.height = img.naturalHeight;
    const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0);
    const px = g.getImageData(0, 0, c.width, c.height).data;
    let header = 0, ink = 0;
    for (let i = 0; i < px.length; i += 4) {
      if (Math.abs(px[i] - 84) < 6 && Math.abs(px[i + 1] - 143) < 6 && Math.abs(px[i + 2] - 158) < 6) header++;
      if (px[i] < 235 || px[i + 1] < 235 || px[i + 2] < 235) ink++;
    }
    return { nodes: nodesOf(root), edges: edgesOf(root), vb, size: [root.getAttribute("width"), root.getAttribute("height")], width: img.naturalWidth, height: img.naturalHeight,
      external, header, ink, total: px.length / 4, scripts: doc.querySelectorAll("script, foreignObject").length };
  })()`);
  if (s.error) fail(s.error);
  if (s.vb.length !== 4 || !(s.vb[2] > 0 && s.vb[3] > 0)) fail(`the SVG has no usable viewBox (${s.vb})`);
  if (JSON.stringify(s.size) !== JSON.stringify(live.size)) fail(`the SVG's size ${s.size} differs from the graph's ${live.size}`);
  if (s.external.length) fail(`the SVG refers to outside files: ${s.external.join(", ")}`);
  if (s.scripts) fail(`the SVG contains ${s.scripts} script/foreignObject elements`);
  const show = (a) => JSON.stringify(a).slice(0, 600);
  if (JSON.stringify(s.nodes) !== JSON.stringify(live.nodes)) fail(`the SVG's type nodes differ from the graph on screen:\n  svg:    ${show(s.nodes)}\n  screen: ${show(live.nodes)}`);
  if (JSON.stringify(s.edges) !== JSON.stringify(live.edges)) fail(`the SVG's edges differ from the graph on screen:\n  svg:    ${show(s.edges)}\n  screen: ${show(live.edges)}`);
  for (const t of TYPES_SHOWN) if (!s.nodes.some((n) => n.id === "TYPE::" + t && n.text.startsWith(t))) fail(`type ${t} is missing in the SVG`);
  if (live.header !== "rgb(84, 143, 158)") fail(`unexpected type header colour on screen: ${live.header}`);
  // the type headers are drawn in the app's colour when the file is shown on its own (styles embedded)
  if (s.header < 5 * 200) fail(`the SVG on its own shows only ${s.header} pixels of the type-header colour (styles not embedded?)`);
  if (s.ink / s.total < 0.05) fail(`the SVG on its own is nearly blank (${s.ink} of ${s.total} pixels drawn)`);
  console.log(`ok SVG "${svg.name}": ${s.nodes.length} type nodes and ${s.edges.length} edges, same as on screen; ${s.size.join("x")} (${s.width}x${s.height} px), renders standalone with the app's colours`);

  // --- PNG at 1x, 2x, 4x ------------------------------------------------------------------
  const pngSize = (b) => {
    if (b.length < 24 || b.toString("latin1", 1, 4) !== "PNG" || b.toString("latin1", 12, 16) !== "IHDR") return null;
    return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  };
  for (const scale of [1, 2, 4]) {
    const png = await download(`/PNG\\s*${scale}\\s*x/i`, `PNG ${scale}x`);
    if (!/\.png$/i.test(png.name)) fail(`the PNG ${scale}x download is named "${png.name}", expected *.png`);
    const size = pngSize(png.bytes);
    if (!size) fail(`the PNG ${scale}x download is not a PNG file`);
    // 1x is the SVG's own size in CSS pixels (as a browser or image viewer shows it at 100%)
    const ew = Math.round(s.width * scale), eh = Math.round(s.height * scale);
    if (Math.abs(size.w - ew) > 1 || Math.abs(size.h - eh) > 1) fail(`the PNG ${scale}x is ${size.w}x${size.h}, expected ${ew}x${eh} (the graph's ${s.width}x${s.height} px times ${scale})`);
    // Pixels: not blank, and the same picture as the SVG drawn at that scale.
    const p = await evaluate(`(async () => {
      const b64 = ${JSON.stringify(png.bytes.toString("base64"))};
      const bin = Uint8Array.from(atob(b64), (ch) => ch.charCodeAt(0));
      const bmp = await createImageBitmap(new Blob([bin], { type: "image/png" }));
      const w = bmp.width, h = bmp.height;
      const read = (draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h;
        const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); draw(g); return g.getImageData(0, 0, w, h).data; };
      const a = read((g) => g.drawImage(bmp, 0, 0));
      const img = new Image(); img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(${JSON.stringify(svgText)});
      await img.decode();
      const r = read((g) => g.drawImage(img, 0, 0, w, h));
      let ink = 0, header = 0, diff = 0, opaque = 0;
      for (let i = 0; i < a.length; i += 4) {
        if (a[i] < 235 || a[i + 1] < 235 || a[i + 2] < 235) ink++;
        if (Math.abs(a[i] - 84) < 6 && Math.abs(a[i + 1] - 143) < 6 && Math.abs(a[i + 2] - 158) < 6) header++;
        diff += Math.abs(a[i] - r[i]) + Math.abs(a[i + 1] - r[i + 1]) + Math.abs(a[i + 2] - r[i + 2]);
      }
      // the PNG itself has an opaque background (it is not a transparent image that looks blank on dark viewers)
      const raw = document.createElement("canvas"); raw.width = w; raw.height = h; raw.getContext("2d").drawImage(bmp, 0, 0);
      const rp = raw.getContext("2d").getImageData(0, 0, w, h).data;
      for (let i = 3; i < rp.length; i += 4) if (rp[i] === 255) opaque++;
      return { ink, header, total: a.length / 4, meanDiff: diff / (a.length / 4 * 3), opaque };
    })()`);
    if (p.ink / p.total < 0.05) fail(`the PNG ${scale}x is nearly blank (${p.ink} of ${p.total} pixels drawn)`);
    if (p.header < 5 * 200 * scale * scale) fail(`the PNG ${scale}x has only ${p.header} pixels of the type-header colour`);
    if (p.meanDiff > 3) fail(`the PNG ${scale}x differs from the exported SVG drawn at ${scale}x (mean difference ${p.meanDiff.toFixed(2)} per channel)`);
    if (p.opaque !== p.total) fail(`the PNG ${scale}x has ${p.total - p.opaque} transparent pixels (expected an opaque background)`);
    console.log(`ok PNG ${scale}x "${png.name}": ${size.w}x${size.h}, ${(100 * p.ink / p.total).toFixed(1)}% drawn, matches the SVG (mean diff ${p.meanDiff.toFixed(2)})`);
  }
  // the graph on screen is still there and unchanged by exporting
  const after = await evaluate(`(() => { ${H} const s = outerSvg(); return { nodes: nodesOf(s), edges: edgesOf(s) }; })()`);
  if (JSON.stringify(after) !== JSON.stringify({ nodes: live.nodes, edges: live.edges })) fail("the graph on screen changed after exporting");
  console.log("PASS: SVG and PNG 1x/2x/4x export the graph on screen");
  cleanup();
  process.exit(0);
}

// ---- guard: stock parts of the UI, DOM-identical ------------------------------------------
const snap = () => evaluate(`(() => { ${H}
  const zoom = document.querySelector('[aria-label="Zoom in"]').parentElement;
  return { panel: document.querySelector(".doc-panel").outerHTML, settings: document.querySelector(".menu-content").outerHTML,
    // svg-pan-zoom names its viewport group after the current time; that id is normalised
    graph: outerSvg().outerHTML.replace(/id="viewport-\\d+"/g, 'id="viewport-N"'), zoom: zoom.outerHTML }; })()`);
const snaps = {};
await load();
snaps.loaded = await snap();
// select the type Book the way a person does: click its name in the doc panel
await clickEl(`[...document.querySelectorAll(".doc-panel .type-name, .doc-panel a, .doc-panel [class*=type]")].find((e) => e.textContent.trim() === "Book")`, "Book in the doc panel");
await waitFor(`!!document.querySelector("g.node.selected")`, "Book to be selected", 10_000);
await sleep(800);
snaps.selected = await snap();
await clickEl(`document.querySelector('[aria-label="Zoom in"]')`, "the Zoom in button");
await sleep(800);
snaps.zoomed = await snap();

if (mode === "record") {
  fs.writeFileSync(BASELINE, JSON.stringify(snaps, null, 1) + "\n");
  console.log(`recorded ${Object.keys(snaps).length * 4} snapshots to stock-dom.json`);
  cleanup();
  process.exit(0);
}
const base = JSON.parse(fs.readFileSync(BASELINE, "utf8"));
const diffs = [];
for (const [state, parts] of Object.entries(base)) for (const [part, html] of Object.entries(parts)) {
  const now = snaps[state]?.[part];
  if (now !== html) {
    let i = 0; while (i < html.length && now && html[i] === now[i]) i++;
    diffs.push(`${state}/${part}: differs at ${i}: stock "${html.slice(Math.max(0, i - 80), i + 120)}" now "${(now || "<missing>").slice(Math.max(0, i - 80), i + 120)}"`);
  }
}
if (diffs.length) fail(`${diffs.length} part(s) differ from stock v2.1.0:\n${diffs.join("\n")}`);
console.log(`PASS: ${Object.keys(base).length * 4} snapshots (doc panel, settings, graph, zoom buttons; loaded, selected, zoomed) identical to stock v2.1.0`);
cleanup();
process.exit(0);
