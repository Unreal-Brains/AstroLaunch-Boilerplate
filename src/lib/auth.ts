import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "./db";
import { config } from "dotenv";

// Load environment variables
config();

export const auth = betterAuth({
    database: drizzleAdapter(db, {
        provider: "pg",
    }),
    basePath: "/api/auth",
    baseURL: process.env.BETTER_AUTH_URL || "http://localhost:4321",
    secret: process.env.BETTER_AUTH_SECRET || "your-secret-key-change-in-production",
    trustedOrigins: ["http://localhost:4321", "http://localhost:4322"],
    emailAndPassword: {
        enabled: false,
    },
    socialProviders: {
        google: {
            clientId: process.env.GOOGLE_CLIENT_ID || "",
            clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
        },
    },
});
