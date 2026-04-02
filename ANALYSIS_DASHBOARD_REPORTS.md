# Dashboard & Reports Analysis - BookPOS System

**Analysis Date:** April 2, 2026  
**Status:** Comprehensive data audit for Dashboard & Reports implementation

---

## 1. Current State Analysis

### 1.1 Frontend Dashboard (`/frontend/src/pages/dashboard/Dashboard.jsx`)

**Current Implementation:**
- ✅ UI Components: Stats tiles, Revenue Trend chart, Category Mix pie chart, Top Products table
- ❌ **Data Source:** Uses `localStorage` mock data instead of real API
- ❌ **Charts:** Hardcoded `inventoryData` for category mix
- ❌ **Metrics:** Calculated from seeded mock data

**What it displays (from mock):**
| Metric | Source | Status |
|--------|--------|--------|
| Total Revenue | `sales.reduce()` on mock data | ❌ Mock |
| Total Sales | `sales.length` on mock data | ❌ Mock |
| Units Sold | `sales.reduce()` on mock data | ❌ Mock |
| Profit | Revenue - Cost calculation | ❌ Mock |
| Revenue Trend | Monthly aggregation of mock sales | ❌ Mock |
| Category Mix | Hardcoded `inventoryData` array | ❌ Mock |
| Top Products | Aggregated from mock sales | ❌ Mock |

---

### 1.2 Frontend Reports (`/frontend/src/pages/report/Reports.jsx`)

**Current Implementation:**
- ✅ UI Components: Revenue line chart, Category pie chart
- ❌ **Data Source:** Completely hardcoded mock data
- ❌ **Date Range:** Fixed "Last 7 Days" with static data

**Current Mock Data:**
```javascript
// Revenue - hardcoded
const revenueData = [
  { day: "Mar 8", revenue: 1200 }, 
  { day: "Mar 9", revenue: 1800 }, 
  // ... static data
];

// Category - hardcoded
const categoryData = [
  { name: "Books", value: 45 }, 
  { name: "Notebooks", value: 25 },
  // ... static data
];
```

---

## 2. Available Backend Data Sources

### 2.1 Sales Data (✅ Available)

**Endpoint:** `GET /api/sales/history`  
**Controller:** `backend/controllers/sale.controller.js`

**Query Parameters:**
- `search` - Filter by bill number, customer name, phone
- `startDate` - Date range start (YYYY-MM-DD)
- `endDate` - Date range end (YYYY-MM-DD)
- `page` - Pagination page (default: 1)
- `limit` - Items per page (default: 10)

