import { createAuthClient } from "better-auth/client";

export const authClient = createAuthClient({
    baseURL: import.meta.env.BETTER_AUTH_URL || (typeof window !== "undefined" ? window.location.origin : "http://localhost:4321"),
});
