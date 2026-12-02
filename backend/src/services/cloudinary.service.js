/**
 * Cloudinary Storage Service
 * Handles product image uploads and deletions on Cloudinary.
 */

const cloudinary = require('cloudinary').v2;

const isConfigured = () => {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
};

if (isConfigured()) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

/**
 * Upload an in-memory Buffer to Cloudinary.
 * @param {Buffer} buffer
 * @param {Object} options
 * @returns {Promise<Object>} Cloudinary upload result
 */
const uploadBuffer = (buffer, options = {}) => {
  if (!isConfigured()) {
    throw new Error(
      'Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.'
    );
  }

  const folder = options.folder || 'welnaceuticals/products';
  const uploadOptions = {
    folder,
    resource_type: 'image',
    quality: 'auto',
    fetch_format: 'auto',
    ...options,
  };

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(uploadOptions, (error, result) => {
      if (error) return reject(error);
      resolve(result);
    });
    stream.end(buffer);
  });
};

/**
 * Upload a local file path to Cloudinary.
 * @param {string} filePath
 * @param {Object} options
 * @returns {Promise<Object>} Cloudinary upload result
 */
const uploadFile = (filePath, options = {}) => {
  if (!isConfigured()) {
    throw new Error(
      'Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.'
    );
  }

  return cloudinary.uploader.upload(filePath, {
    folder: options.folder || 'welnaceuticals/products',
    resource_type: 'image',
    quality: 'auto',
    fetch_format: 'auto',
    ...options,
  });
};

/**
 * Extract Cloudinary public_id from a secure_url and delete it.
 * Safe no-op for non-Cloudinary URLs.
 * @param {string} url
 */
const deleteByUrl = async (url) => {
  if (!isConfigured() || !url || !url.includes('res.cloudinary.com')) {
    return null;
  }

  try {
    // Matches .../upload/(v12345/)?<public_id>.<ext>
    const match = url.match(/\/upload\/(?:v\d+\/)?(.+)\.[a-zA-Z0-9]+(?:\?.*)?$/);
    if (!match || !match[1]) return null;
    const publicId = match[1];
    return await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
  } catch (err) {
    console.error('Cloudinary delete error:', err.message);
    return null;
  }
};

module.exports = {
  isConfigured,
  uploadBuffer,
  uploadFile,
  deleteByUrl,
  cloudinary,
};