**Response Structure:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "...",
      "billNumber": "SALE-20260402-0001",
      "items": [
        {
          "product": "ObjectId",
          "variantId": "ObjectId",
          "productName": "Product Name",
          "quantity": 2,
          "originalUnitPrice": 100,
          "discountPercent": 5,
          "unitPrice": 95,
          "taxRate": 0,
          "taxAmount": 0,
          "subtotal": 190
        }
      ],
      "subtotal": 190,
      "totalTax": 0,
      "totalAmount": 190,
      "globalDiscountPercent": 0,
      "globalDiscountAmount": 0,
      "finalAmount": 190,
      "paymentMethod": "CASH",
      "cashier": { "_id": "...", "firstName": "John" },
      "customer": { "_id": "...", "firstName": "Jane" },
      "status": "COMPLETED",
      "createdAt": "2026-04-02T10:30:00Z"
    }
  ],
  "stats": {
    "totalCollection": 50000,
    "totalSales": 150,
    "totalItems": 450,
    "totalTax": 2500,
    "totalDiscount": 1200
  },
  "pagination": {
    "total": 150,
    "page": 1,
    "limit": 10,
    "totalPages": 15
  }
}
```

**✅ Already Aggregated Stats:**
The endpoint already returns aggregated stats in the response:
- `totalCollection` - Sum of all `finalAmount`
- `totalSales` - Count of sales
- `totalItems` - Sum of all item quantities
- `totalTax` - Sum of all taxes
- `totalDiscount` - Sum of all discounts

---

### 2.2 Product Stats (✅ Available)

**Endpoint:** `GET /api/products/stats`  
**Controller:** `backend/controllers/product.controller.js`

**Response:**
```json
{
  "success": true,
  "data": {
    "totalProducts": 250,
    "categoryStats": [
      { "_id": "ObjectId", "name": "Fiction", "count": 45 },
      { "_id": "ObjectId", "name": "Textbooks", "count": 30 }
    ],
    "brandStats": [
      { "_id": "ObjectId", "name": "Penguin", "count": 25 }
    ]
  }
}
```

---

### 2.3 Product Model Data (✅ Available)

**Available Fields for Analytics:**
```javascript
// From product.model.js
{
  productName: String,
  category: ObjectId → Category,
  brand: ObjectId → Brand,
  unit: 'PIECE' | 'KG' | 'GRAM' | 'LITER' | 'ML' | 'PACK' | 'DOZEN',
  taxRate: Number,
  totalStock: Number,
  lastRestocked: Date,
  variants: [{
    sku: String,
    attributes: [{ key, value }],
    stock: Number,
    stockHistory: [{
      change: Number,
      type: 'RESTOCK' | 'SALE' | 'RETURN' | 'ADJUSTMENT',
      reason: String,
      date: Date,
      performedBy: User
    }],
    priceHistory: [{
      buyingPrice: Number,
      sellingPrice: Number,
      changedBy: User
    }],
    minStockLevel: Number,
    maxStockLevel: Number
  }]
}
```

---

### 2.4 Sale Model Data (✅ Available)

**Available Fields for Analytics:**
```javascript
// From sale.model.js
{
  billNumber: String,
  items: [{
    product: ObjectId → Product,
    variantId: ObjectId,
    productName: String,
    quantity: Number,
    originalUnitPrice: Number,
    discountPercent: Number,
    discountAmount: Number,
    unitPrice: Number,
    taxRate: Number,
    taxAmount: Number,
    subtotal: Number
  }],
  subtotal: Number,
  totalTax: Number,
  totalAmount: Number,
  globalDiscountPercent: Number,
  globalDiscountAmount: Number,
  finalAmount: Number,
  paymentMethod: 'CASH' | 'CARD' | 'ONLINE_TRANSFER' | 'OTHER',
  cashier: ObjectId → User,
  customer: ObjectId → Customer,
  customerName: String,
  customerPhone: String,
  status: 'COMPLETED' | 'CANCELLED' | 'REFUNDED',
  amountReceived: Number,
  changeAmount: Number,
  createdAt: Date,
  updatedAt: Date
}
```

---

### 2.5 Customer Model Data (✅ Available)

**Endpoint:** `GET /api/customers`  
**Available Analytics Fields:**
```javascript
{
  customerId: String,
  loyaltyCardNumber: String,
  firstName: String,
  lastName: String,
  phonePrimary: String,
  email: String,
  customerGroup: 'Regular' | 'Silver' | 'Gold' | 'Platinum' | 'Staff',
  loyaltyPoints: Number,
  redeemedPoints: Number,
  totalSpent: Number,      // ← Cached for analytics
  totalOrders: Number,     // ← Cached for analytics
  lastVisitDate: Date,
  isActive: Boolean
}
```

---

### 2.6 User/Employee Model Data (✅ Available)

**Available for Cashier Performance:**
```javascript
{
  userId: String,
  firstName: String,
  lastName: String,
  role: 'admin' | 'manager' | 'cashier' | 'general_staff',
  transactionLimits: {
    maxDiscountPercent: Number,
    maxVoidAmount: Number
  },
  permissions: {
    canAddItem: Boolean,
    canRemoveItem: Boolean,
    canApplyCoupon: Boolean,
    canViewReports: Boolean
  },
  employment: {
    designation: String,
    department: String,
    status: 'ACTIVE' | 'INACTIVE' | 'ON_LEAVE' | 'TERMINATED'
  },
  lastLogin: Date
}
```

---

## 3. What CAN Be Calculated (Data Availability Matrix)

### 3.1 Dashboard Metrics

| Metric | Data Source | Calculation Method | Status |
|--------|-------------|-------------------|--------|
| **Total Revenue (Today)** | `Sale.aggregate()` | `{$sum: "$finalAmount"}` with date filter | ✅ Ready |
| **Total Sales Count** | `Sale.countDocuments()` | Count with date filter | ✅ Ready |
| **Total Items Sold** | `Sale.aggregate()` | `{$sum: {$sum: "$items.quantity"}}` | ✅ Ready |
| **Profit** | Product + Sale | `(sellingPrice - buyingPrice) * quantity` | ⚠️ Needs price history |
| **Revenue Trend (7 days)** | `Sale.aggregate()` | Group by date, sum finalAmount | ✅ Ready |
| **Category Performance** | Sale + Product | Join & group by category | ✅ Ready |
| **Top Products** | Sale.aggregate() | Group by product, sort by quantity | ✅ Ready |
| **Payment Method Breakdown** | Sale.aggregate() | Group by paymentMethod | ✅ Ready |
| **Low Stock Alerts** | Product.find() | Filter where stock <= minStockLevel | ✅ Ready |

---

### 3.2 Reports Metrics

| Report Type | Metric | Data Source | Calculation | Status |
|-------------|--------|-------------|-------------|--------|
| **Sales Report** | Daily Sales Summary | Sale | Group by date | ✅ Ready |
| | Hourly Sales Heatmap | Sale | Group by hour | ✅ Ready |
| | Sales by Cashier | Sale + User | Group by cashier | ✅ Ready |
| | Sales by Payment Method | Sale | Group by paymentMethod | ✅ Ready |
| | Cancelled vs Completed | Sale | Group by status | ✅ Ready |
| **Product Report** | Top 10 Products by Revenue | Sale + Product | Aggregate & sort | ✅ Ready |
| | Top 10 Products by Quantity | Sale + Product | Aggregate & sort | ✅ Ready |
| | Category-wise Sales | Sale + Category | Join & group | ✅ Ready |
| | Brand-wise Sales | Sale + Brand | Join & group | ✅ Ready |
| | Slow Moving Products | Product - Sale | Find products with no recent sales | ✅ Ready |
| | Out of Stock Products | Product | Filter stock = 0 | ✅ Ready |
| | Low Stock Products | Product | Filter stock <= minStockLevel | ✅ Ready |
| **Customer Report** | Top Customers by Spending | Customer | Sort by totalSpent | ✅ Ready |
| | New Customers (Period) | Customer | Filter by createdAt | ✅ Ready |
| | Customer Group Distribution | Customer | Group by customerGroup | ✅ Ready |
| | Customers with Low Loyalty | Customer | Filter loyaltyPoints | ✅ Ready |
| **Inventory Report** | Stock Value | Product | `sum(buyingPrice * stock)` | ⚠️ Needs aggregation |
| | Stock Movement Summary | Product.stockHistory | Aggregate by type | ✅ Ready |
| | Restock Frequency | Product | Analyze lastRestocked | ✅ Ready |
| **Employee Report** | Sales by Cashier | Sale + User | Group by cashier | ✅ Ready |
| | Discount Given by Cashier | Sale + User | Sum globalDiscountAmount | ✅ Ready |
| | Transactions per Cashier | Sale + User | Count by cashier | ✅ Ready |

---

## 4. Missing Backend Endpoints

### 4.1 High Priority (Dashboard & Reports)

| Endpoint | Purpose | Priority |
|----------|---------|----------|
| `GET /api/reports/dashboard-stats` | Aggregated stats for dashboard tiles | HIGH |
| `GET /api/reports/revenue-trend` | Daily/weekly/monthly revenue data | HIGH |
| `GET /api/reports/top-products` | Top selling products by revenue/quantity | HIGH |
| `GET /api/reports/category-performance` | Sales breakdown by category | HIGH |
| `GET /api/reports/payment-methods` | Payment method distribution | MEDIUM |
| `GET /api/reports/low-stock-alerts` | Products below min stock level | MEDIUM |

### 4.2 Medium Priority (Advanced Reports)

| Endpoint | Purpose | Priority |
|----------|---------|----------|
| `GET /api/reports/sales-by-cashier` | Cashier performance metrics | MEDIUM |
| `GET /api/reports/customer-analytics` | Customer spending, groups, loyalty | MEDIUM |
| `GET /api/reports/stock-movement` | Stock in/out movements summary | MEDIUM |
| `GET /api/reports/profit-margin` | Profit calculations | MEDIUM |
| `GET /api/reports/hourly-sales` | Hourly sales heatmap | LOW |

---

## 5. Recommended Implementation Plan

### Phase 1: Dashboard Real Data Integration (4-6 hours)

**Step 1.1: Create Dashboard Controller**
```
File: backend/controllers/dashboard.controller.js
Functions:
  - getDashboardStats(req, res)     // Stats tiles
  - getRevenueTrend(req, res)       // Line chart data
  - getCategoryPerformance(req, res) // Pie chart data
  - getTopProducts(req, res)        // Top products table
