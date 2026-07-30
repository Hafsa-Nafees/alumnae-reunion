import { randomUUID } from "crypto";

import { NextResponse } from "next/server";

import { eventConfig } from "@/config/event";
import { uploadReceipt } from "@/lib/cloudinary-upload";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const receipt = formData.get("receipt");

    if (!(receipt instanceof File)) {
      return NextResponse.json(
        {
          success: false,
          message: "Select a receipt image.",
        },
        {
          status: 400,
        },
      );
    }

    const allowedTypes: readonly string[] = eventConfig.receipt.acceptedTypes;

    if (!allowedTypes.includes(receipt.type)) {
      return NextResponse.json(
        {
          success: false,
          message: "Only JPG, PNG and WEBP images are accepted.",
        },
        {
          status: 400,
        },
      );
    }

    if (receipt.size > eventConfig.receipt.maximumSizeInBytes) {
      return NextResponse.json(
        {
          success: false,
          message: "The image must be smaller than 5 MB.",
        },
        {
          status: 400,
        },
      );
    }

    const buffer = Buffer.from(await receipt.arrayBuffer());

    const testId = `TEST-${randomUUID()}`;

    const uploadResult = await uploadReceipt(buffer, testId);

    return NextResponse.json({
      success: true,
      message: "Cloudinary upload completed successfully.",
      publicId: uploadResult.public_id,
    });
  } catch (error) {
    console.error("Cloudinary test upload failed:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Cloudinary upload failed. Check the server terminal.",
      },
      {
        status: 500,
      },
    );
  }
}
