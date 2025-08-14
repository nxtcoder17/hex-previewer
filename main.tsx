import { Hono } from "npm:hono";
import { blend, hslToHEX } from "./colors.ts";
import type { FC } from "hono/jsx";
const app = new Hono();

interface HexCodeProps {
  hex: string;
}

const HexCode: FC<HexCodeProps> = ({ hex }) => {
  return (
    <div
      style={{
        "background-color": hex,
        display: "inline-block",
        padding: "5px",
        "border-radius": "10%",
        "color": blend(hex),
      }}
    >
      {hex}
    </div>
  );
};

app.get("/hex/:hex_code", (c) => {
  const hexCode = `#${c.req.param("hex_code")}`;
  return c.html(<HexCode hex={hexCode} />);
});

app.get("/sink", (c) => {
  const generateVibrantColors = (count: number): string[] => {
    const colors = new Set<string>();
    const step = 360 / count; // evenly spaced hues

    for (let i = 0; i < count; i++) {
      const h = Math.floor((i * step) % 360);
      const s = Math.floor(70 + Math.random() * 30); // 70–100% saturation (vibrant)
      const l = Math.floor(35 + Math.random() * 40); // 35–75% lightness (variety of light/dark)

      const color = hslToHEX({
        h: h / 360, // normalize
        s: s / 100,
        l: l / 100,
      });
      colors.add(color);
    }

    return Array.from(colors);
  };

  const colors = generateVibrantColors(Number(c.req.query("count")) || 300);

  return c.html(
    <div
      style={{
        display: "flex",
        flexDirection: "row",
        flexWrap: "wrap",
        gap: "0.5rem",
      }}
    >
      {colors.map((item: string) => {
        return <HexCode key={item} hex={item} />;
      })}
    </div>,
  );
});

Deno.serve(app.fetch);
