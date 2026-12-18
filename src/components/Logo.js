const uri = (svg) => `data:image/svg+xml,${encodeURIComponent(svg)}`;

// Neutral stand-in mark (two crossing strokes), not the original logo.
const logoSrc = uri(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none'><path d='M3 3l7 8-7 10h4l5-7 5 7h4l-7-10 7-8h-4l-5 6-5-6z' fill='#e8f4ff'/><path d='M9 21l3-4 3 4z' fill='#38bdf8'/></svg>`
);

export default function Logo({ className = "size-6" }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={logoSrc} alt="" width={24} height={24} className={className} />;
}

// Placeholder picture: a gradient drawn as an inline SVG image (stands in for the original photos).
export function Pic({ className = "", from = "#27272a", to = "#0a0a0a", stops, rounded = "", alt = "", style }) {
  const cols = stops || [from, to];
  const s = cols
    .map((c, i) => `<stop offset='${cols.length === 1 ? 0 : i / (cols.length - 1)}' stop-color='${c}'/>`)
    .join("");
  const src = uri(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>${s}</linearGradient></defs><rect width='100' height='100' fill='url(#g)'/></svg>`
  );
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} draggable={false} className={`object-cover ${rounded} ${className}`} style={style} />;
}
