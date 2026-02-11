import type { SupabaseClient } from "@supabase/supabase-js";
import { createJob } from "@/modules/jobs/service";

export async function createAiGenerationJob(
  supabase: SupabaseClient,
  input: {
    userId: string;
    prompt: string;
    missionId?: string;
  }
) {
  const job = await createJob(supabase, {
    userId: input.userId,
    type: "ai.generate",
    payload: {
      prompt: input.prompt,
      mission_id: input.missionId ?? null
    }
  });

  const { error } = await supabase.from("ai_usage").insert({
    user_id: input.userId,
    mission_id: input.missionId ?? null,
    provider: "pending",
    model: "pending",
    tokens_input: 0,
    tokens_output: 0
  });

  if (error) throw error;

  return job;
}
