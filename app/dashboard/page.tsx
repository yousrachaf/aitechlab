import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { listPacks } from "@/modules/packs/service";
import { CheckoutButton } from "@/components/CheckoutButton";

async function logout() {
  "use server";
  const { supabase } = await requireUser();
  await supabase.auth.signOut();
  redirect("/login");
}

export default async function DashboardPage() {
  const { supabase, user } = await requireUser();

  const [{ data: profile, error: profileError }, packs] = await Promise.all([
    supabase.from("profiles").select("plan").eq("id", user.id).maybeSingle(),
    listPacks(supabase)
  ]);

  if (profileError) throw profileError;

  return (
    <main className="container stack">
      <header className="nav">
        <div>
          <h1>Dashboard</h1>
          <small>{user.email}</small>
        </div>
        <form action={logout}>
          <button type="submit" className="secondary">
            Logout
          </button>
        </form>
      </header>

      <section className="card stack">
        <h2>Plan</h2>
        <p>Current plan: {(profile?.plan as string | undefined) ?? "free"}</p>
        <CheckoutButton />
      </section>

      <section className="stack">
        <h2>Packs</h2>
        {packs.length === 0 ? <small>No packs published yet.</small> : null}

        {packs.map((pack) => (
          <article key={pack.id} className="card stack">
            <h3>{pack.title}</h3>
            <small>{pack.description}</small>
            <div>
              <Link href={`/dashboard/packs/${pack.slug}`}>
                <button>Open Pack</button>
              </Link>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
