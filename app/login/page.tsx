import { redirect } from "next/navigation";
import { getSiteUrl } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

async function requestOtp(formData: FormData) {
  "use server";

  const email = String(formData.get("email") ?? "").trim();

  if (!email) {
    redirect("/login?error=missing_email");
  }

  const supabase = await createSupabaseServerClient();
  const siteUrl = getSiteUrl();

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${siteUrl}/verify`
    }
  });

  if (error) {
    redirect(`/login?error=${encodeURIComponent(error.message)}`);
  }

  redirect(`/login?sent=1&email=${encodeURIComponent(email)}`);
}

export default async function LoginPage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const sent = params.sent === "1";
  const error = typeof params.error === "string" ? params.error : null;
  const email = typeof params.email === "string" ? params.email : "";

  return (
    <main className="container stack">
      <h1>Sign in to AI Tech Lab</h1>
      <p>Enter your email and we will send you a one-time sign-in link.</p>

      <form className="card stack" action={requestOtp}>
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" required defaultValue={email} />
        <button type="submit">Send OTP Link</button>
      </form>

      {sent ? <small>OTP sent to {email}. Open the email and continue from the secure link.</small> : null}
      {error ? <small>{error}</small> : null}
    </main>
  );
}
