import type { Config } from "./generate.ts";

// Edit this file, then run `npm run build` to regenerate profile.png.
export const config: Config = {
  title: "maciej@zygmunt",
  sections: [
    {
      rows: [
        ["OS", "macOS, Android"],
        ["Uptime", "25 years"],
        ["Host", "Token Terminal_"],
        ["Agent UI", "T3 Code"],
      ],
    },
    {
      title: "Skills",
      rows: [
        ["Langs.Code", "TypeScript"],
        ["Stack", "React, Node, PostgreSQL"],
        ["AI", "MCP, Skills, Multi-agent"],
        ["Langs.Human", "Polish, English, Spanish"],
      ],
    },
    {
      title: "Interests",
      rows: [
        ["Crypto", "Onchain data, Ethereum, L2s"],
        ["Tech", "AI, OSS, Self hosting, Privacy"],
        ["Other", "Traveling, Football"],
      ],
    },
    {
      title: "Contact",
      rows: [
        ["X/Twitter", "0xZygmunt"],
        ["Email", "maciej.zygmunt@proton.me"],
        ["LinkedIn", "maciej-zygmunt"],
        ["Github", "maciekzygmunt"],
      ],
    },
  ],

  // Portrait. "image" pastes a ready image (here: the exact art from the old card).
  // To make new ASCII art from a photo, use:
  // { kind: "ascii", photo: "me.jpg", cols: 64, rows: 48, fontSize: 17, lineHeight: 18,
  //   ramp: " .`',:;!il|1I7tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$", invert: false }
  art: { kind: "image", file: "portrait-art.png" },

  // Pixel values match the old Figma export.
  layout: {
    width: 1652,
    height: 866,
    titleX: 662,
    headerX: 691,
    rowX: 658,
    cols: 57,
    top: 20,
    titleGap: 6,
    sectionGap: 46,
    fontSize: 28,
    lineHeight: 36,
    ruleGap: 17,
    ruleWidth: 2,
    // 1 = same size as the old card. 2 doubles it (the portrait stays pixelated).
    scale: 1,
  },

  colors: {
    background: "#171c22",
    text: "#ffffff",
    key: "#ffa657",
    value: "#a3d4fc",
    art: "#ffffff",
  },
  font: "JetBrains Mono",
};
