import Image from "next/image";

/** Image optimisée (next/image : responsive, lazy, AVIF/WebP) ou cadre placeholder si absente. */
export default function Media({ src, alt, sizes = "100vw", className = "", priority, placeholder, fill = true, width, height }:
  { src?: string | null; alt: string; sizes?: string; className?: string; priority?: boolean; placeholder?: string; fill?: boolean; width?: number; height?: number }) {
  if (!src) {
    return (
      <div className={`placeholder-frame ${className}`} role="img" aria-label={alt}>
        <span className="kicker px-4">{placeholder ?? "[IMAGE]"}</span>
      </div>
    );
  }
  return fill ? (
    <div className={`frame ${className}`}>
      <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
    </div>
  ) : (
    <Image src={src} alt={alt} width={width ?? 800} height={height ?? 1000} sizes={sizes} priority={priority} className={className} />
  );
}
