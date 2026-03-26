import { Bell, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";

export const Navbar = () => {
  return (
    <header className="h-14 flex items-center justify-between border-b bg-card px-4">
      <div className="flex items-center gap-4">
        <SidebarTrigger />
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search..."
            className="h-9 w-64 rounded-md border bg-background pl-9 pr-3 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all focus:w-80"
          />
        </div>
      </div>
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-4 w-4" />
          <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-destructive border-2 border-background"></span>
        </Button>
        <div className="flex items-center gap-2 pl-2 border-l">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-bold text-foreground leading-none">John Doe</p>
            <p className="text-[10px] text-muted-foreground mt-1">Administrator</p>
          </div>
          <div className="h-9 w-9 rounded-xl bg-linear-to-br from-primary to-secondary flex items-center justify-center text-white text-sm font-black shadow-lg shadow-primary/20">
            JD
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;