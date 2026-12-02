import { v2 as cloudinary } from 'cloudinary';
import './env.js';

const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

const missingVars: string[] = [];
if (!cloudName) missingVars.push('CLOUDINARY_CLOUD_NAME');
if (!apiKey) missingVars.push('CLOUDINARY_API_KEY');
if (!apiSecret) missingVars.push('CLOUDINARY_API_SECRET');

if (missingVars.length > 0) {
  throw new Error(
    `[Config] Missing required Cloudinary environment variables: ${missingVars.join(', ')}`
  );
}

cloudinary.config({
  cloud_name: cloudName,
  api_key: apiKey,
  api_secret: apiSecret,
  secure: true,
});

export { cloudinary };

