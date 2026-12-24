import { ImageResponse } from "next/og";
import { getPortfolioData } from "@/lib/getPortfolioData";

export const alt = "Name, role and a before and after comparison";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const HEAD = "#f1f5f9";
const MUTED = "#94a3b8";
/** Width of the full bar. */
const CHART_WIDTH = 922;

/** The site's typeface as a file, which is the only form image rendering accepts. */
async function loadArchivo(width: number, weight: 500 | 700) {
  const css = await fetch(
    `https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@${width},${weight}`,
    { cache: "force-cache" },
  ).then((response) => response.text());
  const address = css.match(/url\((.+?)\) format\('(?:truetype|opentype)'\)/)?.[1];
  if (!address) throw new Error("No usable font file");
  const file = await fetch(address, { cache: "force-cache" });
  if (!file.ok) throw new Error(`Font file answered ${file.status}`);
  return { name: "Archivo", data: await file.arrayBuffer(), weight };
}

/** `percent` of the full width, with a caption beside the bar, or under it when there is no room. */
function Bar({ label, color, percent, caption, bar }: {
  label: string;
  color: string;
  percent: number;
  caption?: string;
  bar: string;
}) {
  const width = (CHART_WIDTH * percent) / 100;
  const isBeside = !caption || width + 24 + caption.length * 15 <= CHART_WIDTH;

  return (
    <div style={{ display: "flex", gap: 24 }}>
      <span style={{ width: 110, lineHeight: "44px", color }}>{label}</span>
      <div
        style={{
          display: "flex",
          flexDirection: isBeside ? "row" : "column",
          alignItems: isBeside ? "center" : "flex-start",
          gap: isBeside ? 24 : 12,
          width: CHART_WIDTH,
        }}
      >
        <div style={{ width, height: 44, flexShrink: 0, borderRadius: 8, background: bar }} />
        {caption && <span>{caption}</span>}
      </div>
    </div>
  );
}

/** Link preview: the hero's opening lines and the first before/after comparison. */
export default async function Image() {
  const { personal, experience } = await getPortfolioData();
  const [comparison] = Object.values(experience).flatMap((job) => job.story.comparisons);
  // Without the typeface the image falls back to the renderer's own.
  const fonts = await Promise.all([loadArchivo(118, 700), loadArchivo(100, 500)]).catch(
    () => undefined,
  );

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          padding: 72,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0f1117",
          backgroundImage: "radial-gradient(circle at 85% 0%, #252a55 0%, #0f1117 60%)",
          color: HEAD,
          fontFamily: "Archivo",
          fontWeight: 500,
          fontSize: 28,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              gap: 28,
              // Long names shrink to stay on one line.
              fontSize: Math.min(114, 1690 / personal.name.length),
              fontWeight: 700,
              letterSpacing: "-0.045em",
              lineHeight: 1,
            }}
          >
            <span style={{ color: "#818cf8" }}>&gt;</span>
            <span>{personal.name}</span>
          </div>
          <div style={{ marginTop: 30, fontSize: 44, lineHeight: 1.25, letterSpacing: "-0.02em" }}>
            {[personal.alternateRoles[0], personal.tagline].filter(Boolean).join(". ")}
          </div>
        </div>
        {comparison && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <Bar label="Before" color={MUTED} percent={100} bar="#475569" />
            <Bar
              label="After"
              color={HEAD}
              percent={comparison.percent}
              bar="#4f46e5"
              caption={`${comparison.label}: ${100 - comparison.percent}% less time`}
            />
          </div>
        )}
      </div>
    ),
    { ...size, fonts },
  );
}
