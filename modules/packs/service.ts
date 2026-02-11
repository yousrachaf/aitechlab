import type { SupabaseClient } from "@supabase/supabase-js";

export type PackSummary = {
  id: string;
  slug: string;
  title: string;
  description: string;
};

export type MissionItem = {
  id: string;
  title: string;
  description: string;
  order_index: number;
};

export async function listPacks(supabase: SupabaseClient): Promise<PackSummary[]> {
  const { data, error } = await supabase
    .from("packs")
    .select("id,slug,title,description")
    .eq("is_public", true)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function getPackBySlug(supabase: SupabaseClient, slug: string) {
  const { data, error } = await supabase
    .from("packs")
    .select("id,slug,title,description")
    .eq("slug", slug)
    .eq("is_public", true)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function listMissionsForPack(supabase: SupabaseClient, packId: string): Promise<MissionItem[]> {
  const { data, error } = await supabase
    .from("missions")
    .select("id,title,description,order_index")
    .eq("pack_id", packId)
    .order("order_index", { ascending: true });

  if (error) throw error;
  return data ?? [];
}

export async function listCompletedMissionIds(
  supabase: SupabaseClient,
  userId: string,
  packId: string
): Promise<Set<string>> {
  const { data, error } = await supabase
    .from("user_pack_progress")
    .select("mission_id")
    .eq("user_id", userId)
    .eq("pack_id", packId);

  if (error) throw error;
  return new Set((data ?? []).map((row) => row.mission_id as string));
}

export async function completeMission(
  supabase: SupabaseClient,
  input: { userId: string; packId: string; missionId: string }
) {
  const { error } = await supabase.from("user_pack_progress").upsert(
    {
      user_id: input.userId,
      pack_id: input.packId,
      mission_id: input.missionId,
      completed_at: new Date().toISOString()
    },
    { onConflict: "user_id,mission_id" }
  );

  if (error) throw error;
}
