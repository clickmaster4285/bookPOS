import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
   Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

export default function FormField(props) {
   const { label, required, error, helper, className = "" } = props;

   return (
      <div className={`space-y-1.5 ${className}`}>
         <Label className="text-[13px] font-medium text-foreground">
            {label}
            {required && <span className="text-destructive ml-0.5">*</span>}
         </Label>
         {props.fieldType === "textarea" ? (
            <Textarea
               placeholder={props.placeholder}
               value={props.value}
               onChange={(e) => props.onChange(e.target.value)}
               className="text-[14px]"
            />
         ) : props.fieldType === "select" ? (
            <Select value={props.value} onValueChange={props.onChange}>
               <SelectTrigger className="text-[14px]">
                  <SelectValue placeholder={props.placeholder} />
               </SelectTrigger>
               <SelectContent>
                  {props.options.map((opt) => (
                     <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                     </SelectItem>
                  ))}
               </SelectContent>
            </Select>
         ) : (
            <Input
               type={props.type || "text"}
               placeholder={props.placeholder}
               value={props.value}
               onChange={(e) => props.onChange(e.target.value)}
               className="text-[14px]"
            />
         )}
         {error && <p className="text-[12px] text-destructive">{error}</p>}
         {helper && !error && <p className="text-[12px] text-muted-foreground">{helper}</p>}
      </div>
   );
}