```

**Step 1.2: Create Dashboard Routes**
```
File: backend/routes/dashboard.routes.js
Endpoints:
  GET /api/dashboard/stats          → Stats tiles
  GET /api/dashboard/revenue-trend  → Line chart
  GET /api/dashboard/categories     → Pie chart
  GET /api/dashboard/top-products   → Table
```

**Step 1.3: Create Frontend API Layer**
```
File: frontend/src/features/dashboard.api.js
Hooks:
  - useDashboardStats()
  - useRevenueTrend(dateRange)
  - useCategoryPerformance()
  - useTopProducts(limit)
```

**Step 1.4: Update Dashboard Component**
```
File: frontend/src/pages/dashboard/Dashboard.jsx
Changes:
  - Replace localStorage with API hooks
  - Add date range filter (Today/Week/Month/Year)
  - Add loading states
  - Add error boundaries
```

---

### Phase 2: Reports Backend Implementation (6-8 hours)

**Step 2.1: Create Reports Controller**
```
File: backend/controllers/report.controller.js
Functions:
  - getSalesSummary(req, res)           // Sales report
  - getProductPerformance(req, res)     // Product report
  - getCustomerAnalytics(req, res)      // Customer report
  - getInventoryStatus(req, res)        // Inventory report
  - getCashierPerformance(req, res)     // Employee report
