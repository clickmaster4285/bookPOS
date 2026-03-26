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
import Discounts from "./pages/Discounts";
import Employees from "./pages/Employees";
import EmployeeNew from "./pages/EmployeeNew";
import Settings from "./pages/Settings";
import ActivityLogs from "./pages/ActivityLogs";
import NotFound from "./pages/NotFound";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import { useEffect, useState } from "react";
import { initializeSeedData } from "./lib/seedData";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen } from "lucide-react";

const queryClient = new QueryClient();

function SplashScreen() {
   return (
      <motion.div
         initial={{ opacity: 1 }}
         exit={{ opacity: 0 }}
         transition={{ duration: 0.8 }}
         className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-background"
      >
         <motion.div
            animate={{
               scale: [1, 1.1, 1],
               rotate: [0, 5, -5, 0]
            }}
            transition={{ duration: 2, repeat: Infinity }}
            className="bg-primary p-5 rounded-3xl shadow-2xl mb-6"
         >
            <BookOpen className="h-16 w-16 text-primary-foreground" />
         </motion.div>
         <h1 className="text-3xl font-bold tracking-tighter">BookStore<span className="text-primary">POS</span></h1>
         <div className="w-48 h-1 bg-secondary rounded-full mt-8 overflow-hidden">
            <motion.div
               initial={{ x: "-100%" }}
               animate={{ x: "100%" }}
               transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
               className="w-1/2 h-full bg-primary rounded-full"
            />
         </div>
      </motion.div>
   );
}

const App = () => {
   const [isInitializing, setIsInitializing] = useState(true);

   useEffect(() => {
      initializeSeedData();
      // Simulate initial app initialization/loading
      const timer = setTimeout(() => {
         setIsInitializing(false);
      }, 2000);
      return () => clearTimeout(timer);
   }, []);

   return (
      <QueryClientProvider client={queryClient}>
         <TooltipProvider>
            <Toaster />
            <Sonner />
            <AnimatePresence>
               {isInitializing && <SplashScreen />}
            </AnimatePresence>
            {!isInitializing && (
               <BrowserRouter>
                  <Routes>
                     {/* Public Routes */}
                     <Route path="/" element={<Landing />} />
                     <Route path="/login" element={<Login />} />

                     {/* Private Routes (Wrapped in Layout) */}
                     <Route path="/dashboard" element={<Layout><Index /></Layout>} />
                     <Route path="/pos" element={<Layout><POS /></Layout>} />
                     <Route path="/products" element={<Layout><Products /></Layout>} />
                     <Route path="/products/new" element={<Layout><ProductNew /></Layout>} />
                     <Route path="/products/:id" element={<Layout><ProductDetails /></Layout>} />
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
                     <Route path="/discounts" element={<Layout><Discounts /></Layout>} />
                     <Route path="/employees" element={<Layout><Employees /></Layout>} />
                     <Route path="/employees/new" element={<Layout><EmployeeNew /></Layout>} />
                     <Route path="/activity-logs" element={<Layout><ActivityLogs /></Layout>} />
                     <Route path="/settings" element={<Layout><Settings /></Layout>} />

                     {/* Redirect any unknown route to landing for now */}
                     <Route path="*" element={<NotFound />} />
                  </Routes>
               </BrowserRouter>
            )}
         </TooltipProvider>
      </QueryClientProvider>
   );
};

export default App;
