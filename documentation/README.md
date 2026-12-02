# Samarth Enterprises — Complete Business Website & E-Commerce Platform

A modular, production-ready demo business platform and e-commerce system built for **Samarth Enterprises** (*Your Coffee Partner.* — Mumbai, Navi Mumbai, and Thane, India).

---

## 1. Project Structure

```text
/SamarthEnterprises
  /frontend        # Next.js (App Router), TypeScript, Tailwind CSS, Shadcn-style UI, React Hook Form + Zod
  /backend         # ASP.NET Core 8 Web API (Clean Architecture: Domain, Application, Infrastructure, API)
  /database        # PostgreSQL Docker Compose & idempotent EF Core SQL schema export
  /documentation   # Architecture, API Reference, Setup & External Credentials Guide
```

---

## 2. Quick Start Guide

### Prerequisites
- **.NET 8 SDK** (`8.0.x`)
- **Node.js 20+** and **pnpm**
- **PostgreSQL 16+** (local installation or Docker via `database/docker-compose.yml`)

### Step A: Start PostgreSQL
Option 1 — Using Docker:
```bash
cd database
docker compose up -d
```
Option 2 — Local PostgreSQL:
Create a database named `samarth_enterprises` and update `ConnectionStrings:DefaultConnection` in `backend/SamarthEnterprises.API/appsettings.json` (or via environment variable `ConnectionStrings__DefaultConnection`).

### Step B: Run ASP.NET Core 8 Web API
```bash
cd backend
dotnet restore --configfile NuGet.Config
dotnet tool run dotnet-ef database update --project SamarthEnterprises.Infrastructure --startup-project SamarthEnterprises.API
dotnet run --project SamarthEnterprises.API --urls "http://localhost:5000"
```
On startup, the API automatically verifies migrations and seeds realistic **demo data** (`DatabaseSeeder.cs`) including sample coffee machines, beans, premixes, accessories, rentals, services, banners, CMS content, demo testimonials, and sample analytics records.

Swagger API Explorer is available in development at:
`http://localhost:5000/swagger`

### Step C: Run Next.js Frontend
```bash
cd frontend
pnpm install
pnpm dev
```
The storefront opens at `http://localhost:3000` and the Admin ERP Dashboard at `http://localhost:3000/admin`.

---

## 3. Demo Accounts (Seeded for Presentation)

| Role | Email | Password | Portal |
| :--- | :--- | :--- | :--- |
| **Super Admin** | `admin@samarthenterprises.in` | `Admin@123456` | `/admin` |
| **Demo Customer** | `customer@samarthenterprises.in` | `Customer@123456` | `/account` |

> **Important Note on Demo Data:** All product prices, stock levels, specifications, and sample testimonials seeded initially are **demonstration data** intended for client walkthroughs and are fully editable via the Admin Dashboard (`/admin`).

---

## 4. Configurable Business Details

Both phone numbers from Samarth Enterprises' channels are stored separately and are editable in **Admin → Contact Information** (`/admin/contact-info`) without modifying source code:
- **Primary Contact Number:** `+91 90829 93647`
- **Sales / Promotional Line:** `+91 83569 13805`
- **Instagram:** `@samarthcoffee`
- **Service Regions:** Mumbai, Navi Mumbai, and Thane, India
