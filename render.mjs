// render.mjs — renders entry.png (1024x1024) from content.json.
//
// Cream-broadsheet layout: black dateline band, Playfair date masthead,
// red subtitle, region strip, hero panel with two side panels, stat band,
// four mini-cards, a wide strip, a UTC timeline, ALSO ON briefs and a
// DATE CHECK box. Engine: satori (element tree -> SVG) + @resvg/resvg-js
// (SVG -> PNG), resolved from a local tools folder so the render runs
// fully offline. Override the engine location with NEWS_POSTER_ENGINE.
//
//   node render.mjs            (writes entry.png next to this file)
//   node render.mjs out.png    (writes to the given path)

import { readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const engineDir = process.env.NEWS_POSTER_ENGINE ?? "/home/hatch/workspace/tools/news-poster";
const require = createRequire(join(engineDir, "package.json"));
const satori = require("satori").default;
const { Resvg } = require("@resvg/resvg-js");

const fontFile = (pkg, file) => readFile(join(engineDir, "node_modules", "@fontsource", pkg, "files", file));
const fonts = [
  { name: "Archivo", data: await fontFile("archivo", "archivo-latin-700-normal.woff"), weight: 700, style: "normal" },
  { name: "Archivo", data: await fontFile("archivo", "archivo-latin-800-normal.woff"), weight: 800, style: "normal" },
  { name: "Archivo", data: await fontFile("archivo", "archivo-latin-900-normal.woff"), weight: 900, style: "normal" },
  { name: "Inter", data: await fontFile("inter", "inter-latin-400-normal.woff"), weight: 400, style: "normal" },
  { name: "Inter", data: await fontFile("inter", "inter-latin-500-normal.woff"), weight: 500, style: "normal" },
  { name: "Inter", data: await fontFile("inter", "inter-latin-600-normal.woff"), weight: 600, style: "normal" },
  { name: "Playfair Display", data: await fontFile("playfair-display", "playfair-display-latin-800-italic.woff"), weight: 800, style: "italic" },
  { name: "Playfair Display", data: await fontFile("playfair-display", "playfair-display-latin-900-normal.woff"), weight: 900, style: "normal" },
];

const el = (type, style, children) => ({ type, props: { style, children } });
const div = (style, children) => el("div", style, children);
const span = (style, children) => el("span", style, children);

const PAPER = "#f7f2e7";
const INK = "#141310";
const SOFT = "#3d3a33";
const FAINT = "#7a7466";
const RED = "#b3352c";
const RULE = "#141310";
const HAIR = "rgba(20,19,16,0.25)";

const chip = (tag) =>
  span(
    {
      fontFamily: "Archivo", fontWeight: 700, fontSize: 10.5, letterSpacing: 1.6,
      color: PAPER, backgroundColor: tag === "CONFIRMED" ? "#2e6b34" : "#8a5a12",
      padding: "2px 7px", borderRadius: 3,
    },
    tag,
  );

const head = (s, size = 12) =>
  div({ display: "flex", justifyContent: "space-between", alignItems: "center" }, [
    div({ display: "flex", alignItems: "center" }, [
      span({ fontFamily: "Archivo", fontWeight: 900, fontSize: size + 3, color: RED, marginRight: 8 }, s.num),
      span({ fontFamily: "Archivo", fontWeight: 700, fontSize: size, letterSpacing: 2, color: FAINT }, s.kicker),
    ]),
    chip(s.tag),
  ]);

const heroBlock = (s) =>
  div(
    { display: "flex", flexDirection: "column", flex: 1.55, border: `2px solid ${RULE}`, padding: "13px 17px", marginRight: 12 },
    [
      head(s, 12.5),
      span({ fontFamily: "Archivo", fontWeight: 800, fontSize: 25, lineHeight: 1.12, color: INK, marginTop: 8 }, s.headline),
      span({ fontFamily: "Inter", fontWeight: 400, fontSize: 13.5, lineHeight: 1.38, color: SOFT, marginTop: 8 }, s.summary),
      div({ display: "flex", marginTop: "auto", paddingTop: 8 }, [
        ...s.stats.map((st, i) =>
          div({ display: "flex", alignItems: "baseline", marginRight: i === 0 ? 30 : 0 }, [
            span({ fontFamily: "Archivo", fontWeight: 900, fontSize: 30, color: RED, marginRight: 7 }, st.n),
            span({ fontFamily: "Inter", fontWeight: 500, fontSize: 11.5, color: FAINT }, st.label.toUpperCase()),
          ]),
        ),
        span({ fontFamily: "Inter", fontWeight: 500, fontSize: 11.5, color: FAINT, marginLeft: "auto" }, s.source),
      ]),
    ],
  );

const sidePanel = (s, last) =>
  div(
    { display: "flex", flexDirection: "column", flex: 1, border: `1px solid ${HAIR}`, padding: "11px 14px", marginBottom: last ? 0 : 10 },
    [
      head(s, 11),
      span({ fontFamily: "Archivo", fontWeight: 800, fontSize: 15, lineHeight: 1.16, color: INK, marginTop: 6 }, s.headline),
      span({ fontFamily: "Inter", fontWeight: 400, fontSize: 11.5, lineHeight: 1.3, color: SOFT, marginTop: 5 }, s.summary),
    ],
  );

const miniCard = (s, last) =>
  div(
    { display: "flex", flexDirection: "column", flex: 1, borderTop: `3px solid ${INK}`, padding: "9px 10px 0 0", marginRight: last ? 0 : 14 },
    [
      head(s, 10.5),
      div({ display: "flex", alignItems: "baseline", marginTop: 7 }, [
        span({ fontFamily: "Archivo", fontWeight: 900, fontSize: 25, color: RED, marginRight: 7 }, s.stat),
        span({ fontFamily: "Inter", fontWeight: 500, fontSize: 10.5, color: FAINT }, s.statLabel.toUpperCase()),
      ]),
      span({ fontFamily: "Archivo", fontWeight: 800, fontSize: 15.5, lineHeight: 1.16, color: INK, marginTop: 6 }, s.headline),
      span({ fontFamily: "Inter", fontWeight: 400, fontSize: 12, lineHeight: 1.34, color: SOFT, marginTop: 5 }, s.summary),
    ],
  );

function buildPoster(c) {
  return div(
    { display: "flex", flexDirection: "column", width: 1024, height: 1024, boxSizing: "border-box", backgroundColor: PAPER, fontFamily: "Inter", padding: "18px 34px 12px" },
    [
      // dateline band
      div(
        { display: "flex", justifyContent: "space-between", backgroundColor: INK, color: PAPER, padding: "7px 14px" },
        [
          span({ fontFamily: "Archivo", fontWeight: 900, fontSize: 14, letterSpacing: 3 }, c.band.left),
          span({ fontFamily: "Archivo", fontWeight: 700, fontSize: 11.5, letterSpacing: 1.6 }, c.band.right),
        ],
      ),
      // masthead
      div({ display: "flex", alignItems: "baseline", marginTop: 12 }, [
        span({ fontFamily: "Playfair Display", fontWeight: 900, fontSize: 52, lineHeight: 1, color: INK }, c.masthead.line1),
        span({ fontFamily: "Playfair Display", fontWeight: 900, fontSize: 52, lineHeight: 1, color: INK, marginLeft: 18 }, c.masthead.line2),
        span({ fontFamily: "Archivo", fontWeight: 700, fontSize: 12, letterSpacing: 2, color: FAINT, marginLeft: "auto" }, "ONE IMAGE · ONE DAY"),
      ]),
      span(
        { fontFamily: "Playfair Display", fontStyle: "italic", fontWeight: 800, fontSize: 19.5, color: RED, marginTop: 7 },
        c.masthead.subtitle,
      ),
      // region strip
      div(
        { display: "flex", borderTop: `1px solid ${HAIR}`, borderBottom: `1px solid ${HAIR}`, marginTop: 10, padding: "6px 0" },
        c.regions.map((r, i) =>
          div({ display: "flex", flexDirection: "column", flex: 1, marginRight: i < c.regions.length - 1 ? 10 : 0 }, [
            span({ fontFamily: "Archivo", fontWeight: 800, fontSize: 11, letterSpacing: 1.6, color: INK }, r.name),
            span({ fontFamily: "Inter", fontWeight: 400, fontSize: 10.5, color: FAINT, marginTop: 2 }, r.places),
          ]),
        ),
      ),
      // hero row
      div({ display: "flex", marginTop: 10, height: 232 }, [
        heroBlock(c.hero),
        div({ display: "flex", flexDirection: "column", flex: 1 }, c.panels.map((p, i) => sidePanel(p, i === c.panels.length - 1))),
      ]),
      // stat band (single line: numeral + label)
      div(
        { display: "flex", backgroundColor: INK, marginTop: 10, padding: "6px 16px", justifyContent: "space-between", alignItems: "center" },
        c.stats.map((st) =>
          div({ display: "flex", alignItems: "baseline" }, [
            span({ fontFamily: "Archivo", fontWeight: 900, fontSize: 20, color: PAPER, marginRight: 8 }, st.n),
            span({ fontFamily: "Inter", fontWeight: 500, fontSize: 9.5, letterSpacing: 1.1, color: "#b9b2a2" }, st.label.toUpperCase()),
          ]),
        ),
      ),
      // mini cards
      div({ display: "flex", marginTop: 7 }, c.cards.map((s, i) => miniCard(s, i === c.cards.length - 1))),
      // wide strip
      div(
        { display: "flex", alignItems: "center", border: `2px solid ${RULE}`, marginTop: 7, padding: "8px 16px" },
        [
          div({ display: "flex", flexDirection: "column", marginRight: 20, width: 128 }, [
            span({ fontFamily: "Archivo", fontWeight: 900, fontSize: 27, color: RED }, c.wide.stat),
            span({ fontFamily: "Inter", fontWeight: 500, fontSize: 10, color: FAINT, marginTop: 2 }, c.wide.statLabel.toUpperCase()),
          ]),
          div({ width: 1, alignSelf: "stretch", backgroundColor: HAIR, marginRight: 20 }),
          div({ display: "flex", flexDirection: "column", flex: 1 }, [
            head(c.wide, 11),
            span({ fontFamily: "Archivo", fontWeight: 800, fontSize: 18.5, lineHeight: 1.15, color: INK, marginTop: 5 }, c.wide.headline),
            span({ fontFamily: "Inter", fontWeight: 400, fontSize: 12.5, lineHeight: 1.34, color: SOFT, marginTop: 4 }, c.wide.summary),
          ]),
        ],
      ),
      // timeline
      div(
        { display: "flex", marginTop: 6, borderTop: `1px solid ${HAIR}`, paddingTop: 6 },
        [
          span({ fontFamily: "Archivo", fontWeight: 900, fontSize: 11.5, letterSpacing: 1.6, color: INK, marginRight: 14 }, "FRIDAY IN UTC"),
          ...c.timeline.map((t) =>
            div({ display: "flex", flexDirection: "column", flex: 1, marginRight: 10 }, [
              span({ fontFamily: "Archivo", fontWeight: 800, fontSize: 12, color: RED }, t.t),
              span({ fontFamily: "Inter", fontWeight: 400, fontSize: 10.5, lineHeight: 1.3, color: SOFT, marginTop: 2 }, t.what),
            ]),
          ),
        ],
      ),
      // bottom row: also on + date check
      div({ display: "flex", marginTop: 5 }, [
        div({ display: "flex", flexDirection: "column", flex: 1.35, marginRight: 14 }, [
          span({ fontFamily: "Archivo", fontWeight: 900, fontSize: 12, letterSpacing: 2, color: INK, borderBottom: `2px solid ${INK}`, paddingBottom: 4 }, "ALSO ON FRIDAY"),
          ...c.alsoOn.map((a) =>
            div({ display: "flex", marginTop: 4 }, [
              span({ fontFamily: "Archivo", fontWeight: 900, fontSize: 12, color: RED, marginRight: 7 }, a.num),
              span({ fontFamily: "Inter", fontWeight: 400, fontSize: 11, lineHeight: 1.3, color: SOFT, flex: 1 }, a.text),
            ]),
          ),
        ]),
        div(
          { display: "flex", flexDirection: "column", flex: 1, backgroundColor: "#efe7d3", border: `1px dashed ${FAINT}`, padding: "9px 13px" },
          [
            span({ fontFamily: "Archivo", fontWeight: 800, fontSize: 11.5, letterSpacing: 1.2, color: INK }, c.dateCheck.title),
            span({ fontFamily: "Inter", fontWeight: 400, fontSize: 11.5, lineHeight: 1.38, color: SOFT, marginTop: 5 }, c.dateCheck.items),
            span({ fontFamily: "Archivo", fontWeight: 700, fontSize: 11, color: RED, marginTop: 6 }, c.dateCheck.notYet),
            span({ fontFamily: "Inter", fontWeight: 400, fontSize: 10.5, lineHeight: 1.34, color: FAINT, marginTop: 6 }, c.key),
          ],
        ),
      ]),
      // footer
      div(
        { display: "flex", justifyContent: "space-between", marginTop: "auto", paddingTop: 5, borderTop: `1px solid ${HAIR}` },
        [
          span({ fontFamily: "Inter", fontWeight: 500, fontSize: 11, color: FAINT }, c.sources),
          span({ fontFamily: "Archivo", fontWeight: 700, fontSize: 11, letterSpacing: 2, color: FAINT }, "MADE FOR MAKE.FUN"),
        ],
      ),
    ],
  );
}

const content = JSON.parse(await readFile(join(here, "content.json"), "utf8"));
const outPath = process.argv[2] ?? join(here, "entry.png");
const svg = await satori(buildPoster(content), { width: 1024, height: 1024, fonts });
const png = new Resvg(svg, { fitTo: { mode: "width", value: 1024 } }).render().asPng();
if (png.length > 1024 * 1024) {
  throw new Error(`rendered poster is ${png.length} bytes; the gate allows at most 1 MiB`);
}
await writeFile(outPath, png);
console.log("wrote", outPath, png.length, "bytes");
