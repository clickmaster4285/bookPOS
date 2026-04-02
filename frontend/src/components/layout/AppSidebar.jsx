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
  Tag,
  Store,
  History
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
import { useSettings } from "@/hooks/useSettings";

const navItems = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "POS / Checkout", url: "/pos", icon: ShoppingCart },
  { title: "Products & Inventory", url: "/products", icon: Package },
  { title: "Categories", url: "/categories", icon: Tag },
  { title: "Brands", url: "/brands", icon: Bookmark },
  { title: "Suppliers", url: "/suppliers", icon: Users2 },
  { title: "Customers", url: "/customers", icon: UserCircle },
  { title: "Sales", url: "/sales", icon: Receipt },
  { title: "Returns & Refunds", url: "/returns", icon: RotateCcw },
  { title: "Bundles / Book Sets", url: "/bundles", icon: PackageOpen },
  { title: "Discounts", url: "/discounts", icon: Percent },
  { title: "Reports", url: "/reports", icon: BarChart3 },
  { title: "Employees", url: "/employees", icon: UsersRound },
  { title: "Activity Logs", url: "/activity-logs", icon: History },
  { title: "Settings", url: "/settings", icon: Settings },
];

const LogoDisplay = ({ logoUrl, companyName, isCollapsed }) => {
  if (isCollapsed) {
    return (
      <div className="flex items-center justify-center w-8 h-8 mx-auto">
        {logoUrl ? (
          <img
            src={logoUrl}
            alt={companyName}
            className="w-6 h-6 object-contain"
          />
        ) : (
          <Store className="h-5 w-5 text-primary" />
        )}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 ml-2 overflow-hidden">
      {logoUrl ? (
        <img
          src={logoUrl}
          alt={companyName}
          className="w-7 h-7 object-contain shrink-0"
        />
      ) : (
        <Store className="h-6 w-6 text-primary shrink-0" />
      )}
      <span className="text-[15px] font-bold text-primary tracking-tight truncate">
        {companyName || 'BookStore POS'}
      </span>
    </div>
  );
};

export default function AppSidebar() {
  const { state, toggleSidebar } = useSidebar();
  const { logoUrl, companyInfo, isLoading } = useSettings();
  const isCollapsed = state === "collapsed";

  return (
    <Sidebar collapsible="icon" className="border-r shrink-0">
      <div className="flex h-14 items-center justify-between px-3 border-b">
        <LogoDisplay
          logoUrl={logoUrl}
          companyName={companyInfo.name}
          isCollapsed={isCollapsed}
        />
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
                    <NavLink to={item.url}>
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