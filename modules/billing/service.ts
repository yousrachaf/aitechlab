import Stripe from "stripe";
import { getStripeClient } from "@/lib/stripe/client";
import { getSiteUrl, getStripePriceId } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

async function getOrCreateStripeCustomer(userId: string, email: string) {
  const supabase = createSupabaseAdminClient();

  const { data: existing, error: fetchError } = await supabase
    .from("billing_customers")
    .select("stripe_customer_id")
    .eq("user_id", userId)
    .maybeSingle();

  if (fetchError) throw fetchError;
  if (existing?.stripe_customer_id) return existing.stripe_customer_id as string;

  const stripe = getStripeClient();
  const customer = await stripe.customers.create({
    email,
    metadata: { user_id: userId }
  });

  const { error: upsertError } = await supabase.from("billing_customers").upsert(
    {
      user_id: userId,
      stripe_customer_id: customer.id
    },
    { onConflict: "user_id" }
  );

  if (upsertError) throw upsertError;

  return customer.id;
}

export async function createCheckoutSession(input: { userId: string; email: string }) {
  const stripe = getStripeClient();
  const customerId = await getOrCreateStripeCustomer(input.userId, input.email);
  const siteUrl = getSiteUrl();
  const stripePriceId = getStripePriceId();

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    line_items: [{ price: stripePriceId, quantity: 1 }],
    success_url: `${siteUrl}/dashboard?checkout=success`,
    cancel_url: `${siteUrl}/dashboard?checkout=cancelled`,
    client_reference_id: input.userId,
    allow_promotion_codes: true
  });

  if (!session.url) {
    throw new Error("Stripe did not return a checkout URL");
  }

  return { url: session.url };
}

function mapPlanFromStripeStatus(status: string) {
  if (["active", "trialing", "past_due"].includes(status)) {
    return "pro";
  }

  return "free";
}

export async function handleStripeEvent(event: Stripe.Event) {
  const supabase = createSupabaseAdminClient();

  const { error: eventInsertError } = await supabase.from("stripe_events").insert({
    id: event.id,
    type: event.type,
    payload: event as unknown as Record<string, unknown>
  });

  if (eventInsertError) {
    const isDuplicate = String(eventInsertError.message).toLowerCase().includes("duplicate");
    if (isDuplicate) {
      return { handled: true, duplicate: true };
    }
    throw eventInsertError;
  }

  const updateFromSubscription = async (subscription: Stripe.Subscription) => {
    const customerId = subscription.customer as string;

    const { data: customerRow, error: customerError } = await supabase
      .from("billing_customers")
      .select("user_id")
      .eq("stripe_customer_id", customerId)
      .maybeSingle();

    if (customerError) throw customerError;
    if (!customerRow?.user_id) return;

    const userId = customerRow.user_id as string;
    const firstItem = subscription.items.data[0];

    const { error: subscriptionError } = await supabase.from("subscriptions").upsert(
      {
        user_id: userId,
        stripe_customer_id: customerId,
        stripe_subscription_id: subscription.id,
        status: subscription.status,
        price_id: firstItem?.price.id ?? null,
        current_period_start: firstItem
          ? new Date(firstItem.current_period_start * 1000).toISOString()
          : null,
        current_period_end: firstItem
          ? new Date(firstItem.current_period_end * 1000).toISOString()
          : null,
        cancel_at_period_end: subscription.cancel_at_period_end
      },
      { onConflict: "stripe_subscription_id" }
    );

    if (subscriptionError) throw subscriptionError;

    const { error: profileError } = await supabase
      .from("profiles")
      .update({ plan: mapPlanFromStripeStatus(subscription.status), updated_at: new Date().toISOString() })
      .eq("id", userId);

    if (profileError) throw profileError;
  };

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;

      if (session.mode !== "subscription" || !session.subscription) {
        break;
      }

      const stripe = getStripeClient();
      const subscription = await stripe.subscriptions.retrieve(session.subscription as string);
      await updateFromSubscription(subscription);
      break;
    }
    case "customer.subscription.created":
    case "customer.subscription.updated":
    case "customer.subscription.deleted": {
      const subscription = event.data.object as Stripe.Subscription;
      await updateFromSubscription(subscription);
      break;
    }
    default:
      break;
  }

  return { handled: true, duplicate: false };
}
