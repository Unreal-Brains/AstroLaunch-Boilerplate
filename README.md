# Astro Dashboard Boilerplate

A modern, fast, and beautiful boilerplate for building web applications.

## 🛠 Tech Stack
- **Framework**: [Astro 5](https://astro.build)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com)
- **Database**: [Neon](https://neon.tech)
- **ORM**: [Drizzle](https://orm.drizzle.team)
- **Adapter**: [Node.js](https://docs.astro.build/en/guides/integrations-guide/node/) (SSR)

## 🚀 Key Features
- **Astro 5.0**: Latest version with View Transitions and Actions.
- **Tailwind v4**: Sleek UI with zero-config dark mode.
- **Neon + Drizzle**: Type-safe database interactions and easy migrations.
- **Responsive Design**: Mobile-first approach for all components.
- **Modular Architecture**: Clean separation of concerns.

## 📁 Project Structure
- `src/layouts/Layout.astro`: Main application layout.
- `src/pages`: 
  - `index.astro`: Landing page.
  - `dashboard.astro`: Project dashboard.
- `src/components/ui`: Modular UI components.
- `src/lib/db`: Database connection and schema.
- `src/actions`: Server-side actions for CRUD.

## 📦 Getting Started
1. **Clone & Install**
   ```bash
   npm install
   ```
2. **Setup DB**
   - Add `DATABASE_URL` to `.env`
   - Run `npx drizzle-kit push`
3. **Run**
   ```bash
   npm run dev
   ```

## 📄 License
MIT