```

**Step 2.2: Create Reports Routes**
```
File: backend/routes/report.routes.js
Endpoints:
  GET /api/reports/sales-summary?startDate=&endDate=
  GET /api/reports/product-performance?type=revenue|quantity
  GET /api/reports/customer-analytics
  GET /api/reports/inventory-status
  GET /api/reports/cashier-performance
```

**Step 2.3: Create Frontend API Layer**
```
File: frontend/src/features/report.api.js
Hooks:
  - useSalesSummary(dateRange)
  - useProductPerformance(type)
  - useCustomerAnalytics()
  - useInventoryStatus()
  - useCashierPerformance()
```

**Step 2.4: Enhance Reports Page**
```
File: frontend/src/pages/report/Reports.jsx
Features:
  - Date range picker
  - Report type tabs (Sales/Product/Customer/Inventory)
  - Export to CSV/PDF
  - Interactive charts with filters
```

---

## 6. Aggregation Pipeline Examples

### 6.1 Revenue Trend (Last 7 Days)
```javascript
const getRevenueTrend = async (req, res) => {
  const { days = 7 } = req.query;
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - parseInt(days));

  const trend = await Sale.aggregate([
    {
      $match: {
        createdAt: { $gte: startDate },
        status: 'COMPLETED'
      }
    },
    {
      $group: {
        _id: {
          $dateToString: { format: "%Y-%m-%d", date: "$createdAt" }
        },
        revenue: { $sum: "$finalAmount" },
        salesCount: { $sum: 1 },
        itemsSold: { $sum: { $sum: "$items.quantity" } }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  res.json({ success: true, data: trend });
};
```

### 6.2 Top Products by Revenue
```javascript
const getTopProducts = async (req, res) => {
  const { limit = 10, type = 'revenue' } = req.query;

  const topProducts = await Sale.aggregate([
    { $match: { status: 'COMPLETED' } },
    { $unwind: "$items" },
    {
      $group: {
        _id: "$items.product",
        productName: { $first: "$items.productName" },
        category: { $first: "$category" },
        totalRevenue: { $sum: "$items.subtotal" },
        totalQuantity: { $sum: "$items.quantity" },
        totalDiscount: { $sum: "$items.discountAmount" }
      }
    },
    { $sort: { [type === 'quantity' ? 'totalQuantity' : 'totalRevenue']: -1 } },
    { $limit: parseInt(limit) },
    {
      $lookup: {
        from: 'categories',
        localField: '_id',
        foreignField: '_id',
        as: 'categoryDetails'
      }
    }
  ]);

  res.json({ success: true, data: topProducts });
};
```

### 6.3 Category Performance
```javascript
const getCategoryPerformance = async (req, res) => {
  const { startDate, endDate } = req.query;

  const matchStage = { status: 'COMPLETED' };
  if (startDate || endDate) {
    matchStage.createdAt = {};
    if (startDate) matchStage.createdAt.$gte = new Date(startDate);
    if (endDate) matchStage.createdAt.$lte = new Date(endDate);
  }

  const performance = await Sale.aggregate([
    { $match: matchStage },
    { $unwind: "$items" },
    {
      $lookup: {
        from: 'products',
        localField: "items.product",
        foreignField: "_id",
        as: "productDetails"
      }
    },
    { $unwind: "$productDetails" },
    {
      $group: {
        _id: "$productDetails.category",
        categoryName: { $first: "$productDetails.category" },
        revenue: { $sum: "$items.subtotal" },
        quantity: { $sum: "$items.quantity" },
        salesCount: { $sum: 1 }
      }
    },
    {
      $lookup: {
        from: 'categories',
        localField: '_id',
        foreignField: '_id',
        as: 'categoryInfo'
      }
    },
    { $unwind: { path: '$categoryInfo', preserveNullAndEmptyArrays: true } },
    {
      $project: {
        name: { $ifNull: ['$categoryInfo.name', '$_id'] },
        revenue: 1,
        quantity: 1,
        salesCount: 1
      }
    },
    { $sort: { revenue: -1 } }
  ]);

  res.json({ success: true, data: performance });
};
```

### 6.4 Payment Method Breakdown
```javascript
const getPaymentMethodStats = async (req, res) => {
  const { startDate, endDate } = req.query;

  const matchStage = { status: 'COMPLETED' };
  if (startDate || endDate) {
    matchStage.createdAt = {};
    if (startDate) matchStage.createdAt.$gte = new Date(startDate);
    if (endDate) matchStage.createdAt.$lte = new Date(endDate);
  }

  const stats = await Sale.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: "$paymentMethod",
        count: { $sum: 1 },
        totalAmount: { $sum: "$finalAmount" },
        avgTransaction: { $avg: "$finalAmount" }
      }
    },
    { $sort: { totalAmount: -1 } }
  ]);

  res.json({ success: true, data: stats });
};
```

### 6.5 Low Stock Alerts
```javascript
const getLowStockAlerts = async (req, res) => {
  const lowStockProducts = await Product.aggregate([
    { $match: { isDeleted: false, isActive: true } },
    { $unwind: "$variants" },
    { $match: { $expr: { $lte: ["$variants.stock", "$variants.minStockLevel"] } } },
    {
      $lookup: {
        from: 'categories',
        localField: 'category',
        foreignField: '_id',
        as: 'categoryInfo'
      }
    },
    { $unwind: { path: '$categoryInfo', preserveNullAndEmptyArrays: true } },
    {
      $project: {
        productName: 1,
        sku: "$variants.sku",
        stock: "$variants.stock",
        minStockLevel: "$variants.minStockLevel",
        categoryName: "$categoryInfo.name",
        shortage: { $subtract: ["$variants.minStockLevel", "$variants.stock"] }
      }
    },
    { $sort: { shortage: -1 } }
  ]);

  res.json({ success: true, data: lowStockProducts });
};
```

---

## 7. Frontend Component Structure Recommendations

### 7.1 Enhanced Dashboard Component
```jsx
// frontend/src/pages/dashboard/Dashboard.jsx

