/**
 * ============================================================================
 * IMAGE OPTIMIZER UTILITY
 * ============================================================================
 * 
 * PURPOSE:
 * This utility handles image optimization for product images. It takes uploaded
 * images and creates optimized versions in WebP format with multiple sizes.
 * 
 * WHY WEBP?
 * - WebP is 25-35% smaller than JPEG with same quality
 * - Supported by all modern browsers
 * - Faster page load times
 * - Lower bandwidth costs
 * 
 * WHAT IT DOES:
 * 1. Takes original uploaded image
 * 2. Creates optimized version (800x800) for product pages
 * 3. Creates thumbnail version (200x200) for lists/grids
 * 4. Keeps original as backup
 * 5. Returns paths to all versions
 * 
 * USAGE:
 * const result = await ImageOptimizer.optimizeImage(
 *   '/uploads/products/original.jpg',
 *   '/uploads/products/optimized'
 * );
 * 
 * RESULT:
 * {
 *   original: '/uploads/products/original.jpg',
 *   optimized: '/uploads/products/optimized/original-optimized.webp',
 *   thumbnail: '/uploads/products/optimized/original-thumbnail.webp'
 * }
 */

const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

class ImageOptimizer {
  /**
   * ============================================================================
   * OPTIMIZE IMAGE METHOD
   * ============================================================================
   * 
   * @param {string} inputPath - Full path to the original uploaded image
   * @param {string} outputDir - Directory where optimized images will be saved
   * @param {Object} options - Configuration options
   * @returns {Promise<Object>} - Object containing paths to all image versions
   * 
   * DATA FLOW:
   * 1. Receive original image path from upload
   * 2. Extract filename from path
   * 3. Create output directory if it doesn't exist
   * 4. Resize and convert to WebP (optimized version)
   * 5. Resize and convert to WebP (thumbnail version)
   * 6. Return paths to all versions
   */
  static async optimizeImage(inputPath, outputDir, options = {}) {
    // Default configuration
    const config = {
      // Quality settings (0-100, higher = better quality but larger file)
      optimizedQuality: options.optimizedQuality || 80,
      thumbnailQuality: options.thumbnailQuality || 70,
      
      // Size settings (in pixels)
      optimizedSize: options.optimizedSize || 800,
      thumbnailSize: options.thumbnailSize || 200,
    };

    // Extract filename from path (e.g., "product-123.jpg" from "/uploads/product-123.jpg")
    const filename = path.basename(inputPath, path.extname(inputPath));
    
    // Initialize result object that will hold all image paths
    const results = {
      original: inputPath,      // Original uploaded file (kept as backup)
      optimized: null,          // Optimized version for product pages
      thumbnail: null,          // Thumbnail version for lists/grids
    };

    try {
      // ========================================================================
      // STEP 1: Ensure output directory exists
      // ========================================================================
      // If the directory doesn't exist, create it with all parent directories
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }

      // ========================================================================
      // STEP 2: Create optimized version (800x800 WebP)
      // ========================================================================
      // This version is used on product detail pages
      const optimizedPath = path.join(outputDir, `${filename}-optimized.webp`);
      
      await sharp(inputPath)
        // Resize to max 800x800 pixels
        // 'inside' = fit within box while maintaining aspect ratio
        // 'withoutEnlargement' = don't upscale if image is smaller
        .resize(config.optimizedSize, config.optimizedSize, {
          fit: 'inside',
          withoutEnlargement: true,
        })
        // Convert to WebP format
        .webp({ 
          quality: config.optimizedQuality,
          effort: 6 // Compression effort (0-10, higher = smaller but slower)
        })
        // Save to file
        .toFile(optimizedPath);
      
      results.optimized = optimizedPath;

      // ========================================================================
      // STEP 3: Create thumbnail version (200x200 WebP)
      // ========================================================================
      // This version is used in product lists, grids, and dropdowns
      const thumbnailPath = path.join(outputDir, `${filename}-thumbnail.webp`);
      
      await sharp(inputPath)
        // Resize to 200x200 pixels
        // 'cover' = fill the box, may crop edges
        // 'position: center' = crop from center
        .resize(config.thumbnailSize, config.thumbnailSize, {
          fit: 'cover',
          position: 'center',
        })
        // Convert to WebP format
        .webp({ 
          quality: config.thumbnailQuality,
          effort: 6 
        })
        // Save to file
        .toFile(thumbnailPath);
      
      results.thumbnail = thumbnailPath;

      // ========================================================================
      // STEP 4: Log optimization results (for debugging)
      // ========================================================================
      // Get file sizes to show compression ratio
      const originalStats = fs.statSync(inputPath);
      const optimizedStats = fs.statSync(optimizedPath);
      const thumbnailStats = fs.statSync(thumbnailPath);
      
      const originalKB = (originalStats.size / 1024).toFixed(2);
      const optimizedKB = (optimizedStats.size / 1024).toFixed(2);
      const thumbnailKB = (thumbnailStats.size / 1024).toFixed(2);
      
      const savingsPercent = ((1 - (optimizedStats.size / originalStats.size)) * 100).toFixed(1);
      
      console.log(`\n🖼️ [ImageOptimizer] Optimized: ${filename}`);
      console.log(`   📁 Original:    ${originalKB} KB`);
      console.log(`   📦 Optimized:   ${optimizedKB} KB (${savingsPercent}% smaller)`);
      console.log(`   🖼️  Thumbnail:   ${thumbnailKB} KB`);
      console.log(`   📂 Output:      ${outputDir}`);
      console.log(`   🔗 Optimized URL: /uploads/products/optimized/${filename}-optimized.webp`);
      console.log(`   🔗 Thumbnail URL: /uploads/products/optimized/${filename}-thumbnail.webp\n`);

      // Return paths to all versions
      return results;

    } catch (error) {
      // If optimization fails, log error and return original path as fallback
      console.error(`\n❌ [ImageOptimizer] Error optimizing ${inputPath}:`, error.message);
      
      // Return original path so the app can still work (just slower)
      return {
        original: inputPath,
        optimized: inputPath,  // Fallback to original
        thumbnail: inputPath,   // Fallback to original
      };
    }
  }

  /**
   * ============================================================================
   * OPTIMIZE MULTIPLE IMAGES METHOD
   * ============================================================================
   * 
   * @param {Array<string>} inputPaths - Array of image paths to optimize
   * @param {string} outputDir - Directory for optimized images
   * @returns {Promise<Array<Object>>} - Array of optimization results
   * 
   * PURPOSE:
   * Batch process multiple images at once (for products with multiple photos)
   */
  static async optimizeMultiple(inputPaths, outputDir) {
    console.log(`\n🚀 [ImageOptimizer] Starting batch optimization of ${inputPaths.length} images...`);
    
    // Process all images in parallel for better performance
    const promises = inputPaths.map(inputPath => 
      this.optimizeImage(inputPath, outputDir)
    );
    
    // Wait for all optimizations to complete
    const results = await Promise.all(promises);
    
    console.log(`✅ [ImageOptimizer] Batch optimization complete! Optimized ${results.length} images.\n`);
    
    return results;
  }

  /**
   * ============================================================================
   * CLEANUP ORIGINAL METHOD
   * ============================================================================
   * 
   * @param {string} originalPath - Path to original image to delete
   * 
   * PURPOSE:
   * Delete the original uploaded image after optimization is complete.
   * This saves disk space since we only need the optimized versions.
   * 
   * WHEN TO USE:
   * Call this after you've saved the optimized paths to the database
   * and confirmed the optimization was successful.
   */
  static async cleanupOriginal(originalPath) {
    try {
      // Check if file exists before deleting
      if (fs.existsSync(originalPath)) {
        fs.unlinkSync(originalPath);
        console.log(`🗑️  [ImageOptimizer] Cleaned up original: ${originalPath}`);
      }
    } catch (error) {
      // Don't throw error - cleanup failure shouldn't break the app
      console.error(`❌ [ImageOptimizer] Failed to cleanup ${originalPath}:`, error.message);
    }
  }
}

module.exports = ImageOptimizer;
