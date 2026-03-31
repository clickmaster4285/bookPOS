import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import CustomerForm from "@/pages/customer/CustomerForm";
import { UserPlus } from "lucide-react";

/**
 * A modal wrapper for the CustomerForm to be used in POS or other screens.
 * @param {Object} props
 * @param {boolean} props.isOpen
 * @param {function} props.onClose
 * @param {function} props.onSuccess - Callback when customer is created/updated
 * @param {Object} props.initialData - Optional data for edit mode
 */
const CustomerModal = ({ isOpen, onClose, onSuccess, initialData }) => {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200">
        <DialogHeader className="pb-4 border-b">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <UserPlus className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="text-xl font-bold">
                {initialData ? "Update Customer" : "New Customer Profile"}
              </DialogTitle>
              <p className="text-xs text-muted-foreground mt-0.5">
                {initialData ? "Modify existing customer details." : "Register a new customer for loyalty points and history."}
              </p>
            </div>
          </div>
        </DialogHeader>

        <div className="py-4">
          <CustomerForm 
            isModal={true} 
            onSuccess={(data) => {
              onSuccess(data);
              onClose();
            }} 
            initialData={initialData}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CustomerModal;