// New state
const [dateRange, setDateRange] = useState({
  type: 'today', // today, week, month, year, custom
  startDate: new Date(),
  endDate: new Date()
});

// New API hooks
const { data: stats, isLoading: statsLoading } = useDashboardStats(dateRange);
const { data: trend, isLoading: trendLoading } = useRevenueTrend(dateRange);
const { data: categories } = useCategoryPerformance(dateRange);
const { data: topProducts } = useTopProducts({ limit: 8, ...dateRange });

// New features to add:
// 1. Date range picker component
// 2. Refresh button
// 3. Export dashboard summary
// 4. Comparison with previous period (e.g., "↑ 12% from last week")
```

### 7.2 Enhanced Reports Page Structure
```jsx
// frontend/src/pages/report/Reports.jsx

// Tab structure
const tabs = [
  { id: 'sales', label: 'Sales Report' },
  { id: 'products', label: 'Products Report' },
  { id: 'customers', label: 'Customers Report' },
  { id: 'inventory', label: 'Inventory Report' },
  { id: 'employees', label: 'Employee Report' }
];

// Each tab should have:
// - Date range filter
// - Export button (CSV/PDF)
// - Interactive charts
// - Data table with sorting
```

---

## 8. Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND                                 │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐ │
│  │  Dashboard  │  │   Reports   │  │      POS (Sales)        │ │
│  │   Page      │  │    Page     │  │                         │ │
│  └──────┬──────┘  └──────┬──────┘  └───────────┬─────────────┘ │
│         │                │                      │                │
│  ┌──────▼────────────────▼──────────────────────▼─────────────┐ │
│  │              React Query Hooks (features/*.api.js)          │ │
│  │  - useDashboardStats()                                      │ │
│  │  - useRevenueTrend()                                        │ │
│  │  - useSalesSummary()                                        │ │
│  │  - useTopProducts()                                         │ │
│  └──────┬────────────────┬──────────────────────┬─────────────┘ │
│         │                │                      │                │
│         ▼                ▼                      ▼                │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │                    API Layer (axios)                         ││
│  └─────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
         │                │                      │
         ▼                ▼                      ▼
┌─────────────────────────────────────────────────────────────────┐
│                         BACKEND                                  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │                    Express Routes                            ││
│  │  GET /api/dashboard/*                                        ││
│  │  GET /api/reports/*                                          ││
│  │  GET /api/sales/*                                            ││
│  └──────┬────────────────┬──────────────────────┬─────────────┘│
│         │                │                      │               │
│  ┌──────▼────────────────▼──────────────────────▼─────────────┐│
│  │                    Controllers                              ││
│  │  - dashboard.controller.js                                  ││
│  │  - report.controller.js                                     ││
│  │  - sale.controller.js                                       ││
│  └──────┬────────────────┬──────────────────────┬─────────────┘│
│         │                │                      │               │
│  ┌──────▼────────────────▼──────────────────────▼─────────────┐│
│  │              MongoDB Aggregation Pipelines                  ││
│  │  - $match (filter by date, status)                          ││
│  │  - $group (aggregate by date/category/product)              ││
│  │  - $lookup (join collections)                               ││
│  │  - $sort, $limit, $project                                  ││
│  └──────┬────────────────┬──────────────────────┬─────────────┘│
│         │                │                      │               │
│         ▼                ▼                      ▼               │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │                      MongoDB                                 ││
│  │  - sales          - products       - customers              ││
│  │  - users          - categories     - brands                 ││
│  └─────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
```

