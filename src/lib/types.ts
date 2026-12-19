export type L10n = { fr?: string; en?: string };
export type Img = { url: string; alt?: L10n };
/** Photo ou vidéo (section LIFE). */
export type MediaItem = { url: string; type: "image" | "video" };
type LifeFields = { keywords?: string[]; media?: MediaItem[] };

export type Profile = {
  name: string; full_name?: string | null; tagline: L10n; headline: L10n; quote_author?: L10n; intro: L10n; about: L10n;
  looking_for: L10n; location?: string | null; email?: string | null; phone?: string | null; facts?: L10n; domain: L10n; portrait_url?: string | null; portrait_alt: L10n;
  languages: { name: L10n; level: string; hello?: string }[];
};
export type Settings = {
  linkedin_url?: string | null; default_locale: "fr" | "en"; seo_title: L10n; seo_description: L10n;
  og_image_url?: string | null; footer_note: L10n; quote: L10n;
  sections?: Partial<Record<string, boolean>> | null;
  key_figures?: { value: string; label: L10n }[];
};
type Base = { id: string; sort: number; published?: boolean };
export type TimelineItem = Base & { kind: "work" | "education" | "side"; highlight?: boolean; badge?: L10n; logo_url?: string | null; title: L10n; organization: string; team: L10n; period?: string | null; description: L10n; skills: string[]; is_current?: boolean };
export type Expertise = Base & { title: L10n; description: L10n; skills: string[] };
export type Project = Base & {
  slug: string; title: L10n; category: L10n; summary: L10n; context: L10n; problem: L10n; approach: L10n; data: L10n;
  solution: L10n; insight: L10n; impact: L10n; technologies: string[]; skills: string[]; cover_url?: string | null;
  images: Img[]; links: { label: string; url: string }[]; project_date?: string | null; is_current?: boolean;
};
export type Book = Base & LifeFields & { title: string; author: string; category: L10n; cover_url?: string | null; rating?: number | null; status: "reading" | "read" | "to_read"; note: L10n; comment: L10n; read_date?: string | null; is_current?: boolean };
export type Travel = Base & LifeFields & { kind?: "visited" | "lived"; city?: string | null; year?: string | null; place?: string | null; country?: string | null; country_code?: string | null; is_current?: boolean; lat?: number | null; lng?: number | null; visited?: string | null; description: L10n; anecdote: L10n; cover_url?: string | null; photos: Img[] };
export type Tool = Base & { name: string; is_current?: boolean; category?: string | null; level?: number | null; years?: number | null; usage: L10n; context: L10n };
export type GalleryItem = Base & { image_url: string; alt: L10n; caption: L10n; format: "portrait" | "landscape" | "wide" | "square" };
export type Track = Base & LifeFields & { artist: string; track: string; genre?: string | null; cover_url?: string | null; link?: string | null; is_current: boolean };
export type NowItem = Base & { label: L10n; value: L10n; in_ticker: boolean };
export type Interest = Base & LifeFields & { keywords_en?: string[]; is_current?: boolean; title: L10n; description: L10n; image_url?: string | null };

export type SiteData = {
  profile: Profile; settings: Settings; timeline: TimelineItem[]; expertise: Expertise[]; projects: Project[];
  books: Book[]; travels: Travel[]; tools: Tool[]; gallery: GalleryItem[]; music: Track[]; now_items: NowItem[]; interests: Interest[];
};
