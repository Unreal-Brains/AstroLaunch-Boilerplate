import { Polar } from "@polar-sh/sdk";

export const polar = new Polar({
    accessToken: import.meta.env.POLAR_ACCESS_TOKEN || "",
    server: "sandbox",
});
