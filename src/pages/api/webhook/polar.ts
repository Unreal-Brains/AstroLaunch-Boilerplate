import type { APIRoute } from "astro";
import { webhooks, type models } from "@polar-sh/sdk/2026-10";

type Subscription = models.Subscription;
import { db } from "../../../lib/db";
import { subscriptions } from "../../../lib/db/schema";

export const prerender = false;

// Map Polar subscription statuses to our DB statuses
function mapStatus(polarStatus: string, cancelAtPeriodEnd: boolean): string {
    if (cancelAtPeriodEnd) return "cancel_at_period_end";
    return polarStatus; // 'active', 'canceled', 'incomplete', 'past_due', etc.
}

export const POST: APIRoute = async ({ request }) => {
    const body = await request.text();
    const webhookSecret = import.meta.env.POLAR_WEBHOOK_SECRET || process.env.POLAR_WEBHOOK_SECRET || "";

    try {
        const headers: Record<string, string> = {};
        request.headers.forEach((value, key) => { headers[key] = value; });

        const event = await webhooks.validateEvent(body, headers, webhookSecret);
        console.log("[Polar Webhook] event:", event.type);

        if (event.type.startsWith("subscription.")) {
            const sub = event.data as Subscription;
            const userId = sub.metadata?.userId as string | undefined;

            if (!userId) {
                console.warn("[Polar Webhook] No userId in metadata, skipping DB write.");
                return new Response(JSON.stringify({ received: true, skipped: true }), { status: 200 });
            }

            const mappedStatus = mapStatus(sub.status, sub.cancel_at_period_end);
            const customerId = sub.customer_id;
            const periodEnd = sub.current_period_end;

            await db.insert(subscriptions).values({
                id: sub.id,
                userId: userId,
                customerId: customerId,
                status: mappedStatus,
                planId: sub.product_id,
                currentPeriodEnd: periodEnd ? new Date(periodEnd) : null,
            }).onConflictDoUpdate({
                target: subscriptions.id,
                set: {
                    status: mappedStatus,
                    currentPeriodEnd: periodEnd ? new Date(periodEnd) : null,
                    customerId: customerId,
                    updatedAt: new Date(),
                },
            });

            console.log(`[Polar Webhook] Subscription ${sub.id} → ${mappedStatus}`);
        }

        return new Response(JSON.stringify({ received: true }), { status: 200 });
    } catch (error: any) {
        if (error instanceof webhooks.PolarWebhookVerificationError) {
            return new Response("Invalid webhook signature", { status: 403 });
        }
        console.error("[Polar Webhook] Error:", error.message);
        return new Response(`Webhook Error: ${error.message}`, { status: 400 });
    }
};
