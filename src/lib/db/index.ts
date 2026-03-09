import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from './schema';

const connectionString = (typeof import.meta.env !== 'undefined' ? import.meta.env.DATABASE_URL : undefined) || process.env.DATABASE_URL;

if (!connectionString) {
    console.error("DATABASE_URL is missing!");
} else {
    try {
        const url = new URL(connectionString);
        console.log(`[DB] DEBUG: Connecting to Host: ${url.hostname}, Path: ${url.pathname}`);
    } catch (e) {
        console.error("[DB] DEBUG: Invalid connection string format");
    }
}

const sql = neon(connectionString!);
export const db = drizzle(sql, { schema });
