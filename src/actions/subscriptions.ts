import { ActionError, defineAction } from "astro:actions";
import { z } from "astro:schema";
import { polar } from "../lib/polar";
import { db } from "../lib/db";
import { subscriptions } from "../lib/db/schema";
import { eq } from "drizzle-orm";

export const subscriptionActions = {
    createCheckout: defineAction({
        input: z.object({
            productId: z.string(),
        }),
        handler: async (input, context) => {
            const user = context.locals.user;
            if (!user) {
                throw new ActionError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to subscribe.",
                });
            }

            try {
                const checkout = await polar.checkouts.create({
                    products: [input.productId],
                    successUrl: `${import.meta.env.BETTER_AUTH_URL}/dashboard?checkout=success`,
                    customerEmail: user.email,
                    metadata: {
                        userId: user.id,
                    },
                });

                return { url: checkout.url };
            } catch (error: any) {
                console.error("Polar Checkout Error:", error);
                throw new ActionError({
                    code: "INTERNAL_SERVER_ERROR",
                    message: error.message || "Failed to create checkout session.",
                });
            }
        },
    }),

    cancelSubscription: defineAction({
        handler: async (_, context) => {
            const user = context.locals.user;
            if (!user) {
                throw new ActionError({ code: "UNAUTHORIZED", message: "You must be logged in." });
            }

            const sub = await db.query.subscriptions.findFirst({
                where: eq(subscriptions.userId, user.id),
            });

            // Guard: subscription must exist and be active
            if (!sub) {
                throw new ActionError({ code: "NOT_FOUND", message: "No subscription found." });
            }
            if (sub.status === "cancel_at_period_end") {
                throw new ActionError({ code: "CONFLICT" as any, message: "Subscription is already set to cancel at the end of the period." });
            }
            if (sub.status !== "active") {
                throw new ActionError({ code: "NOT_FOUND", message: "No active subscription found." });
            }

            try {
                // Cancel at period end via Polar (keeps access until billing cycle ends)
                await polar.subscriptions.update({
                    id: sub.id,
                    subscriptionUpdate: { cancelAtPeriodEnd: true },
                });
            } catch (error: any) {
                // If Polar already has it as cancelled, just sync our DB
                const isAlreadyCancelled = error?.message?.includes("AlreadyCanceled") || error?.data$?.detail?.includes("already canceled");
                if (!isAlreadyCancelled) {
                    console.error("Polar Cancel Error:", error);
                    throw new ActionError({
                        code: "INTERNAL_SERVER_ERROR",
                        message: "Failed to cancel subscription with provider. Please try again.",
                    });
                }
            }

            // Update local DB status to reflect pending cancellation
            await db.update(subscriptions)
                .set({ status: "cancel_at_period_end", updatedAt: new Date() })
                .where(eq(subscriptions.userId, user.id));

            return { success: true };
        },
    }),

    resumeSubscription: defineAction({
        handler: async (_, context) => {
            const user = context.locals.user;
            if (!user) {
                throw new ActionError({ code: "UNAUTHORIZED", message: "You must be logged in." });
            }

            const sub = await db.query.subscriptions.findFirst({
                where: eq(subscriptions.userId, user.id),
            });

            if (!sub || sub.status !== "cancel_at_period_end") {
                throw new ActionError({ code: "NOT_FOUND", message: "No cancelling subscription found to resume." });
            }

            try {
                // Undo the scheduled cancellation
                await polar.subscriptions.update({
                    id: sub.id,
                    subscriptionUpdate: { cancelAtPeriodEnd: false },
                });
            } catch (error: any) {
                console.error("Polar Resume Error:", error);
                throw new ActionError({
                    code: "INTERNAL_SERVER_ERROR",
                    message: "Failed to resume subscription with provider. Please try again.",
                });
            }

            // Update local DB status back to active
            await db.update(subscriptions)
                .set({ status: "active", updatedAt: new Date() })
                .where(eq(subscriptions.userId, user.id));

            return { success: true };
        },
    }),
};
