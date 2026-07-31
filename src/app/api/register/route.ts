import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";

import { eventConfig } from "@/config/event";
import { getAdminFirestore } from "@/lib/firebase-admin";
import { deleteReceipt, uploadReceipt } from "@/lib/cloudinary-upload";
import { calculatePrice } from "@/lib/pricing";
import { generateRegistrationId } from "@/lib/registration-id";

export const runtime = "nodejs";

function readText(formData: FormData, fieldName: string): string {
  const value = formData.get(fieldName);

  return typeof value === "string" ? value.trim() : "";
}

function errorResponse(message: string, status = 400) {
  return NextResponse.json(
    {
      success: false,
      message,
    },
    {
      status,
    },
  );
}

export async function POST(request: Request) {
  let uploadedReceiptPublicId: string | null = null;

  try {
    const formData = await request.formData();

    const fullName = readText(formData, "fullName");

    const email = readText(formData, "email").toLowerCase();

    const phone = readText(formData, "phone");

    const batchYear = readText(formData, "batchYear");

    const hasAdditionalAttendees =
      readText(formData, "hasAdditionalAttendees") === "true";

    const guestPurpose = readText(formData, "guestPurpose");

    const adultCount = Number(readText(formData, "adultCount"));

    const childCount = Number(readText(formData, "childCount"));

    const amountPaid = Number(readText(formData, "amountPaid"));

    const receipt = formData.get("receipt");

    if (!fullName) {
      return errorResponse("Full name is required.");
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
      return errorResponse("Enter a valid email address.");
    }

    if (!phone) {
      return errorResponse("WhatsApp or mobile number is required.");
    }

    if (!batchYear) {
      return errorResponse("Batch or year is required.");
    }

    if (
      !Number.isInteger(adultCount) ||
      adultCount < 0 ||
      adultCount > eventConfig.attendance.maximumAdditionalAdults
    ) {
      return errorResponse("Additional adult count must be between 0 and 2.");
    }

    if (!Number.isInteger(childCount) || childCount < 0) {
      return errorResponse("Child count must be a non-negative whole number.");
    }

    if (hasAdditionalAttendees && adultCount === 0 && childCount === 0) {
      return errorResponse("Enter at least one additional adult or child.");
    }

    if (hasAdditionalAttendees && !guestPurpose) {
      return errorResponse("Please mention who will be joining.");
    }

    if (!hasAdditionalAttendees && (adultCount !== 0 || childCount !== 0)) {
      return errorResponse(
        "Guest quantities must be zero when no guests are joining.",
      );
    }

    if (!Number.isFinite(amountPaid) || amountPaid <= 0) {
      return errorResponse("Enter a valid amount paid.");
    }

    if (!(receipt instanceof File)) {
      return errorResponse("Payment receipt is required.");
    }

    const allowedReceiptTypes: readonly string[] =
      eventConfig.receipt.acceptedTypes;

    if (!allowedReceiptTypes.includes(receipt.type)) {
      return errorResponse("Receipt must be a JPG, PNG or WEBP image.");
    }

    if (receipt.size > eventConfig.receipt.maximumSizeInBytes) {
      return errorResponse("Receipt image must be smaller than 5 MB.");
    }

    const price = calculatePrice(adultCount, childCount);

    const registrationId = generateRegistrationId();
    const adminFirestore = getAdminFirestore();

    const receiptBuffer = Buffer.from(await receipt.arrayBuffer());

    const uploadedReceipt = await uploadReceipt(receiptBuffer, registrationId);

    uploadedReceiptPublicId = uploadedReceipt.public_id;

    const registrationReference = adminFirestore
      .collection("registrations")
      .doc(registrationId);

    await registrationReference.create({
      registrationId,

      fullName,
      email,
      phone,
      batchYear,

      hasAdditionalAttendees,

      guestPurpose: hasAdditionalAttendees ? guestPurpose : null,

      alumnaeCount: price.alumnaeCount,
      adultCount: price.adultCount,
      childCount: price.childCount,
      totalPeople: price.totalPeople,

      alumnaeAmount: price.alumnaeAmount,

      adultAmount: price.adultAmount,

      childAmount: price.childAmount,

      expectedAmount: price.expectedAmount,

      amountPaid,

      receiptPublicId: uploadedReceipt.public_id,

      receiptAssetId: uploadedReceipt.asset_id,

      receiptFormat: uploadedReceipt.format,

      receiptBytes: uploadedReceipt.bytes,

      receiptOriginalName: receipt.name,

      receiptContentType: receipt.type,

      status: "pending",
      rejectionReason: null,

      qrToken: null,
      ticketSent: false,
      ticketSentAt: null,

      checkedIn: false,
      checkedInAt: null,
      checkedInDeviceId: null,

      createdAt: FieldValue.serverTimestamp(),

      updatedAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json(
      {
        success: true,
        message: "Registration submitted successfully.",
        registrationId,
        expectedAmount: price.expectedAmount,
      },
      {
        status: 201,
      },
    );
  } catch (error) {
    console.error("Registration submission failed:", error);

    if (uploadedReceiptPublicId) {
      try {
        await deleteReceipt(uploadedReceiptPublicId);
      } catch (cleanupError) {
        console.error("Cloudinary receipt cleanup failed:", cleanupError);
      }
    }

    return errorResponse(
      "Unable to submit the registration. Please try again.",
      500,
    );
  }
}
