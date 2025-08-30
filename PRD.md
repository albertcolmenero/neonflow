Project Requirements Document (PRD)
Objective: Build a lightweight web-based bookkeeping tool for a solo consultancy to create/send/track invoices (sent and received), log/deduct expenses, and generate basic reports. It emphasizes ease of use for daily bookkeeping, with multi-currency for Spanish clients and deduction-friendly categorization to simplify tax prep (e.g., IRS Schedule C for sole prop/LLC).
Target Users: Solo consultant (you) initially; expandable to small teams.
Key Features:

Invoicing: Create customizable invoices with line items, taxes (e.g., optional IVA for Spain), multi-currency (USD/EUR), and send via email/PDF. Track status (sent, viewed, paid, overdue).
Received Invoices Tracking: Log incoming vendor bills, mark as paid/unpaid, and categorize for cash flow visibility.
Expense Deduction: Input expenses with categories (e.g., travel: flights/mileage at $0.70/mile; utilities: prorated % for home office/electricity/internet). Auto-calculate deductions and attach receipts.
Bookkeeping Workflow: Enforce simple logging (date, amount, category, notes); generate reports showing net income, deductible totals, and export for taxes. Include reminders for unpaid items.
Additional Day-1 Must-Haves: Multi-currency conversion, receipt uploads, basic dashboard (overview of balances, alerts), data export/backup.
Non-Functional Requirements: Secure (encrypted data), responsive (mobile/desktop), fast load times, offline-tolerant for logging (sync on reconnect).
Assumptions/Constraints: MVP scope; no advanced accounting (e.g., full P&L statements); focus on U.S. tax deductions with Spanish compatibility; under 2 weeks dev time.

Success Metrics: 100% accuracy in calculations; under 1-minute task completion (e.g., create invoice); usable for daily bookkeeping without external tools.
Frontend Guidelines

Design Principles: Clean, minimalist UI with neon blue/white accents (inspired by your Neon Partners branding) for energy and trust. Focus on usability—large buttons for mobile, intuitive forms, and visual cues (e.g., green for paid invoices).
Components: Use Shadcn for pre-built elements like forms (invoice creation), tables (expense lists), modals (receipt uploads), and charts (basic report visuals).
Layout: Single-page app structure: Sidebar nav (Dashboard, Invoices, Expenses, Reports); main content dynamic based on selection.
Styling: Tailwind CSS for rapid prototyping—responsive grids, dark mode optional. Ensure accessibility (ARIA labels, keyboard nav).
Interactions: Real-time updates (e.g., auto-save drafts); error handling (e.g., invalid currency input).

Backend Structure Doc

Architecture: Serverless API with Next.js routes for CRUD operations on invoices, expenses, and reports. Use Prisma for ORM to handle data models efficiently.
Data Models:

Invoice: ID, client details, line items, currency, status, attachments.
Expense: ID, amount, category (e.g., mileage with auto-multiplier), date, receipt URL, deduction % (e.g., for home office).
User: Basic profile for auth-linked data.


Endpoints: /api/invoices (create/get/update), /api/expenses (log/calculate deductions), /api/reports (generate summaries).
Security: Clerk for auth; validate inputs server-side; encrypt sensitive fields (e.g., client emails).
Integrations: Free API for currency rates (e.g., ExchangeRate-API); no external services beyond that for MVP.

App Flow Doc

Onboarding/Login: Auth via Clerk; redirect to dashboard if new user.
Dashboard: Overview—total invoiced/received, pending payments, monthly deductions summary, alerts (e.g., overdue invoice).
Create Invoice: Form for client info, items, currency (auto-convert if needed); preview PDF; send email or download.
Track Received Invoices: Upload/log vendor bill; mark paid; view list filtered by status.
Log Expense: Select category (pre-populated like travel/utilities); input amount/date/notes; auto-calculate (e.g., mileage * $0.70); upload receipt.
Reports: Select date range; view/export breakdowns (e.g., total deductions by category for tax filing).
Settings/Backup: Manage profile, export all data, set reminders.

Tech Stack Doc

Frontend: Next.js (for app structure and routing), Tailwind CSS (styling), Shadcn (UI components).
Backend: Next.js API routes, Prisma (ORM with PostgreSQL for data persistence).
Authentication: Clerk.com (secure, easy integration for user management).
Monetization: RunOnAtlas (set up for future recurring if you turn this into a SaaS tool for other consultants).
Deployment: Vercel (fast, seamless hosting with auto-deploys).
Other: Free currency API (e.g., ExchangeRate-API) for multi-currency; no additional libs needed beyond defaults.

Scope of Work
Timeline (Assuming 10–15 hours/week vibe-coding):

Week 1: Setup project, build core UI/backend (auth, dashboard, invoicing).
Week 2: Add expense tracking, reports, multi-currency; test and deploy.

Milestones:

Day 7: Functional MVP (login, create/track invoices, log expenses).
Day 14: Full features (reports, receipts, reminders); live on Vercel with test data.