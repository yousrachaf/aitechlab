const requiredPublic = ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY"] as const;

function read(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing environment variable: ${key}`);
  }
  return value;
}

export function getPublicEnv() {
  for (const key of requiredPublic) read(key);

  return {
    supabaseUrl: read("NEXT_PUBLIC_SUPABASE_URL"),
    supabaseAnonKey: read("NEXT_PUBLIC_SUPABASE_ANON_KEY")
  };
}

export function getAdminSupabaseEnv() {
  return {
    supabaseUrl: read("NEXT_PUBLIC_SUPABASE_URL"),
    supabaseServiceRoleKey: read("SUPABASE_SERVICE_ROLE_KEY")
  };
}

export function getStripeSecretKey() {
  return read("STRIPE_SECRET_KEY");
}

export function getStripeWebhookSecret() {
  return read("STRIPE_WEBHOOK_SECRET");
}

export function getStripePriceId() {
  return read("STRIPE_PRICE_ID");
}

export function getSiteUrl() {
  return process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
}
