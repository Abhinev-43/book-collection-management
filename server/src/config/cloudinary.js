const cloudinary = require('cloudinary').v2;

const configureCloudinary = () => {
  const cloudinaryUrl = process.env.CLOUDINARY_URL;

  if (cloudinaryUrl) {
    let parsedUrl;

    try {
      parsedUrl = new URL(cloudinaryUrl);
    } catch {
      throw new Error('CLOUDINARY_URL is invalid. Expected cloudinary://API_KEY:API_SECRET@CLOUD_NAME.');
    }

    if (parsedUrl.protocol !== 'cloudinary:' || !parsedUrl.username || !parsedUrl.password || !parsedUrl.hostname) {
      throw new Error('CLOUDINARY_URL is incomplete. Check the API key, API secret, and cloud name.');
    }

    cloudinary.config({
      cloud_name: parsedUrl.hostname,
      api_key: decodeURIComponent(parsedUrl.username),
      api_secret: decodeURIComponent(parsedUrl.password),
      secure: true,
    });

    return cloudinary;
  }

  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;

  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    throw new Error('Configure CLOUDINARY_URL or all three CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET variables.');
  }

  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
    secure: true,
  });

  return cloudinary;
};

module.exports = configureCloudinary();
