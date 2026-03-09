# 🚀 Quickstart Guide

Getting your boilerplate up and running takes less than 5 minutes.

### 1. Database Setup (Neon)
1. Create a free project at [neon.tech](https://neon.tech)
2. Copy your **Connection String**
3. Paste it into `.env`:
   ```bash
   DATABASE_URL="postgresql://user:pass@host/db?sslmode=require"
   ```

### 2. Google OAuth Setup
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add redirect URI: `http://localhost:4321/api/auth/callback/google`
6. Copy Client ID and Secret to `.env`:
   ```bash
   GOOGLE_CLIENT_ID="your-client-id"
   GOOGLE_CLIENT_SECRET="your-client-secret"
   ```

### 3. Better Auth Configuration
Add these to your `.env`:
```bash
BETTER_AUTH_URL=http://localhost:4321
BETTER_AUTH_SECRET=your-super-secret-key-change-this-in-production-min-32-chars
```

### 4. Polar.sh Setup (Payments)
1. Create an account at [polar.sh](https://polar.sh)
2. Create a Product and copy the **Product ID** (used in `src/pages/pricing.astro`)
3. Generate an **Access Token** in Settings
4. Set up a **Webhook** pointing to `your-domain.com/api/webhook/polar` and copy the **Webhook Secret**
5. Add these to `.env`:
   ```bash
   POLAR_ACCESS_TOKEN="your-access-token"
   POLAR_WEBHOOK_SECRET="your-webhook-secret"
   ```

### 5. Database Migration
Push your schema to Neon:
```bash
npx drizzle-kit push
```

### 6. Development Mode
Start the development server:
```bash
npm run dev
```

Visit `http://localhost:4321` to see your site!

## Architecture Notes
- **Styling**: Tailwind CSS v4 using the Vite plugin.
- **Database**: Drizzle ORM with Postgres (Neon).
- **Auth**: Better Auth with Google OAuth.
- **Payments**: Polar.sh integration for subscriptions.
- **Backend**: Astro Actions for type-safe server-side logic.
- **SSR**: Enabled by default with the Node adapter.
