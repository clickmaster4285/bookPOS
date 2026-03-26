import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { Bell, Search } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Layout({ children }) {
   return (
      <SidebarProvider>
         <div className="min-h-screen flex w-full">
            <AppSidebar />
            <div className="flex-1 flex flex-col min-w-0">
               <header className="h-14 flex items-center justify-between border-b bg-card px-4">
                  <div className="flex items-center gap-2">
                     <SidebarTrigger />
                     <div className="relative hidden md:block">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <input
                           type="text"
                           placeholder="Search..."
                           className="h-9 w-64 rounded-md border bg-background pl-9 pr-3 text-[14px] placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                        />
                     </div>
                  </div>
                  <div className="flex items-center gap-2">
                     <Button variant="ghost" size="icon">
                        <Bell className="h-4 w-4" />
                     </Button>
                     <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-[12px] font-medium">
                        JD
                     </div>
                  </div>
               </header>
               <main className="flex-1 overflow-auto p-6">
                  {children}
               </main>
            </div>
         </div>
      </SidebarProvider>
   );
}
