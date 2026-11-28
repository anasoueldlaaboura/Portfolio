import Media from "@/components/site/Media";
import type { MediaItem } from "@/lib/types";

/** Photos et vidéos d'un élément LIFE. La première est mise en avant. */
export default function MediaGrid({ items, alt, sizes = "(min-width:768px) 40vw, 100vw" }: { items?: MediaItem[]; alt: string; sizes?: string }) {
  const list = items ?? [];
  if (!list.length) return null;
  return (
    <div className="grid grid-cols-2 gap-2">
      {list.map((m, i) => {
        const cls = i === 0 ? "col-span-2 aspect-[16/10]" : "aspect-square";
        return m.type === "video" ? (
          <video key={m.url} src={m.url} className={`${cls} w-full bg-paper object-cover`} muted loop playsInline autoPlay preload="metadata" controls aria-label={alt} />
        ) : (
          <Media key={m.url} src={m.url} alt={alt} sizes={sizes} className={cls} />
        );
      })}
    </div>
  );
}
