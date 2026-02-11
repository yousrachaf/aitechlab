import { revalidatePath } from "next/cache";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import {
  completeMission,
  getPackBySlug,
  listCompletedMissionIds,
  listMissionsForPack
} from "@/modules/packs/service";

export default async function PackDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { supabase, user } = await requireUser();

  const pack = await getPackBySlug(supabase, slug);
  if (!pack) notFound();
  const packId = pack.id;

  async function markDone(formData: FormData) {
    "use server";

    const { supabase: actionSupabase, user: actionUser } = await requireUser();
    const missionId = String(formData.get("mission_id") ?? "");

    if (!missionId) return;

    await completeMission(actionSupabase, {
      userId: actionUser.id,
      packId,
      missionId
    });

    revalidatePath(`/dashboard/packs/${slug}`);
  }

  const [missions, completedSet] = await Promise.all([
    listMissionsForPack(supabase, packId),
    listCompletedMissionIds(supabase, user.id, packId)
  ]);

  return (
    <main className="container stack">
      <h1>{pack.title}</h1>
      <p>{pack.description}</p>

      <section className="stack">
        {missions.map((mission) => {
          const isDone = completedSet.has(mission.id);

          return (
            <article key={mission.id} className="card stack">
              <h2>
                {mission.order_index}. {mission.title}
              </h2>
              <small>{mission.description}</small>
              <form action={markDone}>
                <input type="hidden" name="mission_id" value={mission.id} />
                <button type="submit" disabled={isDone}>
                  {isDone ? "Completed" : "Mark Complete"}
                </button>
              </form>
            </article>
          );
        })}
      </section>
    </main>
  );
}
