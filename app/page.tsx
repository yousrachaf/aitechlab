import Link from "next/link";

export default function HomePage() {
  return (
    <main className="container stack">
      <h1>AI Tech Lab</h1>
      <p>Learn and ship faster with AI-driven mission packs.</p>
      <div>
        <Link href="/login">
          <button>Login with OTP</button>
        </Link>
      </div>
    </main>
  );
}
