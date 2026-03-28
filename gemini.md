# Project Overview: BookStore POS

A comprehensive, full-stack Point of Sale (POS) system designed for bookstores and stationery shops. The system manages complex inventory, sales, customers, suppliers, discounts, and employee roles with detailed activity logging.

## Tech Stack

### Backend (Node.js & Express)
- **Runtime**: Node.js
- **Framework**: Express.js (v5)
- **Database**: MongoDB with Mongoose ODM (v9)
- **Authentication**: JWT (JSON Web Tokens) with Role-Based Access Control (RBAC)
- **Security**: Helmet, Express Rate Limit, CORS
- **Validation**: Joi / Custom validation middleware

### Frontend (React & Vite)
- **Framework**: React 19 (JavaScript/JSX)
- **Build Tool**: Vite
- **Styling**: Tailwind CSS (v4.x)
- **UI Components**: shadcn/ui (Radix UI primitives)
- **State Management**: React Hooks & TanStack Query (v5)
- **Routing**: React Router DOM (v7)

---

## Current Architecture & Progress (Updated March 2026)

### 1. Core Layout (COMPLETED)
- Responsive `SidebarProvider` with "Gap Technique" for perfect Navbar alignment.
- Collapsible Sidebar with module-based navigation.
- Sticky Navbar with search and user profile.

### 2. Feature Scaffolding (IN PROGRESS)
- All module folders created in `src/pages`.
- Centralized routing established in `src/routes/index.jsx`.
- **Categories** & **Brands** modules implemented with Mock Data for UI validation.

---

## 🚀 Master Implementation Roadmap (Phase 2 & 3)

This roadmap follows a strict dependency order: **Security -> Personnel -> Metadata -> Inventory -> Sales -> Analytics**.

### Phase 1: Authentication & User Control
*Goal: Secure the app and manage who can use it.*

1.  **Auth Module**
    - **Backend API**: `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout`.
    - **Frontend**: Connect `Login.jsx` to `auth.api.js`. Implement `ProtectedRoute` wrapper in `AppRoutes`.
    - **Fields**: `email`, `password`.
    - **Logic**: Store JWT in HttpOnly cookie; manage user state via `AuthContext`.

2.  **Employee Module (Users)**
    - **Backend API**: `GET/POST /api/users`, `PUT/DELETE /api/users/:id`.
    - **Frontend**: `Employees.jsx` (List), `EmployeeForm.jsx` (Create/Edit).
    - **Fields**: `name`, `email`, `role` (Admin/Manager/Cashier), `status`, `permissions` (Object).
    - **Logic**: Role-based access control (RBAC) for sidebar links.

### Phase 2: Metadata & CRM (The Building Blocks)
*Goal: Define the entities that products and sales rely on.*

3.  **Categories Module**
    - **Backend API**: `GET/POST /api/categories`, `PUT/DELETE /api/categories/:id`.
    - **Frontend**: Transition `Categories.jsx` from Mock to API.
    - **Fields**: `name`, `description`, `status`.

4.  **Brands Module**
    - **Backend API**: `GET/POST /api/brands`, `PUT/DELETE /api/brands/:id`.
    - **Frontend**: Transition `Brands.jsx` from Mock to API.
    - **Fields**: `name`, `origin`, `description`, `status`.

5.  **Suppliers Module**
    - **Backend API**: `GET/POST /api/suppliers`, `PUT/DELETE /api/suppliers/:id`.
    - **Frontend**: `Suppliers.jsx` (List), `SupplierModal.jsx` (Form).
    - **Fields**: `name`, `contactPerson`, `phone`, `email`, `address`, `status`.

6.  **Customers Module**
    - **Backend API**: `GET/POST /api/customers`, `PUT/DELETE /api/customers/:id`.
    - **Frontend**: `Customers.jsx` (List), `CustomerForm.jsx` (Page).
    - **Fields**: `name`, `phone`, `email`, `loyaltyPoints`, `totalSpent`.

### Phase 3: Inventory & Catalog
*Goal: Manage the bookstore's physical assets.*

