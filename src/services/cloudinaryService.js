const { v2: cloudinary } = require('cloudinary');
const { z } = require('zod');

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true
});

// Validation schemas
const UploadOptionsSchema = z.object({
  folder: z.string().default('pak-fan'),
  transformation: z.array(z.any()).optional(),
  public_id: z.string().optional(),
  resource_type: z.enum(['image', 'video', 'raw', 'auto']).default('image'),
  format: z.string().optional()
});

/**
 * Upload image to Cloudinary
 * @param {string} file - Base64 string or file path
 * @param {object} options - Upload options
 * @returns {Promise<object>} Upload result with secure_url, public_id, etc.
 */
const uploadImage = async (file, options = {}) => {
  try {
    // Validate options
    const validatedOptions = UploadOptionsSchema.parse(options);
    
    const uploadOptions = {
      folder: validatedOptions.folder,
      resource_type: validatedOptions.resource_type,
      ...(validatedOptions.public_id && { public_id: validatedOptions.public_id }),
      ...(validatedOptions.transformation && { transformation: validatedOptions.transformation })
    };

    const result = await cloudinary.uploader.upload(file, uploadOptions);
    
    return {
      success: true,
      url: result.secure_url,
      publicId: result.public_id,
      width: result.width,
      height: result.height,
      format: result.format,
      resourceType: result.resource_type
    };
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    throw new Error(`Failed to upload image: ${error.message}`);
  }
};

/**
 * Upload multiple images to Cloudinary
 * @param {Array<string>} files - Array of base64 strings or file paths
 * @param {object} options - Upload options
 * @returns {Promise<Array>} Array of upload results
 */
const uploadMultipleImages = async (files, options = {}) => {
  try {
    const uploadPromises = files.map(file => uploadImage(file, options));
    const results = await Promise.all(uploadPromises);
    return results;
  } catch (error) {
    console.error('Multiple upload error:', error);
    throw new Error(`Failed to upload multiple images: ${error.message}`);
  }
};

/**
 * Delete image from Cloudinary
 * @param {string} publicId - The public ID of the image to delete
 * @returns {Promise<object>} Deletion result
 */
const deleteImage = async (publicId) => {
  try {
    const result = await cloudinary.uploader.destroy(publicId);
    return {
      success: result.result === 'ok',
      result: result.result
    };
  } catch (error) {
    console.error('Cloudinary delete error:', error);
    throw new Error(`Failed to delete image: ${error.message}`);
  }
};

/**
 * Delete multiple images from Cloudinary
 * @param {Array<string>} publicIds - Array of public IDs to delete
 * @returns {Promise<object>} Deletion result
 */
const deleteMultipleImages = async (publicIds) => {
  try {
    const result = await cloudinary.api.delete_resources(publicIds);
    return {
      success: true,
      deleted: result.deleted,
      deletedCounts: result.deleted_counts
    };
  } catch (error) {
    console.error('Multiple delete error:', error);
    throw new Error(`Failed to delete multiple images: ${error.message}`);
  }
};

/**
 * Get optimized image URL with transformations
 * @param {string} publicId - The public ID of the image
 * @param {object} transformations - Transformation options
 * @returns {string} Optimized image URL
 */
const getOptimizedImageUrl = (publicId, transformations = {}) => {
  try {
    const defaultTransformations = {
      quality: 'auto',
      fetch_format: 'auto',
      ...transformations
    };

    return cloudinary.url(publicId, defaultTransformations);
  } catch (error) {
    console.error('Get optimized URL error:', error);
    throw new Error(`Failed to get optimized image URL: ${error.message}`);
  }
};

/**
 * Get thumbnail URL
 * @param {string} publicId - The public ID of the image
 * @param {number} width - Thumbnail width
 * @param {number} height - Thumbnail height
 * @returns {string} Thumbnail URL
 */
const getThumbnailUrl = (publicId, width = 200, height = 200) => {
  return getOptimizedImageUrl(publicId, {
    width,
    height,
    crop: 'fill',
    gravity: 'auto'
  });
};

/**
 * Extract public ID from Cloudinary URL
 * @param {string} url - Cloudinary URL
 * @returns {string} Public ID
 */
const extractPublicId = (url) => {
  try {
    // Extract public ID from URL
    // Format: https://res.cloudinary.com/{cloud_name}/{resource_type}/upload/v{version}/{public_id}.{format}
    const parts = url.split('/');
    const uploadIndex = parts.indexOf('upload');
    if (uploadIndex === -1) throw new Error('Invalid Cloudinary URL');
    
    // Get everything after 'upload/v{version}/'
    const publicIdWithExtension = parts.slice(uploadIndex + 2).join('/');
    
    // Remove file extension
    const publicId = publicIdWithExtension.substring(0, publicIdWithExtension.lastIndexOf('.'));
    
    return publicId;
  } catch (error) {
    console.error('Extract public ID error:', error);
    throw new Error(`Failed to extract public ID: ${error.message}`);
  }
};

/**
 * Upload fan installation images (old and new fans)
 * @param {object} images - Object containing oldFans and newFans arrays
 * @returns {Promise<object>} Object with uploaded URLs
 */
const uploadFanImages = async ({ oldFans = [], newFans = [] }) => {
  try {
    const oldFansUrls = oldFans.length > 0 
      ? await uploadMultipleImages(oldFans, { folder: 'pak-fan/old-fans' })
      : [];
    
    const newFansUrls = newFans.length > 0
      ? await uploadMultipleImages(newFans, { folder: 'pak-fan/new-fans' })
      : [];

    return {
      oldFansImages: oldFansUrls.map(r => r.url),
      newFansImages: newFansUrls.map(r => r.url)
    };
  } catch (error) {
    console.error('Upload fan images error:', error);
    throw new Error(`Failed to upload fan images: ${error.message}`);
  }
};

/**
 * Upload scrap amount screenshot
 * @param {string} screenshot - Base64 or file path
 * @returns {Promise<string>} Uploaded image URL
 */
const uploadScrapScreenshot = async (screenshot) => {
  try {
    const result = await uploadImage(screenshot, { 
      folder: 'pak-fan/scrap-screenshots' 
    });
    return result.url;
  } catch (error) {
    console.error('Upload scrap screenshot error:', error);
    throw new Error(`Failed to upload scrap screenshot: ${error.message}`);
  }
};

module.exports = {
  uploadImage,
  uploadMultipleImages,
  deleteImage,
  deleteMultipleImages,
  getOptimizedImageUrl,
  getThumbnailUrl,
  extractPublicId,
  uploadFanImages,
  uploadScrapScreenshot,
  cloudinary
};
