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
};