---

## 9. Summary & Next Steps

### Current State
- **Dashboard:** 100% mock data from localStorage
- **Reports:** 100% hardcoded mock data
- **Backend:** Sales API exists with stats aggregation
- **Data Available:** All necessary data exists in MongoDB

### What Needs to Be Built

| Priority | Component | Effort | Dependencies |
|----------|-----------|--------|--------------|
| HIGH | Dashboard Backend API | 4-6 hours | None |
| HIGH | Dashboard Frontend Integration | 2-3 hours | Dashboard API |
| HIGH | Reports Backend API | 6-8 hours | None |
| MEDIUM | Reports Frontend Enhancement | 4-6 hours | Reports API |
| LOW | Advanced Analytics (Profit, Trends) | 4-6 hours | All above |

### Immediate Next Steps

1. **Create `backend/controllers/dashboard.controller.js`** with 4 endpoints
2. **Create `backend/routes/dashboard.routes.js`** and register in server.js
3. **Create `frontend/src/features/dashboard.api.js`** with TanStack Query hooks
4. **Update `frontend/src/pages/dashboard/Dashboard.jsx`** to use real API
5. **Create `backend/controllers/report.controller.js`** with comprehensive reports
6. **Create `backend/routes/report.routes.js`** and register
7. **Create `frontend/src/features/report.api.js`** with hooks
8. **Enhance `frontend/src/pages/report/Reports.jsx`** with tabs and filters

---

**Conclusion:** The BookPOS system has all the necessary data infrastructure in place. The main gap is the lack of dedicated aggregation endpoints for dashboard and reports. With the existing Sale, Product, Customer, and User models, we can build comprehensive analytics with MongoDB aggregation pipelines. Estimated total effort: **20-30 hours** for full implementation.
