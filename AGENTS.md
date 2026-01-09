# Repository Guidelines

## Project Structure & Module Organization
- `app/` hosts the Next.js App Router pages, layouts, and route groups (e.g., `app/auth`, `app/protected`).
- `components/` contains shared UI and feature components; `components/ui/` is the shadcn/ui primitives; `components/tutorial/` is tutorial-specific content.
- `lib/` provides Supabase helpers and shared utilities (e.g., `lib/supabase/`, `lib/utils.ts`).
- Styling and tooling live at the root (`app/globals.css`, `tailwind.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`).

## Build, Test, and Development Commands
- `npm run dev` starts the local Next.js dev server at `http://localhost:3000`.
- `npm run build` creates the production build output.
- `npm run start` runs the production server from the build output.
- `npm run lint` runs ESLint with the Next.js core web vitals rules.

## Coding Style & Naming Conventions
- TypeScript + React components; keep JSX in `.tsx` files.
- 2-space indentation and double quotes are the established style.
- Component names use PascalCase; file names favor kebab-case (see `components/` and `app/` folders).
- Use Tailwind utility classes for styling; keep shared styles in `app/globals.css` or component-level classes.

## Testing Guidelines
- No test runner is configured yet, and there are no test directories or scripts.
- If you add tests, prefer `*.test.tsx` alongside components or in a `__tests__/` folder, and wire a test script into `package.json`.

## Commit & Pull Request Guidelines
- Git history does not define a commit convention; use concise, imperative messages (e.g., `feat(auth): add password reset flow`).
- PRs should include a short summary, test/verification steps, and screenshots or GIFs for UI changes.
- Call out any new environment variables or Supabase configuration changes explicitly.

