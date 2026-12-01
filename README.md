# Astro SaaS Dashboard Boilerplate

A modern, fast, and feature-complete boilerplate for building production-ready SaaS applications. It seamlessly integrates a database, authentications, styling, and a subscription billing module.

## 🛠 Tech Stack
- **Framework**: [Astro 7](https://astro.build) using Astro Actions for server-side logic
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com) (Vite plugin)
- **Database**: [Neon Postgres](https://neon.tech)
- **ORM**: [Drizzle](https://orm.drizzle.team)
- **Auth**: [Better Auth](https://better-auth.com) (Configured for Google OAuth out of the box)
- **Payments**: [Polar.sh](https://polar.sh) (`@polar-sh/sdk` v1, API version `2026-10`)
- **Adapter**: [Node.js](https://docs.astro.build/en/guides/integrations-guide/node/) (SSR), requires Node.js 22.23+
- **Language**: TypeScript 6

## 🚀 Key Built-in Features
- **Astro Actions**: Type-safe data mutations for submitting forms and interacting with Polar checkout sessions.
- **Subscription Management**: Webhook-powered database syncing and a fully working "Customer Portal" link allowing users to cancel subscriptions or change payment methods.
- **Responsive Dashboard**: Includes a sample "Projects" entity. This is intentionally built-in to demonstrate protected routes, Drizzle CRUD operations, and mapping database rows to the UI. *You are encouraged to rename or repurpose this "Project" entity into whatever your SaaS actually tracks (e.g. "Workspaces", "Invoices", "Resumes", etc).*
- **Tailwind v4 UI**: Beautiful, accessible, zero-config dark mode support relying on clean `<Layout>` structures.

## 📦 Environment Setup
Create a `.env` file in the root based on the following template (but replace the values with your own keys):

```bash
# Database Setup
DATABASE_URL="postgresql://neondb_owner:.../neondb?sslmode=require"

# Google Auth Setup (for Better Auth)
GOOGLE_CLIENT_ID="your_google_client_id"
GOOGLE_CLIENT_SECRET="your_google_client_secret"

# Better Auth URLs
BETTER_AUTH_URL=http://localhost:4321
BETTER_AUTH_SECRET=your_long_random_auth_secret_key

# Polar payments
POLAR_ACCESS_TOKEN="polar_oat_..."
PUBLIC_POLAR_ENV="sandbox" # Set to 'production' for live payments
PUBLIC_POLAR_PRO_PRODUCT_ID="your_polar_product_uuid"
POLAR_WEBHOOK_SECRET="polar_whs_..."
```

## 🏃‍♀️ Getting Started
1. **Clone & Install Dependencies**
   ```bash
   npm install
   ```

2. **Sync Database Schema**
   Initialize your Drizzle tables into Neon:
   ```bash
   npx drizzle-kit push
   ```

3. **Start the Development Server**
   ```bash
   npm run dev
   ```

## 💸 Polar Webhooks Setup
To test Polar webhooks locally, install the Polar CLI (for Linux/Mac):
```bash
curl -fsSL https://polar.sh/install.sh | bash
polar login
polar listen http://localhost:4321/api/webhook/polar
```
When running `polar listen`, it will give you a Webhook Secret. Update your `POLAR_WEBHOOK_SECRET` in `.env` to match it.

## 📁 Project Architecture Map
- `src/layouts/Layout.astro`: Client Router enabled layout with built-in theme switching logic.
- `src/pages/index.astro`: Pre-designed Landing page with Hero and Feature cards.
- `src/pages/dashboard.astro`: The protected user dashboard displaying active subscription states and user "Projects".
- `src/pages/api/webhook/polar.ts`: The sync listener for handling when a user buys a subscription or cancels.
- `src/lib/db/schema.ts`: Drizzle initialization detailing `users`, `sessions`, `subscriptions`, and `projects`.
- `src/actions/subscriptions.ts`: Astro Actions mapped precisely to server-side functions (e.g., triggering checkout sessions or customer portal redirects).

## 📄 License
MIT, see [LICENSE](LICENSE). Free for personal and commercial use, including client projects.

Built by [Unreal Brains](https://unrealbrains.com). Product page: https://unrealbrains.com/boilerplates/astrolaunch
