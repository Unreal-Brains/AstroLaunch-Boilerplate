/// <reference path="../.astro/types.d.ts" />

interface ImportMetaEnv {
    readonly DATABASE_URL: string;
    readonly GOOGLE_CLIENT_ID: string;
    readonly GOOGLE_CLIENT_SECRET: string;
    readonly BETTER_AUTH_URL: string;
    readonly BETTER_AUTH_SECRET: string;
    readonly POLAR_ACCESS_TOKEN: string;
    readonly POLAR_WEBHOOK_SECRET: string;
}

interface ImportMeta {
    readonly env: ImportMetaEnv;
}

declare namespace App {
    interface Locals {
        user: {
            id: string;
            name: string;
            email: string;
            emailVerified: boolean;
            image?: string | null;
        } | null;
        session: {
            id: string;
            expiresAt: Date;
            token: string;
            ipAddress?: string;
            userAgent?: string;
        } | null;
    }
}
