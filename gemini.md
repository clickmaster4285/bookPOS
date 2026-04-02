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
- **Styling**: Tailwind CSS (v4.X)
- **UI Components**: shadcn/ui (Radix UI primitives)
- **State Management**: React Hooks & TanStack Query (v5)
- **Routing**: React Router DOM (v7)

---

## 📊 Current Implementation Status (April 2026)

### ✅ Fully Implemented Modules (Backend + Frontend + API Integration)

| Module | Backend API | Frontend UI | API Integration | Notes |
|--------|-------------|-------------|-----------------|-------|
| **Auth** | ✅ | ✅ | ✅ | JWT login, protected routes, role-based access |
| **Categories** | ✅ | ✅ | ✅ | Full CRUD, auto-generated codes, soft delete |
| **Brands** | ✅ | ✅ | ✅ | Full CRUD with image upload (Multer) |
| **Products** | ✅ | ✅ | ✅ | Full CRUD with variants, multi-image, fuzzy search |
| **Customers** | ✅ | ✅ | ✅ | Full CRUD, loyalty points, customer groups |
| **Suppliers** | ✅ | ✅ | ✅ | Full CRUD, auto-generated codes |
| **Employees/Users** | ✅ | ✅ | ✅ | Full CRUD with RBAC, permissions, employment details |
| **Sales/POS** | ✅ | ✅ | ✅ | Create sales, history, cancel, stock deduction |
| **Sale Returns** | ✅ | ✅ | ✅ | Process returns/exchanges, stock reversal |
| **Discounts** | ✅ | ✅ | ✅ | Multiple types (BOGO, coupon, mix & match), auto-apply |
| **Bundles** | ✅ | ✅ | ✅ | Full CRUD with bundle items |
| **Settings** | ✅ | ✅ | ✅ | Company info, receipt config, profile updates |

### ⚠️ Partially Implemented Modules

| Module | Backend | Frontend | Status | What's Missing |
|--------|---------|----------|--------|----------------|
| **Dashboard** | ✅ Complete | ✅ Complete | Real API integrated | None - Fully implemented |

### ❌ Frontend Only (Backend Missing)

| Module | Backend | Frontend | Status | What's Needed |
|--------|---------|----------|--------|---------------|
| **Reports** | ❌ Missing | ✅ | Mock data | `/api/reports/sales-summary`, `/api/reports/top-products` endpoints |
| **Activity Logs** | ❌ Missing | ✅ | Mock data | Model, controller, routes, middleware logging |

---

## 🏗️ Architecture Patterns

### Backend Structure (All Modules)
```
models/       → Mongoose schemas with soft delete support
controllers/  → Business logic with errorHandler middleware
routes/       → Express routers
validation/   → Joi schemas for request validation
utils/        → Helpers (Counter model, error handlers)
```

**Key Patterns:**
- Auto-generated codes using Counter model (e.g., `CAT-XXX`, `BRD-XXX`, `SALE-YYYYMMDD-XXXX`)
- Soft delete (`isDeleted` flag) on all resources
- Consistent error handling with `errorHandler.js` middleware
- Multer middleware for file uploads → `uploads/` directory

### Frontend Structure
```
src/pages/        → Module components (Categories.jsx, Products.jsx, etc.)
src/features/     → API integration layers (*.api.js with axios)
src/hooks/        → Custom TanStack Query hooks (useGetAllX, useCreateX)
src/routes/       → Centralized routing with ProtectedRoute wrapper
src/lib/utils.js  → Helper functions (getImageUrl, etc.)
```

**Key Patterns:**
- TanStack Query (React Query) for all API calls with query keys
- Optimistic UI for simple deletions
- Debouncing (500ms) on search inputs
- Toast notifications with `sonner`
- `getImageUrl()` helper for image paths

### Security
- JWT authentication with HttpOnly cookies
- Role-based access control (RBAC): `admin`, `manager`, `cashier`, `general_staff`
- Protected routes with role requirements
- Password hashing with bcrypt
- Auto-redirect on 401/403

---

## 🖼️ Image Upload & Fetch System

### Backend (Multer + Static Files)
- Images uploaded via Multer middleware to `uploads/` directory
- Backend serves static files at `/api/uploads` (configured in `server.js`)
- Image paths stored in DB as: `uploads/brands/filename.ext`

### Frontend (Image Display)
Use the `getImageUrl(path)` helper from `@/lib/utils.js`:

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

## 🎯 Next Steps (Priority Order)

### Priority 1: Activity Logs Backend (HIGH)
**Goal:** Implement full backend support for activity logging.

**Tasks:**
1. Create `backend/models/activityLog.model.js`
   - Fields: `user`, `action`, `module`, `details`, `timestamp`, `ipAddress`
2. Create `backend/controllers/activityLog.controller.js`
   - `GET /api/activity-logs` with pagination and filtering
