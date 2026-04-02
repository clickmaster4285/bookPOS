import { NavLink as RouterNavLink } from "react-router-dom";
import { forwardRef } from "react";
import { cn } from "@/lib/utils";

const NavLink = forwardRef(({ className, activeClassName = "bg-primary/90  text-white", ...props }, ref) => {
    return (
        <RouterNavLink
            ref={ref}
            className={({ isActive }) =>
                cn(
                    "flex items-center gap-3 px-3 py-2 rounded-md transition-colors hover:bg-accent w-full",
                    className,
                    isActive && activeClassName
                )
            }
            {...props}
        />
    );
});

NavLink.displayName = "NavLink";

export default NavLink;