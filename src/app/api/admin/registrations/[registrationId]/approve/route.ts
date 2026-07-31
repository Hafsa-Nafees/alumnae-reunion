import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";

import { getAdminFirestore } from "@/lib/firebase-admin";
import { generateQrToken } from "@/lib/qr-ticket";
import { sendTicketEmail } from "@/lib/ticket-email";
import { verifyAdminToken } from "@/lib/verify-admin";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{
    registrationId: string;
  }>;
};

type ApprovalPreparation = {
  alreadySent: boolean;

  registration?: {
    registrationId: string;
    email: string;
    fullName: string;
    qrToken: string;

    alumnaeCount: number;
    adultCount: number;
    childCount: number;
    totalPeople: number;

    amountPaid: number;
  };
};

export async function POST(request: Request, context: RouteContext) {
  let registrationId = "";

  try {
    const admin = await verifyAdminToken(request.headers.get("authorization"));

    const adminFirestore = getAdminFirestore();
    const params = await context.params;
    registrationId = params.registrationId;

    const registrationReference = adminFirestore
      .collection("registrations")
      .doc(registrationId);

    const preparation =
      await adminFirestore.runTransaction<ApprovalPreparation>(
        async (transaction) => {
          const snapshot = await transaction.get(registrationReference);

          if (!snapshot.exists) {
            throw new Error("REGISTRATION_NOT_FOUND");
          }

          const data = snapshot.data();

          if (!data) {
            throw new Error("REGISTRATION_NOT_FOUND");
          }

          if (data.status === "rejected") {
            throw new Error("REGISTRATION_REJECTED");
          }

          if (data.ticketSent === true || data.ticketStatus === "sent") {
            return {
              alreadySent: true,
            };
          }

          if (data.ticketStatus === "sending") {
            throw new Error("TICKET_ALREADY_SENDING");
          }

          const qrToken =
            typeof data.qrToken === "string" && data.qrToken
              ? data.qrToken
              : generateQrToken();

          console.log("Generated QR Token:", qrToken);

          transaction.update(registrationReference, {
            status: "approved",

            qrToken,

            ticketStatus: "sending",
            ticketSent: false,
            ticketError: null,
            ticketLastAttemptAt: FieldValue.serverTimestamp(),

            approvedAt: data.approvedAt ?? FieldValue.serverTimestamp(),

            approvedBy: data.approvedBy ?? admin.email ?? admin.uid,

            updatedAt: FieldValue.serverTimestamp(),
          });

          return {
            alreadySent: false,

            registration: {
              registrationId: data.registrationId,

              email: data.email,
              fullName: data.fullName,
              qrToken,

              alumnaeCount: data.alumnaeCount,

              adultCount: data.adultCount,

              childCount: data.childCount,

              totalPeople: data.totalPeople,

              amountPaid: data.amountPaid,
            },
          };
        },
      );

    if (preparation.alreadySent) {
      return NextResponse.json({
        success: true,
        message: "This ticket has already been sent.",
        alreadySent: true,
      });
    }

    if (!preparation.registration) {
      throw new Error("REGISTRATION_DATA_UNAVAILABLE");
    }

    const emailId = await sendTicketEmail(preparation.registration);

    await registrationReference.update({
      ticketStatus: "sent",
      ticketSent: true,
      ticketSentAt: FieldValue.serverTimestamp(),

      ticketEmailId: emailId,
      ticketError: null,

      updatedAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({
      success: true,
      message: "Registration approved and ticket sent successfully.",
      emailId,
    });
  } catch (error) {
    console.error("Approve and send ticket failed:", error);

    const errorMessage = error instanceof Error ? error.message : "";

    if (
      registrationId &&
      ![
        "REGISTRATION_NOT_FOUND",
        "REGISTRATION_REJECTED",
        "TICKET_ALREADY_SENDING",
      ].includes(errorMessage)
    ) {
      try {
        const adminFirestore = getAdminFirestore();

        await adminFirestore
          .collection("registrations")
          .doc(registrationId)
          .update({
            ticketStatus: "failed",
            ticketSent: false,

            ticketError:
              error instanceof Error ? error.message : "Ticket email failed.",

            updatedAt: FieldValue.serverTimestamp(),
          });
      } catch (updateError) {
        console.error("Unable to save ticket failure:", updateError);
      }
    }

    if (errorMessage === "REGISTRATION_NOT_FOUND") {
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

    if (errorMessage === "REGISTRATION_REJECTED") {
      return NextResponse.json(
        {
          success: false,
          message: "A rejected registration cannot be approved.",
        },
        {
          status: 400,
        },
      );
    }

    if (errorMessage === "TICKET_ALREADY_SENDING") {
      return NextResponse.json(
        {
          success: false,
          message: "The ticket email is already being sent.",
        },
        {
          status: 409,
        },
      );
    }

    return NextResponse.json(
      {
        success: false,
        message:
          "The registration was approved, but the ticket email could not be sent.",
      },
      {
        status: 500,
      },
    );
  }
}
