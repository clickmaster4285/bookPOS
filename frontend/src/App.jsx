import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen } from "lucide-react";
import AppRoutes from "./routes";
import Loading from '@/components/loading';

const queryClient = new QueryClient();

function SplashScreen() {
   return (
      <motion.div
         initial={{ opacity: 1 }}
         exit={{ opacity: 0 }}
         transition={{ duration: 0.8 }}
         className="fixed inset-0 z-9999 flex flex-col items-center justify-center bg-background"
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
      // Simulate initial app initialization/loading
      const timer = setTimeout(() => {
         setIsInitializing(false);
      }, 1500);
      return () => clearTimeout(timer);
   }, []);

   return (
      <QueryClientProvider client={queryClient}>
         <TooltipProvider>
            <Toaster />
            <Sonner />
            <AnimatePresence>
               {/* {isInitializing && <SplashScreen />} */}
               {isInitializing && <Loading />}
            </AnimatePresence>
            {!isInitializing && (
               <BrowserRouter>
                  <AppRoutes />
               </BrowserRouter>
            )}
         </TooltipProvider>
      </QueryClientProvider>
   );
};

export default App;
