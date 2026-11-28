"use client";
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main id="main" className="container-x grid min-h-[80svh] place-content-center text-center">
      <p className="display display-l">Something went off-script.</p>
      <button type="button" onClick={reset} className="kicker ulink mt-8">Try again</button>
    </main>
  );
}
