import { NextResponse } from "next/server";

import { resend } from "@/lib/resend";

export const runtime = "nodejs";

export async function POST() {
  try {
    const fromEmail = process.env.RESEND_FROM_EMAIL;

    const testToEmail = process.env.RESEND_TEST_TO_EMAIL;

    if (!fromEmail) {
      throw new Error("RESEND_FROM_EMAIL is not configured.");
    }

    if (!testToEmail) {
      throw new Error("RESEND_TEST_TO_EMAIL is not configured.");
    }

    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to: [testToEmail],
      subject: "Alumnae Reunion CLC email test",
      html: `
          <div style="font-family: Arial, sans-serif; line-height: 1.6;">
            <h1>Alumnae Reunion CLC</h1>

            <p>
              The reunion ticket email service
              is connected successfully.
            </p>

            <p>
              This is only a development test.
            </p>
          </div>
        `,
    });

    if (error) {
      console.error("Resend test error:", error);

      return NextResponse.json(
        {
          success: false,
          message: error.message ?? "Unable to send the test email.",
        },
        {
          status: 500,
        },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Test email sent successfully.",
      emailId: data?.id,
    });
  } catch (error) {
    console.error("Email test failed:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to send the test email.",
      },
      {
        status: 500,
      },
    );
  }
}