3. Create `backend/routes/activityLog.routes.js`
4. Add logging middleware to track all POST/PUT/DELETE actions
5. Update frontend `ActivityLogs.jsx` to use real API instead of localStorage

**Files to create:**
- `backend/models/activityLog.model.js`
- `backend/controllers/activityLog.controller.js`
- `backend/routes/activityLog.routes.js`

**Files to update:**
- `backend/server.js` (add middleware)
- `frontend/src/pages/ActivityLogs.jsx` (switch from mock to API)
- `frontend/src/features/activityLog.api.js` (create if missing)

---

### Priority 2: Reports Backend (HIGH)
**Goal:** Implement analytics and reporting API endpoints.

**Tasks:**
1. Create `backend/controllers/report.controller.js`
   - `GET /api/reports/sales-summary` (daily/weekly/monthly)
   - `GET /api/reports/top-products` (by quantity, revenue)
   - `GET /api/reports/category-performance`
   - `GET /api/reports/revenue-trend` (with date range)
2. Create `backend/routes/report.routes.js`
3. Implement aggregation pipelines for analytics
4. Update frontend `Reports.jsx` to use real API

**Files to create:**
- `backend/controllers/report.controller.js`
- `backend/routes/report.routes.js`

**Files to update:**
- `frontend/src/pages/Reports.jsx` (switch from mock to API)
- `frontend/src/features/report.api.js` (create if missing)

---

### Priority 3: Dashboard Real Data Integration (MEDIUM)
**Goal:** Replace localStorage mock data with real API calls.

**Tasks:**
1. Extend `backend/controllers/product.controller.js` or create `dashboard.controller.js`
   - `GET /api/dashboard/stats` (revenue, sales count, units, profit)
   - `GET /api/dashboard/revenue-trend`
   - `GET /api/dashboard/top-products`
2. Update frontend `Dashboard.jsx` to use TanStack Query hooks
3. Remove localStorage dependency for dashboard data

**Files to update:**
- `backend/controllers/dashboard.controller.js` (create or extend existing)
- `frontend/src/pages/Dashboard.jsx` (replace mock with hooks)
- `frontend/src/features/dashboard.api.js` (create if missing)

---

### Priority 4: Purchases & Restocking Module (LOW)
**Goal:** Implement purchase order and restocking workflow (mentioned in original roadmap).

**Tasks:**
1. Create `backend/models/purchase.model.js`
2. Create `backend/controllers/purchase.controller.js`
   - `GET/POST /api/purchases`
   - Stock incrementation upon "Received" status
3. Create frontend `Purchases.jsx` and `PurchaseForm.jsx`
4. Integrate with Products module for stock updates

**Files to create:**
- `backend/models/purchase.model.js`
- `backend/controllers/purchase.controller.js`
- `backend/routes/purchase.routes.js`
- `frontend/src/pages/Purchases.jsx`
- `frontend/src/pages/PurchaseForm.jsx`
- `frontend/src/features/purchase.api.js`

---

## 📋 Integration Checklist per Module

For every module integration, follow these 5 steps:

1. **Schema Alignment**: Ensure `frontend/validation/*.js` (Zod) matches `backend/models/*.js` (Mongoose)
2. **API Layer**: Update/Create the feature file in `src/features/` using `axios`
3. **Custom Hook**: Implement/Update the `useFeatureHook.js` with TanStack Query
4. **UI Switch**: Replace Mock Data with the new Hook
5. **Audit**: Ensure a log entry is created for every Write action (POST/PUT/DELETE)

---

## Operational Guidelines

### ✅ Do
- Use **Optimistic UI** for simple deletions
- Use **Debouncing** (500ms) on all Search inputs
- Keep **Modals for short forms** (Categories, Brands, Stock Adjust)
- Keep **Full Pages for long forms** (Product, Purchase, Customer)
- Use `getImageUrl()` for all image displays in frontend
- Handle image load errors gracefully with `onError` fallback
- Invalidate TanStack Query cache after mutations

### ❌ Don't
- Never hardcode the Backend URL; use `VITE_BACKEND_URL`
- Do not store raw sensitive info in `activityLog` details
- Avoid circular navigation; use the Sidebar for main module switching
- Don't use `VITE_API_URL` - it's outdated, use `VITE_BACKEND_URL`
- Don't skip error boundaries on async operations

---

## 📈 Project Completion Status

**Overall Progress: ~88% Complete**

- ✅ **Core Modules**: 12/12 fully implemented (Auth, Categories, Brands, Products, Customers, Suppliers, Employees, Sales, Returns, Discounts, Bundles, Settings)
- ✅ **Dashboard**: Fully implemented with real API (stats, trends, categories, top products, low stock alerts)
- ❌ **Monitoring**: Activity Logs needs backend implementation
- ❌ **Reports**: Reports page needs backend API

**Remaining Work:**
1. Activity Logs Backend (4-6 hours)
2. Reports Backend (6-8 hours)
3. Optional: Purchases/Restocking module (8-10 hours)

---

*Last Updated: April 2, 2026*
