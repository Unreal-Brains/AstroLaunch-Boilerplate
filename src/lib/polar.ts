import { createPolar } from "@polar-sh/sdk/2026-10";

export const polar = createPolar({
    accessToken: import.meta.env.POLAR_ACCESS_TOKEN || "",
    environment: (import.meta.env.PUBLIC_POLAR_ENV as "sandbox" | "production") || "sandbox",
});
