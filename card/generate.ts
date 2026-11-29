import { readFile, writeFile } from "node:fs/promises";
import { Resvg } from "@resvg/resvg-js";
import sharp from "sharp";
import { config } from "./config.ts";

// `image`: paste a ready image as-is. `ascii`: convert a photo to ASCII characters.
type Art =
  | { kind: "image"; file: string }
  | {
      kind: "ascii";
      photo: string;
      cols: number;
      rows: number;
      fontSize: number;
      lineHeight: number;
      ramp: string;
      invert: boolean;
    };

export type Config = {
  title: string;
  sections: { title?: string; rows: [key: string, value: string][] }[];
  art: Art;
  // All values in px, except `cols` (characters per info row).
  layout: {
    width: number;
    height: number;
    titleX: number;
    headerX: number;
    rowX: number;
    cols: number;
    top: number;
    titleGap: number;
    sectionGap: number;
    fontSize: number;
    lineHeight: number;
    ruleGap: number;
    ruleWidth: number;
    scale: number;
  };
  colors: Record<"background" | "text" | "key" | "value" | "art", string>;
  font: string;
};

// Monospace advance width, as a fraction of font size (JetBrains Mono = 0.6).
const CHAR_WIDTH = 0.6;
// Moves a baseline so text is vertically centered on a given y.
const CENTER_SHIFT = 0.36;

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Converts the photo to ASCII lines, compensating for non-square character cells.
async function asciiLines({ photo, cols, rows, fontSize, lineHeight, ramp, invert }: Extract<Art, { kind: "ascii" }>) {
  const cropped = await sharp(photo)
    .resize(Math.round(cols * fontSize * CHAR_WIDTH), rows * lineHeight, { fit: "cover" })
    .toBuffer();
  const pixels = await sharp(cropped)
    .greyscale()
    .normalise()
    .resize(cols, rows, { fit: "fill" })
    .raw()
    .toBuffer();

  return Array.from({ length: rows }, (_, y) =>
    Array.from(pixels.subarray(y * cols, (y + 1) * cols), (v) => {
      const darkness = invert ? v / 255 : 1 - v / 255;
      return ramp[Math.min(ramp.length - 1, Math.floor(darkness * ramp.length))];
    }).join(""),
  );
}

async function artSvg({ art, layout, colors, font }: Config) {
  if (art.kind === "image") {
    const { width, height } = await sharp(art.file).metadata();
    const data = (await readFile(art.file)).toString("base64");
    return `<image width="${width}" height="${height}" href="data:image/png;base64,${data}"/>`;
  }
  const lines = await asciiLines(art);
  const top = (layout.height - art.rows * art.lineHeight) / 2;
  const texts = lines.map(
    (l, i) => `<text x="0" y="${top + (i + 0.5) * art.lineHeight + art.fontSize * CENTER_SHIFT}">${esc(l)}</text>`,
  );
  return `<g font-family="${font}" font-size="${art.fontSize}" fill="${colors.art}" xml:space="preserve">\n${texts.join("\n")}\n</g>`;
}

function infoSvg({ title, sections, layout, colors, font }: Config) {
  const { titleX, headerX, rowX, cols, fontSize, lineHeight, titleGap, sectionGap, ruleGap, ruleWidth } = layout;
  const cw = fontSize * CHAR_WIDTH;
  const right = rowX + cols * cw;
  const out: string[] = [];
  let y = layout.top;

  const text = (x: number, content: string) =>
    `<text x="${x}" y="${y + lineHeight / 2 + fontSize * CENTER_SHIFT}" fill="${colors.text}">${content}</text>`;

  // Header text followed by a horizontal rule to the right edge.
  const header = (label: string, x: number) => {
    const cy = y + lineHeight / 2;
    out.push(
      text(x, esc(label)),
      `<line x1="${Math.round(x + label.length * cw + ruleGap)}" x2="${right}" y1="${cy}" y2="${cy}" stroke="${colors.text}" stroke-width="${ruleWidth}"/>`,
    );
    y += lineHeight;
  };

  header(title, titleX);
  y += titleGap;
  sections.forEach((section, i) => {
    if (i > 0) y += sectionGap;
    if (section.title) header(section.title, headerX);
    for (const [key, value] of section.rows) {
      const dots = ".".repeat(Math.max(1, cols - key.length - value.length - 4));
      out.push(
        text(
          rowX,
          `. <tspan fill="${colors.key}">${esc(key)}</tspan>: ${dots}<tspan fill="${colors.value}">${esc(value)}</tspan>`,
        ),
      );
      y += lineHeight;
    }
  });
  return `<g font-family="${font}" font-size="${fontSize}" xml:space="preserve">\n${out.join("\n")}\n</g>`;
}

const { layout, colors, font } = config;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${layout.width}" height="${layout.height}">
<rect width="100%" height="100%" fill="${colors.background}"/>
${await artSvg(config)}
${infoSvg(config)}
</svg>`;

const png = new Resvg(svg, {
  fitTo: { mode: "zoom", value: layout.scale },
  font: { loadSystemFonts: true, defaultFontFamily: font },
})
  .render()
  .asPng();

await writeFile("profile.png", png);
console.log("Wrote profile.png");