7.  **Products Module**
    - **Backend API**: `GET/POST /api/products`, `PUT/DELETE /api/products/:id`, `GET /api/products/search`.
    - **Frontend**: `Products.jsx` (Gallery), `ProductForm.jsx` (Multi-tab Page).
    - **Fields**: `name`, `sku`, `isbn`, `author`, `category` (Ref), `brand` (Ref), `buyPrice`, `sellPrice`, `stock`, `minLevel`, `variants` (Array).
    - **Logic**: Barcode generation and Image upload integration.

8.  **Purchases & Restocking**
    - **Backend API**: `GET/POST /api/purchases`.
    - **Frontend**: `Purchases.jsx`, `PurchaseForm.jsx`.
    - **Logic**: Stock incrementation upon "Received" status.

### Phase 4: Point of Sale & Transactions
*Goal: The heart of the business—making sales.*

9.  **Discounts & Coupons**
    - **Backend API**: `GET/POST /api/discounts`.
    - **Frontend**: `Discounts.jsx`, `DiscountModal.jsx`.
    - **Logic**: Rules for `percentage`, `fixed`, and `buy_x_get_y`.

10. **POS Module (Checkout)**
    - **Backend API**: `POST /api/sales` (Transaction), `GET /api/products/pos-search`.
    - **Frontend**: `POS.jsx`.
    - **Logic**: Cart management, dynamic tax calculation, discount application, receipt printing (browser-side).

11. **Returns & Sale History**
    - **Backend API**: `GET /api/sales`, `POST /api/sales/return/:id`.
    - **Frontend**: `Sales.jsx`, `Returns.jsx`.
    - **Logic**: Stock reversal on refund.

### Phase 5: Monitoring & Settings
*Goal: Oversight and configuration.*

12. **Activity Logs**
    - **Backend API**: `GET /api/activity-logs`.
    - **Frontend**: `ActivityLogs.jsx`.
    - **Fields**: `user`, `action`, `module`, `details`, `timestamp`.

13. **Reports & Analytics**
    - **Backend API**: `GET /api/reports/sales-summary`, `GET /api/reports/top-products`.
    - **Frontend**: `Reports.jsx` (Charts).

14. **Settings**
    - **Backend API**: `GET/PUT /api/settings`.
    - **Fields**: `shopName`, `address`, `currency`, `taxRate`.

---

## 🛠️ Integration Checklist per Module

For every module integration, follow these 5 steps:
1.  **Schema Alignment**: Ensure `frontend/validation/*.js` (Zod) matches `backend/models/*.js` (Mongoose).
2.  **API Layer**: Update/Create the feature file in `src/features/` using `axios`.
3.  **Custom Hook**: Implement/Update the `useFeatureHook.js` with TanStack Query.
4.  **UI Switch**: Replace Mock Data with the new Hook.
5.  **Audit**: Ensure a log entry is created for every Write action (POST/PUT/DELETE).

---

## 🖼️ Image Upload & Fetch System

### Backend (Multer + Static Files)
- Images are uploaded via Multer middleware to `uploads/` directory
- Backend serves static files at `/api/uploads` (configured in `server.js`)
- Image paths stored in DB as: `uploads/brands/filename.ext`

### Frontend (Image Display)
- Use the `getImageUrl(path)` helper from `@/lib/utils.js`:

```javascript
import { getImageUrl } from "@/lib/utils";

// Usage in components
<img src={getImageUrl(brand.logo)} alt={brand.name} />
```

**How `getImageUrl` works:**
- If path is already a full URL → returns as-is
- If path is relative (e.g., `uploads/brands/image.jpg`) → prepends `VITE_BACKEND_URL`
- Returns `null` if path is empty/falsy

### Environment Variables
```
# Frontend (.env)
VITE_BACKEND_URL=http://localhost:3000/api
```

---

## Operational Guidelines

### ✅ Do
- Use **Optimistic UI** for simple deletions.
- Use **Debouncing** (500ms) on all Search inputs.
- Keep **Modals for short forms** (Categories, Brands, Stock Adjust).
- Keep **Full Pages for long forms** (Product, Purchase, Customer).
- Use `getImageUrl()` for all image displays in frontend.
- Handle image load errors gracefully with `onError` fallback.

### ❌ Don't
- Never hardcode the Backend URL; use `VITE_BACKEND_URL`.
- Do not store raw sensitive info in `activityLog` details.
- Avoid circular navigation; use the Sidebar for main module switching.
- Don't use `VITE_API_URL` - it's outdated, use `VITE_BACKEND_URL`.
