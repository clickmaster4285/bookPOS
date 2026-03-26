import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from '@/components/layout/Layout';

// Auth Pages
import Login from '@/pages/auth/Login';

// Dashboard
import Dashboard from '@/pages/dashboard/Dashboard';

// Product Pages
import Products from '@/pages/product/Products';
import ProductForm from '@/pages/product/ProductForm';
import ProductDetails from '@/pages/product/ProductDetails';
import Inventory from '@/pages/product/Inventory';
import PriceHistory from '@/pages/product/PriceHistory';
import Variants from '@/pages/product/Variants';

// Customer Pages
import Customers from '@/pages/customer/Customers';
import CustomerForm from '@/pages/customer/CustomerForm';

// Employee Pages
import Employees from '@/pages/employee/Employees';
import EmployeeForm from '@/pages/employee/EmployeeForm';

// Sale Pages
import POS from '@/pages/sale/POS';
import Sales from '@/pages/sale/Sales';

// Return Pages
import Returns from '@/pages/return/Returns';

// Purchase Pages
import Purchases from '@/pages/purchase/Purchases';
import PurchaseForm from '@/pages/purchase/PurchaseForm';

// Bundle Pages
import Bundles from '@/pages/bundle/Bundles';
import BundleForm from '@/pages/bundle/BundleForm';

// Other Pages
import Categories from '@/pages/category/Categories';
import Brands from '@/pages/brand/Brands';
import Discounts from '@/pages/discount/Discounts';
import Suppliers from '@/pages/supplier/Suppliers';
import ActivityLogs from '@/pages/activityLog/ActivityLogs';
import Reports from '@/pages/report/Reports';
import Settings from '@/pages/settings/Settings';
import Landing from '@/pages/Landing';
import NotFound from '@/pages/NotFound';

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />

      {/* Private Routes (Wrapped in Layout) */}
      <Route path="/dashboard" element={<Layout><Dashboard /></Layout>} />

      {/* Product Module */}
      <Route path="/products" element={<Layout><Products /></Layout>} />
      <Route path="/products/new" element={<Layout><ProductForm /></Layout>} />
      <Route path="/products/:id" element={<Layout><ProductDetails /></Layout>} />
      <Route path="/inventory" element={<Layout><Inventory /></Layout>} />
      <Route path="/price-history" element={<Layout><PriceHistory /></Layout>} />
      <Route path="/variants" element={<Layout><Variants /></Layout>} />

      {/* Customer Module */}
      <Route path="/customers" element={<Layout><Customers /></Layout>} />
      <Route path="/customers/new" element={<Layout><CustomerForm /></Layout>} />

      {/* Employee Module */}
      <Route path="/employees" element={<Layout><Employees /></Layout>} />
      <Route path="/employees/new" element={<Layout><EmployeeForm /></Layout>} />

      {/* Sale Module */}
      <Route path="/pos" element={<Layout><POS /></Layout>} />
      <Route path="/sales" element={<Layout><Sales /></Layout>} />

      {/* Return Module */}
      <Route path="/returns" element={<Layout><Returns /></Layout>} />

      {/* Purchase Module */}
      <Route path="/purchases" element={<Layout><Purchases /></Layout>} />
      <Route path="/purchases/new" element={<Layout><PurchaseForm /></Layout>} />

      {/* Bundle Module */}
      <Route path="/bundles" element={<Layout><Bundles /></Layout>} />
      <Route path="/bundles/new" element={<Layout><BundleForm /></Layout>} />

      {/* Utilities/Other */}
      <Route path="/categories" element={<Layout><Categories /></Layout>} />
      <Route path="/brands" element={<Layout><Brands /></Layout>} />
      <Route path="/discounts" element={<Layout><Discounts /></Layout>} />
      <Route path="/suppliers" element={<Layout><Suppliers /></Layout>} />
      <Route path="/activity-logs" element={<Layout><ActivityLogs /></Layout>} />
      <Route path="/reports" element={<Layout><Reports /></Layout>} />
      <Route path="/settings" element={<Layout><Settings /></Layout>} />

      {/* Fallback */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;
