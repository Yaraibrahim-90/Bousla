import { supabaseServer } from "./supabase/server";

export async function requireAdmin() {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return null;
  const { data } = await sb.rpc("is_admin");
  return data === true ? { sb, user } : null;
}
