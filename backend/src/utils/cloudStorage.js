import { v2 as cloudinary } from 'cloudinary';

// Configure Cloudinary from env vars
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/**
 * Upload an image buffer to Cloudinary.
 *
 * @param {Buffer} fileBuffer - Raw file bytes (from multer memoryStorage)
 * @param {string} [folder='uniflat'] - Cloudinary folder
 * @returns {Promise<{ url: string, public_id: string }>}
 */
export const uploadImage = (fileBuffer, folder = 'uniflat') => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [
          { width: 1200, crop: 'limit' }, // cap max width
          { quality: 'auto', fetch_format: 'auto' },
        ],
      },
      (error, result) => {
        if (error) return reject(error);
        resolve({
          url: result.secure_url,
          public_id: result.public_id,
        });
      },
    );

    stream.end(fileBuffer);
  });
};

/**
 * Delete an image from Cloudinary by its public_id.
 *
 * @param {string} publicId - The Cloudinary public_id
 * @returns {Promise<object>}
 */
export const deleteImage = (publicId) => {
  return cloudinary.uploader.destroy(publicId);
};

export default cloudinary;
