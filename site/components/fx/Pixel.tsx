/** Petits objets en pixel art (SVG net, couleur = currentColor). */
const SHAPES = {
  heart: [".XX.XX.", "XXXXXXX", "XXXXXXX", ".XXXXX.", "..XXX..", "...X..."],
  gem: [".XXXXX.", "XX.X.XX", "XXXXXXX", ".XXXXX.", "..XXX..", "...X..."],
  spark: ["..X..", "..X..", "XXXXX", "..X..", "..X.."],
} as const;

export type PixelShape = keyof typeof SHAPES;

export function Pixel({ shape, className = "" }: { shape: PixelShape; className?: string }) {
  const rows = SHAPES[shape];
  const w = rows[0].length;
  return (
    <svg viewBox={`0 0 ${w} ${rows.length}`} className={className} shapeRendering="crispEdges" fill="currentColor" aria-hidden>
      {rows.flatMap((r, y) => [...r].map((c, x) => (c === "X" ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" /> : null)))}
    </svg>
  );
}
