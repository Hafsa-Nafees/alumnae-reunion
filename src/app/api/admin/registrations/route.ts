import { NextResponse } from "next/server";

import { getAdminFirestore } from "@/lib/firebase-admin";
import { verifyAdminToken } from "@/lib/verify-admin";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    await verifyAdminToken(request.headers.get("authorization"));

    const adminFirestore = getAdminFirestore();

    const snapshot = await adminFirestore
      .collection("registrations")
      .orderBy("createdAt", "desc")
      .get();

    const registrations = snapshot.docs.map((document) => {
      const data = document.data();

      return {
        registrationId: data.registrationId,
        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
        batchYear: data.batchYear,

        adultCount: data.adultCount,
        childCount: data.childCount,
        totalPeople: data.totalPeople,

        expectedAmount: data.expectedAmount,

        amountPaid: data.amountPaid,
        status: data.status,

        ticketSent: data.ticketSent,
        checkedIn: data.checkedIn,

        createdAt: data.createdAt?.toDate?.()?.toISOString() ?? null,
      };
    });

    return NextResponse.json({
      success: true,
      registrations,
    });
  } catch (error) {
    console.error("Unable to load registrations:", error);

    return NextResponse.json(
      {
        success: false,
        message: "You are not authorized to view registrations.",
      },
      {
        status: 401,
      },
    );
  }
}
