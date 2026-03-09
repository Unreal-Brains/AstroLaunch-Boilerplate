import { ActionError, defineAction } from "astro:actions";
import { z } from "astro:schema";
import { polar } from "../lib/polar";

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
    createCustomerPortalSession: defineAction({
        handler: async (_, context) => {
            const user = context.locals.user;
            if (!user) {
                throw new ActionError({
                    code: "UNAUTHORIZED",
                    message: "You must be logged in to manage your subscription.",
                });
            }

            try {
                // Fetch the user's subscription from the database to get the customerId
                const { db } = await import("../lib/db");
                const { subscriptions } = await import("../lib/db/schema");
                const { eq } = await import("drizzle-orm");

                const sub = await db.query.subscriptions.findFirst({
                    where: eq(subscriptions.userId, user.id),
                });

                if (!sub || !sub.customerId) {
                    throw new ActionError({
                        code: "NOT_FOUND",
                        message: "No active subscription or customer ID found.",
                    });
                }

                // Create a customer session using the Polar SDK
                const session = await polar.customerSessions.create({
                    customerId: sub.customerId,
                });

                return { url: session.customerPortalUrl };
            } catch (error: any) {
                console.error("Polar Customer Portal Error:", error);
                throw new ActionError({
                    code: "INTERNAL_SERVER_ERROR",
                    message: error.message || "Failed to access customer portal.",
                });
            }
        },
    }),
};
