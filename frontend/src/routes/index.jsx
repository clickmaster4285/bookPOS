import { Routes, Route } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import Layout from '@/components/layout/Layout';
import ProtectedRoute from './ProtectedRoute';
import Loading from '@/components/loading';

// Lazy load all route components for better performance
// Public Routes
const Login = lazy(() => import('@/pages/auth/Login'));
const Landing = lazy(() => import('@/pages/Landing'));

// Dashboard
const Dashboard = lazy(() => import('@/pages/dashboard/Dashboard'));

// Product Module
const Products = lazy(() => import('@/pages/product/Products'));
const ProductForm = lazy(() => import('@/pages/product/ProductForm'));
const ProductDetails = lazy(() => import('@/pages/product/ProductDetails'));

// Customer Module
const Customers = lazy(() => import('@/pages/customer/Customers'));
const CustomerForm = lazy(() => import('@/pages/customer/CustomerForm'));
const CustomerDetails = lazy(() => import('@/pages/customer/CustomerDetails'));

// Employee Module
const Employees = lazy(() => import('@/pages/employee/Employees'));
const EmployeeForm = lazy(() => import('@/pages/employee/EmployeeForm'));
const EmployeeDetails = lazy(() => import('@/pages/employee/EmployeeDetails'));

// Sale Module
const POS = lazy(() => import('@/pages/sale/POS'));
const Sales = lazy(() => import('@/pages/sale/Sales'));

// Return Module
const Returns = lazy(() => import('@/pages/return/Returns'));

// Bundle Module
const Bundles = lazy(() => import('@/pages/bundle/Bundles'));
const BundleForm = lazy(() => import('@/pages/bundle/BundleForm'));

// Utility Modules
const Categories = lazy(() => import('@/pages/category/Categories'));
const Brands = lazy(() => import('@/pages/brand/Brands'));
const Discounts = lazy(() => import('@/pages/discount/Discounts'));
const Suppliers = lazy(() => import('@/pages/supplier/Suppliers'));
const ActivityLogs = lazy(() => import('@/pages/activityLog/ActivityLogs'));
const Reports = lazy(() => import('@/pages/report/Reports'));
const Settings = lazy(() => import('@/pages/settings/Settings'));

// Fallback
const NotFound = lazy(() => import('@/pages/NotFound'));

const AppRoutes = () => {
  return (
    <Suspense fallback={<Loading />}>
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

        {/* Customer Module */}
        <Route path="/customers" element={<ProtectedRoute><Layout><Customers /></Layout></ProtectedRoute>} />
        <Route path="/customers/new" element={<ProtectedRoute><Layout><CustomerForm /></Layout></ProtectedRoute>} />
        <Route path="/customers/edit/:id" element={<ProtectedRoute><Layout><CustomerForm /></Layout></ProtectedRoute>} />
        <Route path="/customers/:id" element={<ProtectedRoute><Layout><CustomerDetails /></Layout></ProtectedRoute>} />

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

        {/* Bundle Module */}
        <Route path="/bundles" element={<ProtectedRoute><Layout><Bundles /></Layout></ProtectedRoute>} />
        <Route path="/bundles/new" element={<ProtectedRoute><Layout><BundleForm /></Layout></ProtectedRoute>} />
        <Route path="/bundles/edit/:id" element={<ProtectedRoute><Layout><BundleForm /></Layout></ProtectedRoute>} />

        {/* Utility/Other */}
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
    </Suspense>
  );
};

export default AppRoutes;
