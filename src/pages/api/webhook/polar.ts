import type { APIRoute } from "astro";
import { validateEvent } from "@polar-sh/sdk/webhooks";
import { db } from "../../../lib/db";
import { subscriptions } from "../../../lib/db/schema";
import { eq } from "drizzle-orm";

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
    const body = await request.text();
    const webhookSecret = import.meta.env.POLAR_WEBHOOK_SECRET || process.env.POLAR_WEBHOOK_SECRET || "";

    try {
        const headers: Record<string, string> = {};
        request.headers.forEach((value, key) => {
            headers[key] = value;
        });

        const event = validateEvent(body, headers, webhookSecret);
        console.log("EVENT_TYPE:", event.type);

        if (event.type.startsWith("subscription.")) {
            const subscription = event.data as any;

            // Assume we pass 'userId' in metadata when creating checkout
            const userId = subscription.metadata?.userId;

            if (userId) {
                await db.insert(subscriptions).values({
                    id: subscription.id,
                    userId: userId,
                    customerId: subscription.customerId || subscription.customer_id,
                    status: subscription.status,
                    planId: subscription.productId,
                    currentPeriodEnd: subscription.currentPeriodEnd ? new Date(subscription.currentPeriodEnd) : null,
                }).onConflictDoUpdate({
                    target: subscriptions.id,
                    set: {
                        status: subscription.status,
                        currentPeriodEnd: subscription.currentPeriodEnd ? new Date(subscription.currentPeriodEnd) : null,
                        customerId: subscription.customerId || subscription.customer_id,
                        updatedAt: new Date(),
                    }
                });
            }
        }

        return new Response(JSON.stringify({ received: true }), { status: 200 });
    } catch (error: any) {
        console.error("Webhook Error:", error.message);
        return new Response(`Webhook Error: ${error.message}`, { status: 400 });
    }
};
