import Keywords from "@/components/life/Keywords";
import Media from "@/components/site/Media";
import { Reveal, RevealWords } from "@/components/motion/Reveal";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Track } from "@/lib/types";

export default function Music({ tracks, dict }: { tracks: Track[]; dict: Dictionary }) {
  if (!tracks.length) return null;
  const current = tracks.find((t) => t.is_current) ?? tracks[0];
  const rotation = tracks.filter((t) => t !== current);
  return (
    <section id="music" className="section bg-chocolate text-ivory" aria-labelledby="music-title">
      <div className="container-x grid items-center gap-14 md:grid-cols-12">
        <div className="relative mx-auto aspect-square w-full max-w-md md:col-span-6">
          {/* Pochette + vinyle qui sort */}
          <div className="vinyl spin absolute inset-[6%] translate-x-[22%]" aria-hidden />
          <div className="relative aspect-square w-[88%] shadow-2xl">
            <Media src={current?.cover_url} alt={current ? `${current.track} — ${current.artist}` : ""} sizes="400px" className="h-full w-full" placeholder={dict.music.empty} />
          </div>
        </div>

        <div className="md:col-span-6">
          <Reveal className="kicker flex items-center gap-3 text-brass">
            <span className="relative flex h-2 w-2"><span className="absolute h-full w-full animate-ping rounded-full bg-brass opacity-60" /><span className="h-2 w-2 rounded-full bg-brass" /></span>
            {dict.music.title}
          </Reveal>
          {current ? (
            <>
              <RevealWords id="music-title" as="h2" text={current.track} className="display display-l mt-4" />
              <p className="serif mt-3 text-2xl italic">{current.artist}{current.genre && <span className="kicker ml-4 not-italic text-brass">{current.genre}</span>}</p>
              <Keywords words={current.keywords} tone="ivory" className="mt-6" />
              {/* Barre de lecture décorative */}
              <div className="mt-8 h-px w-full bg-ivory/20"><div className="h-px w-1/3 bg-brass" /></div>
              {current.link && <a href={current.link} target="_blank" rel="noopener noreferrer" className="kicker ulink mt-6 inline-block">{dict.music.listen} ↗</a>}
            </>
          ) : (
            <h2 id="music-title" className="display display-l mt-4">{dict.music.empty}</h2>
          )}

          {rotation.length > 0 && (
            <div className="mt-12">
              <p className="kicker text-ivory/60">{dict.music.onRotation}</p>
              <ol className="mt-3">
                {rotation.map((t, i) => (
                  <li key={t.id} className="flex items-baseline justify-between gap-4 border-t border-ivory/15 py-3">
                    <span><span className="kicker mr-4 text-brass">{String(i + 2).padStart(2, "0")}</span><span className="serif text-xl">{t.track}</span> <span className="text-ivory/60">— {t.artist}</span></span>
                    {t.link && <a href={t.link} target="_blank" rel="noopener noreferrer" className="kicker ulink shrink-0" aria-label={`${dict.music.listen}: ${t.track}`}>↗</a>}
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
