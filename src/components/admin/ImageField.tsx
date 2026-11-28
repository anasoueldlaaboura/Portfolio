"use client";
import imageCompression from "browser-image-compression";
import { useState } from "react";
import { browserClient } from "@/lib/supabase/browser";

const ACCEPT = ["image/jpeg", "image/png", "image/webp", "image/avif"];

/** Compresse côté navigateur (WebP, 2400 px max) puis envoie dans le bucket Supabase "media". */
export async function uploadImage(file: File, folder: string): Promise<string> {
  if (!ACCEPT.includes(file.type)) throw new Error("Format non supporté (JPG, PNG, WebP, AVIF).");
  if (file.size > 25 * 1024 * 1024) throw new Error("Fichier trop lourd (25 Mo max avant compression).");
  const compressed = await imageCompression(file, { maxWidthOrHeight: 2400, maxSizeMB: 1.2, fileType: "image/webp", initialQuality: 0.82, useWebWorker: true });
  const path = `${folder}/${crypto.randomUUID()}.webp`;
  const db = browserClient();
  const { error } = await db.storage.from("media").upload(path, compressed, { contentType: "image/webp", cacheControl: "31536000", upsert: false });
  if (error) throw new Error(error.message);
  return db.storage.from("media").getPublicUrl(path).data.publicUrl;
}

const VIDEO = ["video/mp4", "video/webm", "video/quicktime"];

/** Photo (compressée) ou vidéo (envoyée telle quelle, 50 Mo max). */
export async function uploadMedia(file: File, folder: string): Promise<{ url: string; type: "image" | "video" }> {
  if (!VIDEO.includes(file.type)) return { url: await uploadImage(file, folder), type: "image" };
  if (file.size > 50 * 1024 * 1024) throw new Error(`${file.name} : vidéo trop lourde (50 Mo max).`);
  const ext = file.type === "video/webm" ? "webm" : file.type === "video/quicktime" ? "mov" : "mp4";
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;
  const db = browserClient();
  const { error } = await db.storage.from("media").upload(path, file, { contentType: file.type, cacheControl: "31536000", upsert: false });
  if (error) throw new Error(error.message);
  return { url: db.storage.from("media").getPublicUrl(path).data.publicUrl, type: "video" };
}

export default function ImageField({ value, onChange, folder, id }: { value: string | null; onChange: (v: string | null) => void; folder: string; id: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <div className="flex items-start gap-4">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {value ? <img src={value} alt="" className="h-28 w-28 rounded-md border border-[#e3ddd3] object-cover" /> : <div className="grid h-28 w-28 place-items-center rounded-md border border-dashed border-[#d8d2c8] text-xs text-muted">Aucune image</div>}
      <div className="space-y-2">
        <input id={id} type="file" accept={ACCEPT.join(",")} disabled={busy} className="block text-sm"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            setBusy(true); setError("");
            try { onChange(await uploadImage(f, folder)); } catch (err) { setError((err as Error).message); }
            setBusy(false);
            e.target.value = "";
          }} />
        {busy && <p className="text-sm text-muted">Compression et envoi…</p>}
        {error && <p role="alert" className="text-sm text-[#a3241f]">{error}</p>}
        {value && <button type="button" className="text-sm text-[#a3241f] hover:underline" onClick={() => onChange(null)}>Retirer l&apos;image</button>}
      </div>
    </div>
  );
}
