# Project Overview: BookStore POS

A comprehensive Point of Sale (POS) system designed for bookstores and stationery shops. The system manages inventory, sales, customers, suppliers, discounts, and employee roles with detailed activity logging.

## Tech Stack
- **Frontend**: React 18 (TypeScript)
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui (based on Radix UI)
- **Icons**: Lucide React
- **Data Persistence**: `localStorage` (simulated backend via `src/lib/storage.ts`)
- **State Management**: React Hooks (useState, useEffect, useContext) and TanStack Query
- **Routing**: React Router DOM v6
- **Forms**: React Hook Form with Zod validation

## Directory Structure
```text
C:\Users\PC-24\Desktop\bookPOS\
├── src/
│   ├── components/       # Reusable UI components (Layout, Sidebar, Modals, etc.)
│   │   ├── ui/           # shadcn/ui primitive components
│   │   └── modals/       # Feature-specific modals (Discount, Supplier, Variant, etc.)
│   ├── hooks/            # Custom React hooks (use-toast, use-mobile)
│   ├── lib/              # Core business logic and utilities
│   │   ├── activityLog.ts # Activity tracking engine
│   │   ├── billing.ts    # Calculation engine for sales and taxes
│   │   ├── seedData.ts   # Data models, interfaces, and initial state
│   │   ├── storage.ts    # LocalStorage wrapper for CRUD operations
│   │   └── utils.ts      # Tailwind class merger and formatting helpers
│   ├── pages/            # Application views
│   │   ├── Landing.tsx   # Public-facing landing page with hero slider
│   │   ├── Login.tsx     # Animated login screen with mock credentials
│   │   ├── Index.tsx     # Dashboard home
│   │   ├── POS.tsx       # Point of Sale interface
│   │   └── ...           # Other management pages
│   ├── App.tsx           # Root component and route definitions
│   └── main.tsx          # Application entry point
├── public/               # Static assets
├── tailwind.config.ts    # Tailwind CSS configuration
└── tsconfig.json         # TypeScript configuration
```

## Data Models (src/lib/seedData.ts)

### Product
```typescript
interface Product {
  id: number;
  name: string;
  category: string;
  stock: number;
  minLevel: number;
  maxLevel?: number;
  reorderPoint?: number;
  buyPrice: number;
  sellPrice: number;
  supplier: string;
  status: string; // Active, Low Stock, Out of Stock
  image: string | null;
  barcode?: string;
  description?: string;
  tax?: number;
  taxIncluded?: boolean;
  author?: string;
  publisher?: string;
  isbn?: string;
  edition?: string;
  genre?: string;
  language?: string;
  variants?: Variant[];
  priceHistory?: PriceHistoryEntry[];
  defaultDiscountId?: number;
}
```

### Sale
```typescript
interface Sale {
  id: string; // S-001 format
  date: string;
  customer: string;
  customerPhone?: string;
  items: SaleItem[];
  itemCount: number;
  subtotal: number;
  tax: number;
  discount: number;
  couponCode?: string;
  total: number;
  payment: string; // Cash, Card, Other
  status: string; // Completed, Returned
}
```

### Employee & Permissions
```typescript
interface EmployeePermissions {
  maxDiscountPercent: number;
  canAddItem: boolean;
  canRemoveItem: boolean;
  canApplyCoupon: boolean;
  canEditPrice: boolean;
  canAdjustStock: boolean;
  canViewReports: boolean;
}

interface Employee {
  id: number;
  name: string;
  email: string;
  role: string; // admin, manager, cashier, stock-clerk
  status: string;
  permissions?: EmployeePermissions;
}
```

Other models include: `Supplier`, `Customer`, `ReturnRecord`, `PurchaseOrder`, `Bundle`, `Discount`, and `ActivityLog`.

## API Routes (Simulated)
Data operations are handled via `src/lib/storage.ts` using `localStorage`.
- `getFromStorage<T>(key: string)`: Retrieves all records for a key.
- `saveToStorage<T>(key: string, data: T[])`: Overwrites all records for a key.
- `addToStorage<T>(key: string, item: T)`: Appends a new record.
- `updateInStorage<T>(key: string, id: any, updates: Partial<T>)`: Updates a record by ID.
- `deleteFromStorage<T>(key: string, id: any)`: Removes a record by ID.

## State Management
- **Local State**: Used extensively within pages (e.g., `POS.tsx`) for cart management and UI toggles.
- **Persistence**: Managed by the `storage.ts` library, ensuring data survives page reloads.
- **React Query**: Used for data synchronization where complex fetching or caching might be needed (though primarily local-driven).

## Business Logic

### Billing Calculations (src/lib/billing.ts)
- **Subtotal**: Sum of (item price × quantity).
- **Product Discounts**: Calculated based on active discount rules (Product-specific, Category-based, or Price Range).
- **Coupon Handling**: Applied to the subtotal after product and cart-level discounts.
- **Tax Engine**: Supports both tax-exclusive (Price + Tax) and tax-inclusive (Price already contains Tax) calculations.
- **Cart-level Discount**: Percentage or fixed amount applied to the entire bill.

### Discount Engine
Discounts can be:
1. `percentage`: Percent off price.
2. `fixed`: Flat amount off price.
3. `buy_x_get_y`: (Implemented in schema, logic applied during cart processing).
4. `product_specific`: Only applies to selected products.
5. `category`: Applies to all products in a category.
6. `price_range`: Applies based on min/max price limits.

### Inventory Adjustments
- Automatically decreases stock on **Sale Completion**.
- Automatically increases stock on **Return Processing**.
- Status updates (`Active` -> `Low Stock` -> `Out of Stock`) based on `minLevel`.

## Activity Tracking (src/lib/activityLog.ts)
- Logs all critical actions across modules: `billing`, `inventory`, `discount`, `product`, `employee`, `return`, `purchase`.
- Captures `userName`, `action`, `details`, and `timestamp`.
- Visible in the **Activity Logs** page for audit purposes.

## Permissions & Roles
Defined in `src/lib/seedData.ts`:
- **Admin**: Full access (100% discount, price editing, stock adjustments, reports).
- **Manager**: High access (50% max discount, can view reports).
- **Cashier**: Restricted (10% max discount, cannot edit prices or adjust stock).
- **Stock-Clerk**: Restricted (No discounts, can only adjust stock).

## Important Notes
- **Data Persistence**: Since `localStorage` is used, data is local to the browser/device. Clearing browser data will reset the system.
- **Concurrency**: The system is designed for single-terminal use. Multiple tabs/windows sharing the same `localStorage` may lead to race conditions if not handled carefully.
- **Receipt Printing**: Generates a clean, monospace, printer-friendly receipt using a temporary window.
