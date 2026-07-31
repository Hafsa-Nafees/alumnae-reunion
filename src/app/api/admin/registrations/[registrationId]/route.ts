import { NextResponse } from "next/server";

import { getAdminFirestore } from "@/lib/firebase-admin";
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

    const adminFirestore = getAdminFirestore();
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
      typeof data.receiptPublicId === "string" && data.receiptPublicId
        ? generateReceiptUrl(data.receiptPublicId)
        : null;

    const ticketStatus =
      typeof data.ticketStatus === "string"
        ? data.ticketStatus
        : data.ticketSent === true
          ? "sent"
          : "not_sent";

    const ticketError =
      typeof data.ticketError === "string" ? data.ticketError : null;

    const ticketSentAt = data.ticketSentAt?.toDate?.()?.toISOString() ?? null;

    const createdAt = data.createdAt?.toDate?.()?.toISOString() ?? null;

    const approvedAt = data.approvedAt?.toDate?.()?.toISOString() ?? null;

    return NextResponse.json({
      success: true,

      registration: {
        registrationId: data.registrationId,

        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
        batchYear: data.batchYear,

        hasAdditionalAttendees: data.hasAdditionalAttendees,

        guestPurpose: data.guestPurpose ?? null,

        alumnaeCount: data.alumnaeCount,

        adultCount: data.adultCount,

        childCount: data.childCount,

        totalPeople: data.totalPeople,

        alumnaeAmount: data.alumnaeAmount,

        adultAmount: data.adultAmount,

        childAmount: data.childAmount,

        expectedAmount: data.expectedAmount,

        amountPaid: data.amountPaid,

        receiptOriginalName: data.receiptOriginalName ?? null,

        receiptUrl,

        status: data.status ?? "pending",

        rejectionReason: data.rejectionReason ?? null,

        qrToken: typeof data.qrToken === "string" ? data.qrToken : null,

        ticketSent: data.ticketSent === true,

        ticketStatus,

        ticketError,

        ticketSentAt,

        ticketEmailId:
          typeof data.ticketEmailId === "string" ? data.ticketEmailId : null,

        approvedAt,

        approvedBy:
          typeof data.approvedBy === "string" ? data.approvedBy : null,

        checkedIn: data.checkedIn === true,

        checkedInAt: data.checkedInAt?.toDate?.()?.toISOString() ?? null,

        checkedInDeviceId:
          typeof data.checkedInDeviceId === "string"
            ? data.checkedInDeviceId
            : null,

        createdAt,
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
