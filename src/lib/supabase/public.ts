import { createClient } from "@supabase/supabase-js";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "./env";

/** Client anonyme sans cookies : lecture publique, compatible ISR/statique. RLS = contenu publié uniquement. */
export const publicClient = () =>
  createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: false } });
