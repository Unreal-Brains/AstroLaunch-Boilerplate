import type { APIRoute } from "astro";
import { validateEvent } from "@polar-sh/sdk/webhooks";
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

        const event = validateEvent(body, headers, webhookSecret);
        console.log("[Polar Webhook] event:", event.type);

        if (event.type.startsWith("subscription.")) {
            const sub = event.data as any;
            const userId = sub.metadata?.userId;

            if (!userId) {
                console.warn("[Polar Webhook] No userId in metadata, skipping DB write.");
                return new Response(JSON.stringify({ received: true, skipped: true }), { status: 200 });
            }

            const mappedStatus = mapStatus(sub.status, sub.cancelAtPeriodEnd ?? sub.cancel_at_period_end ?? false);
            const customerId = sub.customerId || sub.customer_id || null;
            const periodEnd = sub.currentPeriodEnd || sub.current_period_end;

            await db.insert(subscriptions).values({
                id: sub.id,
                userId: userId,
                customerId: customerId,
                status: mappedStatus,
                planId: sub.productId || sub.product_id,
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
        console.error("[Polar Webhook] Error:", error.message);
        return new Response(`Webhook Error: ${error.message}`, { status: 400 });
    }
};
