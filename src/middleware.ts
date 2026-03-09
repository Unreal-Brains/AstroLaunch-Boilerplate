import { defineMiddleware } from "astro:middleware";
import { auth } from "./lib/auth";

export const onRequest = defineMiddleware(async (context, next) => {
    // Get the session from the auth library
    const session = await auth.api.getSession({ headers: context.request.headers });

    // Set the user in locals if authenticated
    if (session?.user) {
        context.locals.user = session.user;
        context.locals.session = {
            id: session.session.id,
            expiresAt: session.session.expiresAt,
            token: session.session.token,
            ipAddress: session.session.ipAddress || undefined,
            userAgent: session.session.userAgent || undefined,
        };
    } else {
        context.locals.user = null;
        context.locals.session = null;
    }

    return next();
});
