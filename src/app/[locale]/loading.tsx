export default function Loading() {
  return (
    <div className="grid min-h-[100svh] place-items-center" role="status" aria-live="polite">
      <span className="display display-l animate-pulse">A<span className="text-bordeaux">.</span></span>
      <span className="sr-only">Loading…</span>
    </div>
  );
}
