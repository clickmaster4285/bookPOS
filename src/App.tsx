import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Layout from "@/components/Layout";
import Index from "./pages/Index";
import POS from "./pages/POS";
import Products from "./pages/Products";
import ProductNew from "./pages/ProductNew";
import ProductDetails from "./pages/ProductDetails";
import Inventory from "./pages/Inventory";
import Customers from "./pages/Customers";
import CustomerNew from "./pages/CustomerNew";
import Sales from "./pages/Sales";
import Returns from "./pages/Returns";
import Reports from "./pages/Reports";
import Suppliers from "./pages/Suppliers";
import Purchases from "./pages/Purchases";
import PurchaseNew from "./pages/PurchaseNew";
import Bundles from "./pages/Bundles";
import BundleNew from "./pages/BundleNew";
import Variants from "./pages/Variants";
import Discounts from "./pages/Discounts";
import Terminals from "./pages/Terminals";
import Employees from "./pages/Employees";
import EmployeeNew from "./pages/EmployeeNew";
import PriceHistory from "./pages/PriceHistory";
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout><Index /></Layout>} />
          <Route path="/pos" element={<Layout><POS /></Layout>} />
          <Route path="/products" element={<Layout><Products /></Layout>} />
          <Route path="/products/new" element={<Layout><ProductNew /></Layout>} />
          <Route path="/products/:id" element={<Layout><ProductDetails /></Layout>} />
          <Route path="/inventory" element={<Layout><Inventory /></Layout>} />
          <Route path="/customers" element={<Layout><Customers /></Layout>} />
          <Route path="/customers/new" element={<Layout><CustomerNew /></Layout>} />
          <Route path="/sales" element={<Layout><Sales /></Layout>} />
          <Route path="/returns" element={<Layout><Returns /></Layout>} />
          <Route path="/reports" element={<Layout><Reports /></Layout>} />
          <Route path="/suppliers" element={<Layout><Suppliers /></Layout>} />
          <Route path="/purchases" element={<Layout><Purchases /></Layout>} />
          <Route path="/purchases/new" element={<Layout><PurchaseNew /></Layout>} />
          <Route path="/bundles" element={<Layout><Bundles /></Layout>} />
          <Route path="/bundles/new" element={<Layout><BundleNew /></Layout>} />
          <Route path="/variants" element={<Layout><Variants /></Layout>} />
          <Route path="/price-history" element={<Layout><PriceHistory /></Layout>} />
          <Route path="/discounts" element={<Layout><Discounts /></Layout>} />
          <Route path="/terminals" element={<Layout><Terminals /></Layout>} />
          <Route path="/employees" element={<Layout><Employees /></Layout>} />
          <Route path="/employees/new" element={<Layout><EmployeeNew /></Layout>} />
          <Route path="/settings" element={<Layout><Settings /></Layout>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
