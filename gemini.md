# Project Overview: BookStore POS

A comprehensive, full-stack Point of Sale (POS) system designed for bookstores and stationery shops. The system manages complex inventory (including book-specific metadata), multi-variant products, sales transactions, customer/supplier relationships, and detailed business analytics.

## Tech Stack

### Backend (Node.js & Express)
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens) with Role-Based Access Control (RBAC)
- **Security**: Helmet, Express Rate Limit, CORS
- **Validation**: Joi / Custom validation middleware
- **Logging**: Winston / Custom logger utilities

### Frontend (React & Vite)
- **Framework**: React 19 (JavaScript/JSX)
- **Build Tool**: Vite
- **Styling**: Tailwind CSS (v4.x)
- **UI Components**: shadcn/ui (Radix UI primitives)
- **State Management**: React Hooks (Custom Hooks per feature) & TanStack Query (v5)
- **Routing**: React Router DOM (v7)
- **Forms**: React Hook Form with Zod validation
- **Icons**: Lucide React

---

## Current Architecture & Implementation

### Backend Structure (`/backend`)
- **Models (`/models`)**:
    - `User.js`: Handles authentication, roles (Admin, Staff), permissions, and employment details.
    - `product.model.js`: Supports complex products with multiple variants (size, color, etc.), stock history, and price tracking.
    - `sale.model.js`: Itemized transactions with tax, discount (item-level & global), and payment methods.
    - `category.model.js`, `brand.model.js`, `supplier.model.js`: Inventory metadata.
    - `customer.model.js`: Customer CRM and loyalty tracking.
    - `discount.model.js`: Flexible discount rules (Percentage, Fixed, Buy X Get Y).
    - `saleReturn.model.js`: Tracks returned items and processes refunds/stock reversals.
    - `settings.model.js`: Business-level configurations (Tax, Currency, Shop details).
- **Controllers (`/controllers`)**: Modular business logic for all entities. `sale.controller.js` manages complex transaction flows.
- **Middleware (`/middleware`)**: `auth.js` for JWT verification and `errorHandler.js` for centralized error responses.

### Frontend Structure (`/frontend/src`)
- **Routes (`/routes`)**: Centralized routing configuration in `index.jsx`.
- **Layouts (`/components/layout`)**:
    - `Layout.jsx`: Main application shell.
    - `Navbar.jsx`: Top navigation bar with search and notifications.
    - `AppSidebar.jsx`: Sidebar navigation.
    - `NavLink.jsx`: Custom link component for active states.
- **Pages (`/pages`)**: Modularized folder structure:
    - `auth/`: Login and authentication pages.
    - `dashboard/`: Main business overview.
    - `product/`: Products list, Form (Create/Edit), Details, Inventory, Price History, Variants. *Contains product-specific modals*.
    - `sale/`: POS interface and Sales history.
    - `customer/`: Customer list and Form.
    - `employee/`: Employee list and Form.
    - `return/`: Sale Returns management.
    - `purchase/`: Purchase orders and Form.
    - `bundle/`: Product bundles management.
    - `discount/`, `supplier/`, `report/`, `settings/`, `activityLog/`: Respective management modules. *Contain module-specific modals*.
- **Features & API (`/features`, `/lib/api.js`)**: Decoupled API logic using Axios.
- **Hooks (`/hooks`)**: Feature-specific logic encapsulation.

---

## Form & Route Patterns

- **Modular Routing**: All routes are defined in `src/routes/index.jsx` and imported into `App.jsx`.
- **Reusable Forms**: Each module (Product, Customer, etc.) uses a single `*Form.jsx` component for both **Create** and **Edit** modes.
- **Modal Reallocation**: Modals are no longer centralized; they reside within their respective module folders in `src/pages` (e.g., `SupplierModal.jsx` is in `pages/supplier/`).
- **Folder Convention**: Each major module has its own directory in `src/pages` containing its management, form, detail views, and modals.

---

## UI/UX Design System

### Typography
- **Headings**: Use `font-heading` (Plus Jakarta Sans).
  - `page-title`: 32px-40px, Bold, Tracking-tight.
  - `section-title`: 24px-32px, Bold.
  - `card-title`: 18px, Semibold.
- **Body Text**: Use `font-sans` (Inter).
  - Default: 16px, `text-muted-foreground` for secondary info.
  - Labels: 12px, Bold, Uppercase, 0.2em tracking.
- **Color Usage**:
  - Primary: Midnight Emerald (Main actions).
  - Secondary: Teal (Accents).
  - Accent: Gold/Amber (Warnings/Highlights).

### Layout & Components
- **Buttons**:
  - Main Actions: `bg-linear-to-r from-primary to-secondary`, `rounded-2xl`, shadow on hover.
  - Secondary: Outlined or Ghost with `border-primary/20`.
- **Cards**: Use the `stat-card` utility (rounded-2xl, subtle border, hover lift).
- **Glassmorphism**: Use `glass-card` (white/70, backdrop-blur-xl) for overlays and login-style containers.

---

## Form Logic & View Patterns

### Form Deployment
- **Short Forms (≤ 5 fields)**:
  - Use a **Small Modal** (`Dialog` component).
  - Example: Category create, Brand update, Single-field adjustments.
- **Long Forms (> 5 fields)**:
  - Use a **Full Page Form**.
  - **Step-Based Navigation**: Use `Tabs` at the top to separate logic (e.g., Step 1 | Step 2).
  - **Avoid** circular steppers; prefer clean, clickable tab headers.
  - **Reuse**: Use the exact same form component for both **Create** and **Edit** modes (pass an `initialData` prop).

### View Patterns
- **Detail View**: Always a **Full Page Detail Page**.
  - Top Section: Key stats/summary.
  - Main Content: Detailed metadata.
  - Sidebar/Bottom: Related activity (Sales history, Price changes).

---

## Operational Guidelines (Do's & Don'ts)

### ✅ Do
- **Use Custom Hooks**: Every feature must have a `useFeatureHook.js` to encapsulate TanStack Query logic.
- **Atomic Components**: Break long forms into smaller sub-components (e.g., `GeneralInfo.jsx`, `PricingSection.jsx`).
- **Standardized Toasts**: Use the `use-toast.js` hook for all success/error feedback.
- **Type Safety**: Maintain Zod schemas in `validation/` folders on the frontend and match them with Mongoose schemas.
- **Surgical Edits**: When fixing bugs, touch only the affected logic.

### ❌ Don't
- **No Inline Styles**: Use Tailwind classes or CSS variables defined in `index.css`.
- **No Direct API Calls**: Never call `axios` or `api.js` directly from a `.jsx` page; always go through a Feature API or Hook.
- **No Hardcoded Values**: Use `constants/` for roles, status strings, and configuration.
- **No Simulated Data**: Do not add new `localStorage` logic; all new features must be designed for the MongoDB backend.

---

## Strategic Pre-Work Considerations
1.  **Dependency Check**: Before adding a library, check `package.json` to see if a similar utility already exists.
2.  **Schema Alignment**: Before building a form, verify the backend Model field names to ensure 1:1 mapping.
3.  **Responsive First**: Ensure the `AppSidebar` and POS layout are usable on tablets (use `use-mobile.jsx`).
4.  **Audit Trail**: Every data-modifying action (POST/PATCH/DELETE) should be planned with an accompanying Activity Log entry.
5.  **State Management**: Use TanStack Query for server state; use `useState`/`useReducer` only for UI-only state (like modal toggles).

