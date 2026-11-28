/** Mots-clés en mouvement (bandeau défilant). Respecte prefers-reduced-motion via le CSS .ticker. */
export default function Keywords({ words, className = "", tone = "ink" }: { words?: string[]; className?: string; tone?: "ink" | "ivory" }) {
  const list = (words ?? []).map((w) => w.trim()).filter(Boolean);
  if (!list.length) return null;
  // Répète la liste pour que le bandeau soit toujours plein, même avec 2 mots
  const filled = Array.from({ length: Math.max(2, Math.ceil(8 / list.length)) }, () => list).flat();
  return (
    <div className={`ticker ${className}`} aria-label={list.join(", ")}>
      <div className="ticker-track" style={{ animationDuration: `${Math.max(14, filled.length * 2.2)}s` }} aria-hidden>
        {[...filled, ...filled].map((w, i) => (
          <span key={i} className="inline-flex items-center gap-3">
            <span className={`serif text-2xl italic md:text-3xl ${tone === "ivory" ? "text-ivory" : "text-ink"}`}>{w}</span>
            <span className="text-brass">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
