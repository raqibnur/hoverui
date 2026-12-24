import { ImageResponse } from "next/og";

import { effects, getEffect, groups } from "@/lib/registry";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "A HoverUI hover effect for React and Tailwind";
export const generateStaticParams = () => effects.map(({ slug }) => ({ slug }));

/** The card a shared link shows. Dark in either theme, like the site's own share image. */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const effect = getEffect((await params).slug);
  if (!effect) return new Response("Not found", { status: 404 });
  const group = groups.find(({ id }) => id === effect.group);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          color: "#ecede8",
          backgroundColor: "#0e0f0c",
          backgroundImage:
            "radial-gradient(circle at 100% 100%, #ff5400 0%, rgba(255,84,0,0.45) 22%, rgba(255,84,0,0) 58%)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 38 }}>
          <div style={{ display: "flex", alignItems: "center", letterSpacing: "-0.03em" }}>
            Hover
            <div
              style={{
                display: "flex",
                marginLeft: 10,
                padding: "4px 12px 6px",
                borderRadius: 10,
                backgroundColor: "#ff5400",
                color: "#ffffff",
              }}
            >
              UI
            </div>
          </div>
          <div style={{ display: "flex", color: "#a3a79d", fontSize: 30 }}>{group?.label}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 112, lineHeight: 1, letterSpacing: "-0.055em" }}>
            {effect.title}
          </div>
          <div style={{ display: "flex", marginTop: 32, maxWidth: 860, fontSize: 34, lineHeight: 1.35, color: "#c9ccc3" }}>
            {effect.description}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
