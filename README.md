# 🚀 Developer Onboarding | WhatsApp Bot System

Welcome to the WhatsApp Bot System frontend/backend repository. This document outlines the recently implemented features, instructions on running the project locally, and a breakdown of the database schema.

> **Note**: A styled HTML version of this guide is available at `public/onboarding.html` and can be viewed at [http://localhost:3000/onboarding.html](http://localhost:3000/onboarding.html) when the server is running.

## ✨ Implemented Features

### Security Architecture
- **Multi-Tenant Architecture:** The entire database and API layer strictly enforces scoping via the JWT token's `userId`. Users cannot access other tenants' stores, categories, or products.
- **Dual-Auth API:** The centralized `src/helpers/auth.js` (`getUserFromToken()`) utilizes the `jsonwebtoken` package to validate both HTTP-only browser cookies and `Authorization: Bearer` headers (for external integrations or Postman).
- **Next.js Proxy:** A global `src/proxy.js` strictly protects all `/dashboard/*` routes from unauthenticated access by redirecting to `/login`.

### UI/UX Capabilities
- **Local Image Uploads:** A robust `/api/upload` endpoint processes `multipart/form-data` and saves physical files to `/public/uploads`.
- **Advanced Product Variations:** A complex UI builder allowing dynamic Size, Color, Stock, SKU, overriding Prices, and dedicated variant image previews inside the products modal.
- **Global Animated Search:** A header search bar utilizing fuzzy search across active layouts, featuring an elevated z-index overlay and instant click-to-navigate functionality without background blur.
- **Smart Pagination:** TanStack Table implementations with conditional pagination controls (auto-hide under 10 rows).

## ⚙️ How to Run Locally

Follow these steps to spin up the local development environment:

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Variables**
   Duplicate `.env.example` to `.env` and configure your credentials. The two most critical variables are:
   ```env
   DATABASE_URL="postgresql://postgres.yxzkgzcogwzjbenjsids:Nv7drZTfzH5YN8Lp@aws-0-eu-central-1.pooler.supabase.com:5432/postgres"
   JWT_SECRET="whatssapbot_super_secret_key_123"
   ```

3. **Database Sync & Client Generation**
   To safely push the Prisma schema to your Postgres database and generate the TS/JS client:
   ```bash
   npx prisma db push
   npx prisma generate
   ```
   > ⚠️ **Warning**: If you run into severe caching issues where Next.js remembers old schemas in development mode, you can completely wipe the DB using `npx prisma db push --force-reset` (WARNING: Drops all data).

4. **Start Development Server**
   ```bash
   npm run dev
   ```
   Access the app at [http://localhost:3000](http://localhost:3000).

## 🗄️ Database Schema Overview

The backend uses PostgreSQL managed by **Prisma**. Below is the simplified structure of the `public` schema. Check `prisma/schema.prisma` for exact details.

### 👤 Authentication & Users
- **Role:** Stores standard roles (`admin`, `tenant`).
- **User:** Stores authentication credentials, contact info, and ties directly to `Store`, `Category`, and `Product`. Represents the tenant.

### 🏪 Store Configuration
- **Store:** Contains a 1-to-1 relationship with `User`. Holds the brand identity (name, logoUrl), contact details, social media JSON, opening hours, and currency preference.

### 📦 Inventory & Catalog
- **Category:** The top-level grouping for products. Must be unique by `[userId, name]`.
- **Product:** The base item containing the generic name, description, category relation, base price, and primary image.
- **ProductVariant:** Represents the specific sellable item. Links to the parent Product. Contains dynamic `attributes` JSON (e.g., Size, Color), a unique SKU, individual stock count, optional variant image, and an override price.

### 📈 History & Orders
- **StockHistory:** An audit log tracking changes to a variant's stock level over time.
- **Order & OrderItem:** Links sold variations back to customer orders.
