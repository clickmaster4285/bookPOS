import { useState } from "react";
import { Search, UserPlus, User, Check, X, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useGetAllCustomers } from "@/features/customer.api";
import { useDebounce } from "@/hooks/useDebounce";

const CustomerSelect = ({ selectedCustomer, onSelect, onAddNew }) => {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);
  const [isOpen, setIsOpen] = useState(false);

  const { data: customersData, isLoading } = useGetAllCustomers({ 
    search: debouncedSearch,
    limit: 5,
    isActive: true 
  });
  
  const customers = customersData?.data || [];

  const handleSelect = (customer) => {
    onSelect(customer);
    setIsOpen(false);
    setSearch("");
  };

  const clearSelection = (e) => {
    e.stopPropagation();
    onSelect(null);
  };

  return (
    <div className="relative w-full">
      {selectedCustomer ? (
        <div className="flex items-center justify-between p-3 border rounded-lg bg-primary/5 border-primary/20 animate-in fade-in slide-in-from-top-1 duration-200">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
              {selectedCustomer.firstName[0]}{selectedCustomer.lastName?.[0] || ''}
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold text-foreground">
                {selectedCustomer.firstName} {selectedCustomer.lastName}
              </span>
              <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                <Phone className="h-3 w-3" /> {selectedCustomer.phonePrimary}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="bg-primary/10 text-primary text-[10px]">
              {selectedCustomer.customerGroup}
            </Badge>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={clearSelection}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      ) : (
        <div className="relative">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <input
              type="text"
              placeholder="Search customer by name or phone..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setIsOpen(true);
              }}
              onFocus={() => setIsOpen(true)}
              className="h-11 w-full rounded-lg border bg-card pl-10 pr-12 text-[14px] placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all shadow-sm"
            />
            <Button 
              variant="ghost" 
              size="icon" 
              className="absolute right-1 top-1/2 -translate-y-1/2 h-9 w-9 text-primary hover:bg-primary/10 hover:text-primary"
              onClick={onAddNew}
            >
              <UserPlus className="h-5 w-5" />
            </Button>
          </div>

          {isOpen && (search.length > 0 || isLoading) && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-popover border rounded-xl shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
              {isLoading ? (
                <div className="p-4 text-center text-sm text-muted-foreground">Searching...</div>
              ) : customers.length > 0 ? (
                <div className="divide-y divide-muted/10">
                  {customers.map((c) => (
                    <button
                      key={c._id}
                      onClick={() => handleSelect(c)}
                      className="w-full flex items-center justify-between p-3 hover:bg-accent transition-colors text-left"
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
                          {c.firstName[0]}{c.lastName?.[0] || ''}
                        </div>
                        <div>
                          <p className="text-sm font-semibold">{c.firstName} {c.lastName}</p>
                          <p className="text-[11px] text-muted-foreground">{c.phonePrimary}</p>
                        </div>
                      </div>
                      <Badge variant="outline" className="text-[10px]">{c.customerGroup}</Badge>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="p-4 text-center">
                  <p className="text-sm text-muted-foreground mb-2">No customer found</p>
                  <Button size="sm" variant="outline" className="w-full gap-2" onClick={onAddNew}>
                    <UserPlus className="h-3.5 w-3.5" /> Create New Customer
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
      
      {/* Backdrop to close dropdown */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
};

export default CustomerSelect;
