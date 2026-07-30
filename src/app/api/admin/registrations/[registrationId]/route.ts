import { NextResponse } from "next/server";

import { adminFirestore } from "@/lib/firebase-admin";
import { generateReceiptUrl } from "@/lib/cloudinary-upload";
import { verifyAdminToken } from "@/lib/verify-admin";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{
    registrationId: string;
  }>;
};

export async function GET(request: Request, context: RouteContext) {
  try {
    await verifyAdminToken(request.headers.get("authorization"));

    const { registrationId } = await context.params;

    const registrationSnapshot = await adminFirestore
      .collection("registrations")
      .doc(registrationId)
      .get();

    if (!registrationSnapshot.exists) {
      return NextResponse.json(
        {
          success: false,
          message: "Registration not found.",
        },
        {
          status: 404,
        },
      );
    }

    const data = registrationSnapshot.data();

    if (!data) {
      return NextResponse.json(
        {
          success: false,
          message: "Registration data is unavailable.",
        },
        {
          status: 404,
        },
      );
    }

    const receiptUrl =
      typeof data.receiptPublicId === "string"
        ? generateReceiptUrl(data.receiptPublicId)
        : null;

    return NextResponse.json({
      success: true,

      registration: {
        registrationId: data.registrationId,

        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
        batchYear: data.batchYear,

        hasAdditionalAttendees: data.hasAdditionalAttendees,

        guestPurpose: data.guestPurpose,

        alumnaeCount: data.alumnaeCount,

        adultCount: data.adultCount,

        childCount: data.childCount,

        totalPeople: data.totalPeople,

        alumnaeAmount: data.alumnaeAmount,

        adultAmount: data.adultAmount,

        childAmount: data.childAmount,

        expectedAmount: data.expectedAmount,

        amountPaid: data.amountPaid,

        receiptOriginalName: data.receiptOriginalName,

        receiptUrl,

        status: data.status,

        rejectionReason: data.rejectionReason,

        ticketSent: data.ticketSent,

        checkedIn: data.checkedIn,

        createdAt: data.createdAt?.toDate?.()?.toISOString() ?? null,
      },
    });
  } catch (error) {
    console.error("Unable to load registration:", error);

    return NextResponse.json(
      {
        success: false,
        message: "You are not authorized to view this registration.",
      },
      {
        status: 401,
      },
    );
  }
}
