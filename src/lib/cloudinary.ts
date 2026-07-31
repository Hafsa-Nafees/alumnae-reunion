import "server-only";

import { v2 as cloudinary } from "cloudinary";

const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;

const missingConfigValues = [
  !cloudName ? "CLOUDINARY_CLOUD_NAME" : null,
  !apiKey ? "CLOUDINARY_API_KEY" : null,
  !apiSecret ? "CLOUDINARY_API_SECRET" : null,
].filter((value): value is string => Boolean(value));

if (missingConfigValues.length > 0) {
  console.warn(
    `Cloudinary configuration is incomplete: ${missingConfigValues.join(", ")}`,
  );
} else {
  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });
}

export { cloudinary };
