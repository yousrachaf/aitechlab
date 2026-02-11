"use client";

import { useState } from "react";

export function CheckoutButton() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onClick() {
    try {
      setLoading(true);
      setError(null);

      const res = await fetch("/api/billing/checkout", {
        method: "POST"
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? "Unable to create checkout session");
      }

      const data = (await res.json()) as { url: string };
      window.location.href = data.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected error");
      setLoading(false);
    }
  }

  return (
    <div className="stack">
      <button onClick={onClick} disabled={loading}>
        {loading ? "Redirecting..." : "Upgrade to Pro"}
      </button>
      {error ? <small>{error}</small> : null}
    </div>
  );
}
