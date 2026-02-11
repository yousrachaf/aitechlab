import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createAiGenerationJob } from "@/modules/ai/service";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json().catch(() => ({}))) as { prompt?: string; mission_id?: string };
  const prompt = body.prompt?.trim();

  if (!prompt) {
    return NextResponse.json({ error: "prompt is required" }, { status: 400 });
  }

  try {
    const job = await createAiGenerationJob(supabase, {
      userId: user.id,
      prompt,
      missionId: body.mission_id
    });

    return NextResponse.json(
      {
        job_id: job.id,
        status: job.status
      },
      { status: 201 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to create job";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
