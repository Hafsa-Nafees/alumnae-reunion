import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";

import { eventConfig } from "@/config/event";
import { adminFirestore } from "@/lib/firebase-admin";
import { calculatePrice } from "@/lib/pricing";
import { generateRegistrationId } from "@/lib/registration-id";
import type { RegistrationFormInput } from "@/types/registration";

type ValidationResult =
  | {
      valid: true;
      data: RegistrationFormInput;
    }
  | {
      valid: false;
      message: string;
    };

function validateRegistrationInput(value: unknown): ValidationResult {
  if (typeof value !== "object" || value === null) {
    return {
      valid: false,
      message: "Invalid registration data.",
    };
  }

  const input = value as Partial<RegistrationFormInput>;

  const fullName =
    typeof input.fullName === "string" ? input.fullName.trim() : "";

  const email =
    typeof input.email === "string" ? input.email.trim().toLowerCase() : "";

  const phone = typeof input.phone === "string" ? input.phone.trim() : "";

  const batchYear =
    typeof input.batchYear === "string" ? input.batchYear.trim() : "";

  if (!fullName) {
    return {
      valid: false,
      message: "Full name is required.",
    };
  }

  if (!email) {
    return {
      valid: false,
      message: "Email address is required.",
    };
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(email)) {
    return {
      valid: false,
      message: "Enter a valid email address.",
    };
  }

  if (!phone) {
    return {
      valid: false,
      message: "WhatsApp or mobile number is required.",
    };
  }

  if (!batchYear) {
    return {
      valid: false,
      message: "Batch or year is required.",
    };
  }

  if (typeof input.hasAdditionalAttendees !== "boolean") {
    return {
      valid: false,
      message: "Additional attendee selection is required.",
    };
  }

  const adultCount = Number(input.adultCount);
  const childCount = Number(input.childCount);
  const amountPaid = Number(input.amountPaid);

  if (
    !Number.isInteger(adultCount) ||
    adultCount < 0 ||
    adultCount > eventConfig.attendance.maximumAdditionalAdults
  ) {
    return {
      valid: false,
      message: "Additional adult count must be between 0 and 2.",
    };
  }

  if (!Number.isInteger(childCount) || childCount < 0) {
    return {
      valid: false,
      message: "Child count must be a non-negative whole number.",
    };
  }

  let guestPurpose: string | null = null;

  if (input.hasAdditionalAttendees) {
    guestPurpose =
      typeof input.guestPurpose === "string" ? input.guestPurpose.trim() : "";

    if (!guestPurpose) {
      return {
        valid: false,
        message: "Please mention who will be joining.",
      };
    }

    if (adultCount === 0 && childCount === 0) {
      return {
        valid: false,
        message: "Enter at least one additional adult or child.",
      };
    }
  }

  if (!input.hasAdditionalAttendees && (adultCount !== 0 || childCount !== 0)) {
    return {
      valid: false,
      message:
        "Additional attendee quantities must be zero when no guests are joining.",
    };
  }

  if (!Number.isFinite(amountPaid) || amountPaid <= 0) {
    return {
      valid: false,
      message: "Enter a valid amount paid.",
    };
  }

  return {
    valid: true,
    data: {
      fullName,
      email,
      phone,
      batchYear,

      hasAdditionalAttendees: input.hasAdditionalAttendees,

      guestPurpose,

      adultCount,
      childCount,
      amountPaid,
    },
  };
}

export async function POST(request: Request) {
  try {
    const requestBody: unknown = await request.json();

    const validation = validateRegistrationInput(requestBody);

    if (!validation.valid) {
      return NextResponse.json(
        {
          success: false,
          message: validation.message,
        },
        {
          status: 400,
        },
      );
    }

    const input = validation.data;

    const price = calculatePrice(input.adultCount, input.childCount);

    const registrationId = generateRegistrationId();

    const registrationReference = adminFirestore
      .collection("registrations")
      .doc(registrationId);

    const registration = {
      registrationId,

      fullName: input.fullName,
      email: input.email,
      phone: input.phone,
      batchYear: input.batchYear,

      hasAdditionalAttendees: input.hasAdditionalAttendees,

      guestPurpose: input.guestPurpose,

      alumnaeCount: price.alumnaeCount,
      adultCount: price.adultCount,
      childCount: price.childCount,
      totalPeople: price.totalPeople,

      alumnaeAmount: price.alumnaeAmount,
      adultAmount: price.adultAmount,
      childAmount: price.childAmount,
      expectedAmount: price.expectedAmount,
      amountPaid: input.amountPaid,

      receiptPath: null,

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
    };

    await registrationReference.create(registration);

    return NextResponse.json(
      {
        success: true,
        message: "Registration created successfully.",
        registrationId,
        expectedAmount: price.expectedAmount,
      },
      {
        status: 201,
      },
    );
  } catch (error) {
    console.error("Registration creation failed:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to submit the registration.",
      },
      {
        status: 500,
      },
    );
  }
}
