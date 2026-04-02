/**
 * Image Optimization Utilities
 * 
 * Provides helper functions for optimized image delivery
 */

/**
 * Convert image URL to WebP format with quality optimization
 * @param {string} imageUrl - Original image URL
 * @param {number} quality - Quality level (0.1 to 1.0)
 * @returns {string} - Optimized image URL
 */
export const optimizeImageUrl = (imageUrl, quality = 0.8) => {
  if (!imageUrl) return null;
  
  // If it's already a data URL or external URL, return as-is
  if (imageUrl.startsWith('data:') || imageUrl.startsWith('http')) {
    return imageUrl;
  }
  
  // For local images, we'll use the original URL
  // In production, consider using an image CDN or build-time optimization
  return imageUrl;
};

/**
 * Generate srcset for responsive images
 * @param {string} baseUrl - Base image URL
 * @param {Array<number>} widths - Array of widths to generate
 * @returns {string} - srcset string
 */
export const generateSrcSet = (baseUrl, widths = [400, 800, 1200, 1600]) => {
  if (!baseUrl) return '';
  
  return widths
    .map(width => {
      // For now, return the same URL at different widths
      // In production, this would generate different sized images
      return `${baseUrl} ${width}w`;
    })
    .join(', ');
};

/**
 * Get optimal image size based on container
 * @param {string} containerSize - sm, md, lg, xl
 * @returns {number} - Optimal width in pixels
 */
export const getImageSize = (containerSize = 'md') => {
  const sizeMap = {
    sm: 160,    // Thumbnail
    md: 256,    // Card
    lg: 768,    // Large preview
    xl: 1200,   // Full width
  };
  return sizeMap[containerSize] || 256;
};

/**
 * Preload critical images
 * @param {Array<string>} imageUrls - Array of image URLs to preload
 */
export const preloadImages = (imageUrls) => {
  if (typeof window === 'undefined') return;
  
  imageUrls.forEach(url => {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'image';
    link.href = url;
    // Only preload critical above-fold images
    link.fetchPriority = 'high';
    document.head.appendChild(link);
  });
};

/**
 * Lazy load image using Intersection Observer
 * @param {HTMLImageElement} imgElement - Image element to lazy load
 * @param {Function} callback - Callback when image is loaded
 */
export const lazyLoadImage = (imgElement, callback) => {
  if (!imgElement || !('IntersectionObserver' in window)) {
    // Fallback for browsers without IntersectionObserver
    imgElement.src = imgElement.dataset.src;
    callback?.();
    return;
  }
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        img.src = img.dataset.src;
        img.srcset = img.dataset.srcset || '';
        
        img.onload = () => {
          observer.unobserve(img);
          callback?.();
        };
        
        img.onerror = () => {
          observer.unobserve(img);
          callback?.();
        };
      }
    });
  }, {
    rootMargin: '50px 0px', // Start loading 50px before visible
    threshold: 0.01
  });
  
  observer.observe(imgElement);
};

/**
 * Check if image format is supported
 * @param {string} format - Image format (webp, avif, etc.)
 * @returns {Promise<boolean>} - Whether format is supported
 */
export const isImageFormatSupported = async (format) => {
  if (typeof window === 'undefined') return false;
  
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  
  try {
    const result = canvas.toDataURL(`image/${format}`).startsWith(`data:image/${format}`);
    return result;
  } catch {
    return false;
  }
};

/**
 * Get the best image format to use
 * @returns {Promise<string>} - Best supported format
 */
export const getBestImageFormat = async () => {
  // Check for AVIF support (best compression)
  if (await isImageFormatSupported('avif')) {
    return 'avif';
  }
  
  // Check for WebP support (good compression)
  if (await isImageFormatSupported('webp')) {
    return 'webp';
  }
  
  // Fallback to JPEG
  return 'jpeg';
};
