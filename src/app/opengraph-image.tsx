import { ImageResponse } from "next/og";
import { site } from "@/content";

// The card shown when your link is shared on LinkedIn, Slack, X, etc.
export const alt = `${site.name} — ${site.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          padding: 80,
          background: "#0e0e0c",
          color: "#ece8df",
        }}
      >
        <div style={{ fontSize: 28, letterSpacing: 6, color: "#9a968c", textTransform: "uppercase" }}>
          {site.role}
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 128, fontWeight: 700, letterSpacing: -5, lineHeight: 1, marginTop: 24 }}>
          {site.nameLines.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </div>
        <div style={{ width: 160, height: 10, background: "#ff5b1f", marginTop: 48 }} />
      </div>
    ),
    size
  );
}
