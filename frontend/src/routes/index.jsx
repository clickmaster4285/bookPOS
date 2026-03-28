import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import ProtectedRoute from './ProtectedRoute';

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
import EmployeeDetails from '@/pages/employee/EmployeeDetails';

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

      {/* Private Routes (Wrapped in ProtectedRoute and Layout) */}
      <Route 
        path="/dashboard" 
        element={
          <ProtectedRoute>
            <Layout><Dashboard /></Layout>
          </ProtectedRoute>
        } 
      />

      {/* Product Module */}
      <Route path="/products" element={<ProtectedRoute><Layout><Products /></Layout></ProtectedRoute>} />
      <Route path="/products/new" element={<ProtectedRoute><Layout><ProductForm /></Layout></ProtectedRoute>} />
      <Route path="/products/edit/:id" element={<ProtectedRoute><Layout><ProductForm /></Layout></ProtectedRoute>} />
      <Route path="/products/:id" element={<ProtectedRoute><Layout><ProductDetails /></Layout></ProtectedRoute>} />
      <Route path="/inventory" element={<ProtectedRoute><Layout><Inventory /></Layout></ProtectedRoute>} />
      <Route path="/price-history" element={<ProtectedRoute><Layout><PriceHistory /></Layout></ProtectedRoute>} />
      <Route path="/variants" element={<ProtectedRoute><Layout><Variants /></Layout></ProtectedRoute>} />

      {/* Customer Module */}
      <Route path="/customers" element={<ProtectedRoute><Layout><Customers /></Layout></ProtectedRoute>} />
      <Route path="/customers/new" element={<ProtectedRoute><Layout><CustomerForm /></Layout></ProtectedRoute>} />

      {/* Employee Module */}
      <Route path="/employees" element={<ProtectedRoute roles={['admin']}><Layout><Employees /></Layout></ProtectedRoute>} />
      <Route path="/employees/:id" element={<ProtectedRoute roles={['admin']}><Layout><EmployeeDetails /></Layout></ProtectedRoute>} />
      <Route path="/employees/new" element={<ProtectedRoute roles={['admin']}><Layout><EmployeeForm /></Layout></ProtectedRoute>} />
      <Route path="/employees/edit/:id" element={<ProtectedRoute roles={['admin']}><Layout><EmployeeForm /></Layout></ProtectedRoute>} />

      {/* Sale Module */}
      <Route path="/pos" element={<ProtectedRoute><Layout><POS /></Layout></ProtectedRoute>} />
      <Route path="/sales" element={<ProtectedRoute><Layout><Sales /></Layout></ProtectedRoute>} />

      {/* Return Module */}
      <Route path="/returns" element={<ProtectedRoute><Layout><Returns /></Layout></ProtectedRoute>} />

      {/* Purchase Module */}
      <Route path="/purchases" element={<ProtectedRoute><Layout><Purchases /></Layout></ProtectedRoute>} />
      <Route path="/purchases/new" element={<ProtectedRoute><Layout><PurchaseForm /></Layout></ProtectedRoute>} />

      {/* Bundle Module */}
      <Route path="/bundles" element={<ProtectedRoute><Layout><Bundles /></Layout></ProtectedRoute>} />
      <Route path="/bundles/new" element={<ProtectedRoute><Layout><BundleForm /></Layout></ProtectedRoute>} />

      {/* Utilities/Other */}
      <Route path="/categories" element={<ProtectedRoute><Layout><Categories /></Layout></ProtectedRoute>} />
      <Route path="/brands" element={<ProtectedRoute><Layout><Brands /></Layout></ProtectedRoute>} />
      <Route path="/discounts" element={<ProtectedRoute><Layout><Discounts /></Layout></ProtectedRoute>} />
      <Route path="/suppliers" element={<ProtectedRoute><Layout><Suppliers /></Layout></ProtectedRoute>} />
      <Route path="/activity-logs" element={<ProtectedRoute roles={['admin', 'manager']}><Layout><ActivityLogs /></Layout></ProtectedRoute>} />
      <Route path="/reports" element={<ProtectedRoute roles={['admin', 'manager']}><Layout><Reports /></Layout></ProtectedRoute>} />
      <Route path="/settings" element={<ProtectedRoute roles={['admin']}><Layout><Settings /></Layout></ProtectedRoute>} />

      {/* Fallback */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;
