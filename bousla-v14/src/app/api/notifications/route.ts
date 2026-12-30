import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getStudentNotifications } from "@/lib/notifications";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ times: [] });
  const rows = await getStudentNotifications(supabase, user.id);
  return NextResponse.json({ times: rows.map((row) => row.sent_at ?? "") });
}
