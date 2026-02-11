import Link from "next/link";
import { redirect } from "next/navigation";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function VerifyPage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;

  const tokenHash = typeof params.token_hash === "string" ? params.token_hash : null;
  const type = typeof params.type === "string" ? (params.type as EmailOtpType) : null;

  if (tokenHash && type) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });

    if (!error) {
      redirect("/dashboard");
    }

    return (
      <main className="container stack">
        <h1>Verification failed</h1>
        <small>{error.message}</small>
        <Link href="/login">Back to login</Link>
      </main>
    );
  }

  return (
    <main className="container stack">
      <h1>Verify your login</h1>
      <p>Open the sign-in email and follow the secure link to complete login.</p>
      <Link href="/login">Back to login</Link>
    </main>
  );
}
