import { useState, useEffect } from "react";
import { BookOpen } from "lucide-react";
import { cn, getImageUrl } from "@/lib/utils";
import { getBestImageFormat, generateSrcSet, getImageSize } from "@/lib/imageOptimizer";

const sizeMap = {
    sm: "h-10 w-10",
    md: "h-16 w-16",
    lg: "h-48 w-48",
};

/**
 * ============================================================================
 * PRODUCT IMAGE COMPONENT
 * ============================================================================
 * 
 * PURPOSE:
 * Displays product images with automatic fallback to placeholder icon.
 * Now supports optimized WebP images for faster loading.
 * 
 * HOW IT WORKS:
 * 1. Gets original image URL from backend
 * 2. Tries to load optimized version first (faster)
 * 3. Falls back to original if optimized doesn't exist
 * 4. Shows loading skeleton while image loads
 * 5. Shows icon placeholder if image fails
 * 
 * OPTIMIZED IMAGE FLOW:
 * Original: /uploads/products/image.jpg
 * Optimized: /uploads/products/optimized/image-optimized.webp
 * Thumbnail: /uploads/products/optimized/image-thumbnail.webp
 */
export default function ProductImage({ src, alt, className, size = "md", priority = false }) {
    const [isLoading, setIsLoading] = useState(true);
    const [hasError, setHasError] = useState(false);
    const [bestFormat, setBestFormat] = useState(null);
    const imageUrl = getImageUrl(src);
    
    // Generate optimized image path
    // Converts: uploads/products/image.jpg → uploads/products/optimized/image-optimized.webp
    const optimizedUrl = imageUrl ? imageUrl.replace(
        /uploads\/products\/([^\/]+)\.(jpg|jpeg|png|webp)/i,
        'uploads/products/optimized/$1-optimized.webp'
    ) : null;
    
    // Generate thumbnail path
    const thumbnailUrl = imageUrl ? imageUrl.replace(
        /uploads\/products\/([^\/]+)\.(jpg|jpeg|png|webp)/i,
        'uploads/products/optimized/$1-thumbnail.webp'
    ) : null;
    
    // DEBUG: Force use optimized if regex matched
    const finalUrl = optimizedUrl || imageUrl;
    
    // CONSOLE LOG: Show which image is being displayed
    console.log('🖼️ ProductImage Component:', {
        alt,
        size,
        originalUrl: imageUrl,
        optimizedUrl,
        thumbnailUrl,
        willUse: finalUrl,
        priority,
        regexMatch: imageUrl ? /uploads\/products\/([^\/]+)\.(jpg|jpeg|png|webp)/i.test(imageUrl) : false,
        isUsingOptimized: !!optimizedUrl
    });

    // Detect best image format on mount
    useEffect(() => {
        getBestImageFormat().then(setBestFormat);
    }, []);

    // Show placeholder if no image URL or error occurred
    if (!imageUrl || hasError) {
        console.log('❌ ProductImage: Showing placeholder (no image or error)', { alt, hasError });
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

    // Get optimal image size based on display size
    const optimalWidth = getImageSize(size);

    // Generate srcset for responsive images using OPTIMIZED URL (not original)
    // This ensures browser downloads the compressed WebP versions
    const srcSet = generateSrcSet(optimizedUrl || imageUrl, [optimalWidth / 2, optimalWidth, optimalWidth * 2]);

    return (
        <div className={cn("relative overflow-hidden rounded-md bg-muted", sizeMap[size], className)}>
            {/* Loading skeleton - shows while image is downloading */}
            {isLoading && (
                <div className="absolute inset-0 animate-pulse bg-gradient-to-r from-muted via-muted-foreground/10 to-muted" />
            )}

            <img
                // Try optimized version first, fall back to original
                src={optimizedUrl || imageUrl}
                srcSet={srcSet}
                sizes={`(max-width: 768px) ${optimalWidth / 2}px, (max-width: 1024px) ${optimalWidth}px, ${optimalWidth * 2}px`}
                alt={alt}
                className="h-full w-full object-cover"
                loading={priority ? "eager" : "lazy"}  // Eager for above-fold, lazy for below
                fetchPriority={priority ? "high" : "auto"}
                decoding="async"  // Decode image asynchronously (doesn't block page)
                onLoad={() => {
                    console.log('✅ Image loaded successfully:', optimizedUrl || imageUrl);
                    setIsLoading(false);
                }}
                onError={() => {
                    console.log('❌ Image load failed, trying fallback:', optimizedUrl || imageUrl);
                    // If optimized fails, try original
                    if (optimizedUrl) {
                        const img = new Image();
                        img.src = imageUrl;
                        img.onload = () => {
                            console.log('✅ Fallback to original successful:', imageUrl);
                            setIsLoading(false);
                        };
                        img.onerror = () => {
                            console.log('❌ Both optimized and original failed, showing placeholder');
                            setHasError(true);
                            setIsLoading(false);
                        };
                    } else {
                        setHasError(true);
                        setIsLoading(false);
                    }
                }}
            />
        </div>
    );
}
