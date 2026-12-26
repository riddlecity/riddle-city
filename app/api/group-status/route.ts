import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";

// Browsers can't read the tables directly, so live screens poll this instead.
export async function GET() {
  const cookieStore = await cookies();
  let groupId = cookieStore.get("group_id")?.value;
  let userId = cookieStore.get("user_id")?.value;

  const session = cookieStore.get("riddlecity-session")?.value;
  if (session) {
    try {
      const data = JSON.parse(Buffer.from(session, "base64").toString("utf8"));
      groupId = data.groupId || groupId;
      userId = data.userId || userId;
    } catch {
      // fall back to the individual cookies
    }
  }

  if (!groupId || !userId) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const supabase = await createClient();
  const { data: group, error } = await supabase
    .from("groups")
    .select("team_name, current_riddle_id, game_started, finished, active, paid, player_limit, group_members(user_id)")
    .eq("id", groupId)
    .single();

  const members: { user_id: string }[] = group?.group_members ?? [];
  if (error || !group || !members.some((m) => m.user_id === userId)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // Only a count: other players' IDs would let someone act as them
  const { group_members: _members, ...status } = group;
  return NextResponse.json({ ...status, groupId, member_count: members.length });
}
