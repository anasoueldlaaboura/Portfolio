import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="container-x grid min-h-[80svh] place-content-center text-center">
      <p className="display display-xxl text-bordeaux">404</p>
      <p className="serif text-3xl italic">This page took a different road.</p>
      <Link href="/" className="kicker ulink mt-8 inline-block">← Home</Link>
    </main>
  );
}
