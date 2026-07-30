import "server-only";

import type { UploadApiErrorResponse, UploadApiResponse } from "cloudinary";

import { cloudinary } from "@/lib/cloudinary";

export function uploadReceipt(
  buffer: Buffer,
  registrationId: string,
): Promise<UploadApiResponse> {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        resource_type: "image",
        type: "authenticated",
        folder: "alumnae-reunion-clc/receipts",
        public_id: registrationId,
        overwrite: false,
      },
      (
        error: UploadApiErrorResponse | undefined,
        result: UploadApiResponse | undefined,
      ) => {
        if (error) {
          reject(error);
          return;
        }

        if (!result) {
          reject(new Error("Cloudinary did not return an upload result."));
          return;
        }

        resolve(result);
      },
    );

    uploadStream.end(buffer);
  });
}

export async function deleteReceipt(publicId: string): Promise<void> {
  await cloudinary.uploader.destroy(publicId, {
    resource_type: "image",
    type: "authenticated",
    invalidate: true,
  });
}

export function generateReceiptUrl(publicId: string): string {
  return cloudinary.url(publicId, {
    type: "authenticated",
    resource_type: "image",
    sign_url: true,
    secure: true,
    expires_at: Math.floor(Date.now() / 1000) + 5 * 60,
  });
}
