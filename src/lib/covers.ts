import type { createClient } from "@/lib/supabase/server";

type Client = Awaited<ReturnType<typeof createClient>>;

/** a cover is either a plain link or a file we hold in storage; storage paths come back signed */
export async function coverUrl(supabase: Client, stored: string | null | undefined): Promise<string | null> {
  if (!stored) return null;
  if (!stored.startsWith("proofs:")) return stored;
  const path = stored.slice("proofs:".length);
  const { data } = await supabase.storage.from("proofs").createSignedUrl(path, 60 * 60 * 24 * 7);
  return data?.signedUrl ?? null;
}
