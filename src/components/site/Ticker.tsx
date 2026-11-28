export default function Ticker({ items, className = "" }: { items: { label: string; value: string }[]; className?: string }) {
  if (!items.length) return null;
  const row = (hidden: boolean) => (
    <div className="ticker-track" aria-hidden={hidden || undefined}>
      {[...items, ...items].map((it, i) => (
        <span key={i} className="inline-flex items-baseline gap-3">
          <span className="kicker text-bordeaux">{it.label}</span>
          <span className="serif text-2xl italic md:text-3xl">{it.value}</span>
          <span className="text-brass" aria-hidden>✦</span>
        </span>
      ))}
    </div>
  );
  return (
    <div className={`ticker ${className}`} role="marquee" aria-label={items.map((i) => `${i.label}: ${i.value}`).join(" · ")}>
      {row(true)}
    </div>
  );
}
