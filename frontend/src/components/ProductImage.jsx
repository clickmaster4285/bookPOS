import { useState, useEffect } from "react";
import { BookOpen } from "lucide-react";
import { cn, getImageUrl } from "@/lib/utils";
import { getBestImageFormat, generateSrcSet, getImageSize } from "@/lib/imageOptimizer";

const sizeMap = {
    sm: "h-10 w-10",
    md: "h-16 w-16",
    lg: "h-48 w-48",
};

export default function ProductImage({ src, alt, className, size = "md", priority = false }) {
    const [isLoading, setIsLoading] = useState(true);
    const [hasError, setHasError] = useState(false);
    const [bestFormat, setBestFormat] = useState(null);
    const imageUrl = getImageUrl(src);

    // Detect best image format on mount
    useEffect(() => {
        getBestImageFormat().then(setBestFormat);
    }, []);

    // Show placeholder if no image URL or error occurred
    if (!imageUrl || hasError) {
        return (
            <div 
                className={cn(
                    "rounded-md bg-muted flex items-center justify-center", 
                    sizeMap[size], 
                    className
                )}
            >
                <BookOpen 
                    className={cn(
                        "text-muted-foreground", 
                        size === "sm" ? "h-4 w-4" : size === "md" ? "h-6 w-6" : "h-10 w-10"
                    )} 
                />
            </div>
        );
    }

    // Get optimal image size
    const optimalWidth = getImageSize(size);
    
    // Generate srcset for responsive images
    const srcSet = generateSrcSet(imageUrl, [optimalWidth / 2, optimalWidth, optimalWidth * 2]);

    return (
        <div className={cn("relative overflow-hidden rounded-md bg-muted", sizeMap[size], className)}>
            {/* Loading skeleton */}
            {isLoading && (
                <div className="absolute inset-0 animate-pulse bg-gradient-to-r from-muted via-muted-foreground/10 to-muted" />
            )}
            
            <img
                src={imageUrl}
                srcSet={srcSet}
                sizes={`(max-width: 768px) ${optimalWidth / 2}px, (max-width: 1024px) ${optimalWidth}px, ${optimalWidth * 2}px`}
                alt={alt}
                className="h-full w-full object-cover"
                loading={priority ? "eager" : "lazy"}
                fetchPriority={priority ? "high" : "auto"}
                decoding="async"
                onLoad={() => setIsLoading(false)}
                onError={() => {
                    setHasError(true);
                    setIsLoading(false);
                }}
            />
        </div>
    );
}
