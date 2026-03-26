import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Truck,
  Users2,
  UserCircle,
  Receipt,
  RotateCcw,
  PackageOpen,
  Percent,
  BarChart3,
  UsersRound,
  Settings,
  ChevronLeft,
  ChevronRight,
  Bookmark,
  Tag
} from "lucide-react";
import NavLink from "./NavLink";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
  SidebarRail
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";

const navItems = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "POS / Checkout", url: "/pos", icon: ShoppingCart },
  { title: "Products & Inventory", url: "/products", icon: Package },
  { title: "Categories", url: "/categories", icon: Tag },
  { title: "Brands", url: "/brands", icon: Bookmark },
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

export default function AppSidebar() {
  const { state, toggleSidebar } = useSidebar();
  const isCollapsed = state === "collapsed";

  return (
    <Sidebar collapsible="icon" className="border-r shrink-0">
      <div className="flex h-14 items-center justify-between px-3 border-b">
        {!isCollapsed && (
          <span className="text-[16px] font-bold text-primary tracking-tight truncate ml-2">
            📚 BookStore POS
          </span>
        )}
        {isCollapsed && <span className="text-lg mx-auto">📚</span>}
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleSidebar}
          className={`h-8 w-8 text-primary transition-all duration-300 ${isCollapsed ? 'mx-auto' : 'ml-auto'
            }`}
        >
          {isCollapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </Button>
      </div>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild tooltip={item.title}>
                    <NavLink to={item.url} end={item.url === "/"}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  );
}