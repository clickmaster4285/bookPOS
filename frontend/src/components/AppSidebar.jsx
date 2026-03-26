import {
   LayoutDashboard, ShoppingCart, Package, Truck, Users2, UserCircle,
   Receipt, RotateCcw, PackageOpen, Percent,
   BarChart3, UsersRound, Settings,
} from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useLocation } from "react-router-dom";
import {
   Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent,
   SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem,
   useSidebar,
} from "@/components/ui/sidebar";

const navItems = [
   { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
   { title: "POS / Checkout", url: "/pos", icon: ShoppingCart },
   { title: "Products & Inventory", url: "/products", icon: Package },
   { title: "Purchases / Restocking", url: "/purchases", icon: Truck },
   { title: "Suppliers", url: "/suppliers", icon: Users2 },
   { title: "Customers", url: "/customers", icon: UserCircle },
   { title: "Sales", url: "/sales", icon: Receipt },
   { title: "Returns & Refunds", url: "/returns", icon: RotateCcw },
   { title: "Bundles / Book Sets", url: "/bundles", icon: PackageOpen },
   { title: "Discounts", url: "/discounts", icon: Percent },
   { title: "Reports", url: "/reports", icon: BarChart3 },
   { title: "Employees", url: "/employees", icon: UsersRound },
   { title: "Settings", url: "/settings", icon: Settings },
];

export function AppSidebar() {
   const { state } = useSidebar();
   const collapsed = state === "collapsed";
   const location = useLocation();

   return (
      <Sidebar collapsible="icon" className="border-r">
         <div className="flex h-14 items-center border-b px-4">
            {!collapsed && (
               <span className="text-[16px] font-semibold text-foreground tracking-tight">
                  📚 BookStore POS
               </span>
            )}
            {collapsed && <span className="text-lg">📚</span>}
         </div>
         <SidebarContent>
            <SidebarGroup>
               <SidebarGroupLabel className="label-text">Menu</SidebarGroupLabel>
               <SidebarGroupContent>
                  <SidebarMenu>
                     {navItems.map((item) => (
                        <SidebarMenuItem key={item.title}>
                           <SidebarMenuButton asChild>
                              <NavLink
                                 to={item.url}
                                 end={item.url === "/"}
                                 className="hover:bg-accent"
                                 activeClassName="bg-primary/10 text-primary font-medium"
                              >
                                 <item.icon className="mr-2 h-4 w-4 shrink-0" />
                                 {!collapsed && <span className="text-[14px]">{item.title}</span>}
                              </NavLink>
                           </SidebarMenuButton>
                        </SidebarMenuItem>
                     ))}
                  </SidebarMenu>
               </SidebarGroupContent>
            </SidebarGroup>
         </SidebarContent>
      </Sidebar>
   );
}
