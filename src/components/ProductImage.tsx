import { BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProductImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  size?: "sm" | "md" | "lg";
}

const sizeMap = {
  sm: "h-10 w-10",
  md: "h-16 w-16",
  lg: "h-48 w-48",
};

export default function ProductImage({ src, alt, className, size = "md" }: ProductImageProps) {
  if (src) {
    return (
      <img
        src={src}
        alt={alt}
        className={cn("rounded-md object-cover", sizeMap[size], className)}
        loading="lazy"
      />
    );
  }

  return (
    <div
      className={cn(
        "rounded-md bg-muted flex items-center justify-center",
        sizeMap[size],
        className
      )}
    >
      <BookOpen className={cn("text-muted-foreground", size === "sm" ? "h-4 w-4" : size === "md" ? "h-6 w-6" : "h-10 w-10")} />
    </div>
  );
}
