import type { SupabaseClient } from "@supabase/supabase-js";

export type JobStatus = "queued" | "running" | "succeeded" | "failed";

export async function createJob(
  supabase: SupabaseClient,
  input: {
    userId: string;
    type: string;
    payload: Record<string, unknown>;
  }
) {
  const { data, error } = await supabase
    .from("jobs")
    .insert({
      user_id: input.userId,
      type: input.type,
      payload: input.payload,
      status: "queued"
    })
    .select("id,status,created_at")
    .single();

  if (error) throw error;
  return data;
}

export async function getJobById(supabase: SupabaseClient, userId: string, jobId: string) {
  const { data, error } = await supabase
    .from("jobs")
    .select("id,type,status,payload,result,error,created_at,updated_at")
    .eq("id", jobId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) throw error;
  return data;
}