## Configuration & Secrets
- Environment variables live in `.env.local`; use `.env.example` as the template.
- Required Supabase keys include `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.

1. Project Overview

This project is a personal, mobile-first web tool built using Next.js and Supabase for a salesman at BAT (British American Tobacco) operating in Riyadh, Saudi Arabia.

The tool supports the Hadaf Incentive Program by enabling the user to:
	•	Record daily customer visits and sales
	•	Track monthly performance targets (quantity-based)
	•	Optionally track monetary values for future incentive calculations
	•	Review progress toward customer and product-level goals

The system prioritizes speed, simplicity, and correctness, allowing the user to operate efficiently while on the move.

⸻

2. Design Principles & Constraints

2.1 Core Principles
	•	Mobile-first UX: Primary usage is from a mobile phone
	•	Fast data entry: Minimal taps to record a sale
	•	Audit-safe data: Sales and prices are historically immutable
	•	Progressive complexity: Monetary values are optional but supported
	•	Future extensibility: Schema supports future incentives and analytics

2.2 Constraints
	•	Online-only usage
	•	Arabic and English UI 

⸻

3. User Model & Access Control

3.1 User Definition
	•	A User represents a single salesman
	•	Each user owns:
	•	Customers
	•	Sales
	•	Targets
	•	Rewards

3.2 Authentication
	•	Authentication is handled by Supabase Auth
	•	All business data is isolated per user using Row Level Security (RLS)

3.3 Access Rules
	•	All pages except the Home page require authentication
	•	Upon authentication, the user is routed to the Main Dashboard
	•	All create, update, and delete actions are scoped to the authenticated user

⸻

4. Core Domain Concepts

This system is built around the following domain concepts, reflected directly in the database schema:
Concept
Description
Customer
A store assigned to the user
Product
A sellable item, optionally priced
Sale
A single daily visit with recorded product sales
Sale Item
A product + quantity (+ price snapshot)
Target
Monthly performance goals with optional rewards
Reward
Tracked incentive outcome for a month

These concepts are normalized and auditable by design.

⸻

5. Pages & Functional Requirements

⸻

5.1 Home Page (Public)

Purpose: Entry point before authentication.

Behavior
	•	Displays:
	•	Program name: Hadaf Incentive Program
	•	BAT logo
	•	Contains authentication links in the top navigation bar
	•	No business data is visible

⸻

5.2 Main Dashboard (Authenticated Default)

Purpose: Daily operational screen for field usage.

Displays (per customer scheduled for today)
	•	Customer name
	•	SAP / store code
	•	Monthly target (total outer)
	•	Current achieved quantity (outer)
	•	Optional monetary total (if pricing is enabled)

Daily Sale Entry
	•	Each customer row contains a “+ Add Sale” action
	•	Only one sale is allowed per customer per day

⸻

Sale Entry Modal

Structure
	•	A sale entry consists of one or more product sale rows
	•	Each row contains:
	•	Product selector
	•	Quantity input
	•	(Optional) price derived automatically from product pricing

Rules
	•	At least one valid product + quantity is required
	•	Empty sale entries are not allowed
	•	Quantities must be positive integers

Behavior
	•	On submission:
	•	A sale record is created for the day
	•	Sale items are stored with a price snapshot
	•	Customer progress is updated immediately
	•	Monetary totals are stored if pricing is enabled

⸻

5.3 Customers Page

Purpose: Customer management and performance review.

⸻

Customer List View

Features
	•	Mobile-friendly table
	•	Search by:
	•	Customer name
	•	SAP code
	•	Sort by any column
	•	Actions:
	•	View details
	•	Add customer
	•	Edit customer
	•	Delete customer (with confirmation)

⸻

Customer Details View

Customer Information
	•	Name
	•	SAP / store code
	•	Representative name and phone
	•	Scheduled visit days

⸻

Targets & Progress
	•	Monthly total target (outer)
	•	Per-product targets (if defined)
	•	Optional reward value and type
	•	Progress indicators:
	•	Quantity achieved vs target
	•	Monetary progress (if enabled)
	•	Progress relative to the current day of the month

⸻

Sales History
	•	List of all sales
	•	Each sale shows:
	•	Date
	•	Products sold
	•	Quantity per product
	•	Monetary totals (if enabled)

⸻

6. Data Rules & Business Logic

6.1 Sales Rules
	•	One sale per customer per day
	•	Sale items must contain valid products and quantities
	•	Sales are immutable once created

6.2 Pricing Rules
	•	Product prices are optional
	•	When a sale is recorded:
	•	Product prices are snapshotted
	•	Historical sales are never recalculated

6.3 Target & Reward Rules
	•	Targets are defined monthly per customer
	•	Targets may include:
	•	Total quantity goals
	•	Per-product goals
	•	Optional reward values
	•	Rewards are tracked separately from sales and targets

6.4 Progress Calculation
	•	Quantity and monetary progress are derived from sales data
	•	Monthly progress is calculated using database views
	•	Frontend only consumes aggregated results

7. Database Schema

This project uses Supabase (PostgreSQL) as the primary database.
The schema is designed to be mobile-friendly, auditable, and extensible, supporting both quantity-based targets and future monetary incentive calculations.

Although the system is currently single-user, the schema supports multi-user expansion without structural changes.

⸻

7.1 Core Entities Overview

The system is built around the following core concepts:
	•	User → owns customers and sales data
	•	Customer → a store assigned to the user
	•	Product → items sold to customers
	•	Target → monthly performance goals with optional rewards
	•	Sale → a daily customer visit with recorded product sales
	•	Reward → tracks achieved and payable incentives (future)

⸻

7.2 Users

Authentication is handled by Supabase Auth.
	•	Each authenticated user represents a salesman
	•	All business data is scoped to the authenticated user
	•	A profiles table may be used to store user metadata (e.g. name)

Key Notes
	•	Single-user today, multi-user supported later
	•	All tables reference the authenticated user for security (RLS)

⸻

7.3 Customers

Represents a store or client assigned to the user.

Stored Data
	•	Customer name
	•	SAP / store code (unique per user)
	•	Customer representative name and phone
	•	Active/inactive status
	•	Creation and update timestamps

Behavior
	•	Customers can be created, edited, viewed, and deleted
	•	Customers are searchable by name and SAP code
	•	Customers can have scheduled visit days

⸻

7.4 Customer Visit Schedule

Defines which days of the week a customer is scheduled to be visited.

Design
	•	Stored as one row per weekday per customer
	•	Uses numeric day representation (0–6)

Purpose
	•	Used by the dashboard to determine “customers to visit today”
	•	Flexible and future-proof (avoids hard-coded schedules)

⸻

7.5 Products

Represents sellable products.

Stored Data
	•	Product name
	•	Optional SKU
	•	Optional unit price
	•	Currency (default: SAR)
	•	Active/inactive status

Design Considerations
	•	Pricing is optional to allow quantity-only tracking initially
	•	Product pricing supports future incentive and revenue calculations
	•	Products are shared across customers

⸻

7.6 Product Pricing History (Optional)

Supports historical product prices.

Purpose
	•	Allows price changes without breaking historical sales data
	•	Enables accurate monetary reporting and incentives over time

Key Rules
	•	Each price has a validity period
	•	Only one active price per product at a given time

⸻

7.7 Customer Monthly Targets

Defines performance goals for a customer for a specific month.

Stored Data
	•	Month (stored as the first day of the month)
	•	Total quantity target (in outer)
	•	Optional reward value
	•	Reward type (fixed, percentage, per-unit, tiered)

Behavior
	•	One target per customer per month
	•	Used for progress tracking and incentive evaluation

⸻

7.8 Customer Product Targets

Defines per-product targets within a customer’s monthly target.

Stored Data
	•	Target quantity per product
	•	Optional per-product reward value
	•	Reward type override

Purpose
	•	Enables granular tracking
	•	Supports differentiated incentives for strategic products

⸻

7.9 Sales

Represents a single daily sale entry for a customer.

Rules
	•	At most one sale per customer per day
	•	Created when the user records a visit and sale

Stored Data
	•	Sale date
	•	Total quantity sold (optional denormalized value)
	•	Total monetary amount (optional denormalized value)

Behavior
	•	Marks the customer as “visited” for the day
	•	Feeds dashboard and monthly progress calculations

⸻

7.10 Sale Items

Represents individual product sales within a sale.

Stored Data
	•	Product
	•	Quantity sold
	•	Unit price at the time of sale
	•	Total price (calculated and stored)

Key Design Rule
	•	Product prices are snapshotted at sale time
	•	Historical sales are never recalculated using current prices

This guarantees:
	•	Audit safety
	•	Accurate incentives
	•	Reliable analytics

⸻

7.11 Rewards

Tracks incentive outcomes for a customer per month.

Stored Data
	•	Customer
	•	Related target
	•	Reward amount
	•	Status (pending, achieved, paid)
	•	Achievement timestamp

Purpose
	•	Separates incentive calculation from payment
	•	Allows manual or automated reward processing later

⸻

7.12 Derived Views

The system exposes database views for read-heavy operations, such as:
	•	Monthly customer progress
	•	Total quantity sold per month
	•	Total monetary value per month

These views:
	•	Reduce frontend computation
	•	Improve dashboard performance
	•	Centralize business logic

⸻

7.13 Security & Data Isolation
	•	Row Level Security (RLS) is enabled on all tables
	•	Users can only access data they own
	•	All reads and writes are scoped to the authenticated user

⸻

7.14 Schema Design Guarantees

This schema guarantees:
	•	✅ Mobile-first performance
	•	✅ Historical correctness
	•	✅ Incentive extensibility
	•	✅ Clean relational integrity
	•	✅ Future multi-user support
	•	✅ Safe monetary tracking