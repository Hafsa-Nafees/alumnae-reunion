import "server-only";

import { eventConfig } from "@/config/event";
import { generateQrImage } from "@/lib/qr-ticket";

type TicketEmailInput = {
  email: string;
  fullName: string;
  registrationId: string;
  qrToken: string;

  alumnaeCount: number;
  adultCount: number;
  childCount: number;
  totalPeople: number;

  amountPaid: number;
};

function formatAmount(amount: number): string {
  return new Intl.NumberFormat("en-LK", {
    style: "currency",
    currency: eventConfig.currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export async function sendTicketEmail(
  input: TicketEmailInput,
): Promise<string> {
  const customEmailUrl = "https://smart.clcsl.edu.lk/api/students/agc";

  const subject = "Your Alumnae Reunion CLC Ticket";

  const qrImage = await generateQrImage(input.qrToken);
  const qrImageBase64 = qrImage.toString("base64");

  const html = `
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1.0"
        />
        <title>Alumnae Reunion CLC Ticket</title>
      </head>

      <body
        style="
          margin: 0;
          padding: 0;
          background: #f3f4f6;
        "
      >
        <div
          style="
            max-width: 600px;
            margin: 0 auto;
            padding: 32px 16px;
            font-family: Arial, sans-serif;
            color: #111827;
          "
        >
          <div
            style="
              background: #ffffff;
              border-radius: 12px;
              padding: 32px;
            "
          >
            <p
              style="
                margin: 0;
                color: #6b7280;
                font-size: 12px;
                font-weight: bold;
                letter-spacing: 1px;
                text-transform: uppercase;
              "
            >
              Ceylon Ladies' Campus
            </p>

            <h1
              style="
                margin: 10px 0 0;
                font-size: 26px;
                color: #111827;
              "
            >
              Alumnae Reunion CLC
            </h1>

            <p style="margin-top: 22px;">
              Dear ${escapeHtml(input.fullName)},
            </p>

            <p>
              Your payment has been approved.
              Please present the QR ticket below
              when entering the reunion.
            </p>

            <div
              style="
                margin: 28px 0;
                text-align: center;
              "
            >
              <img
                src="cid:ticket-qr"
                width="260"
                height="260"
                alt="Alumnae Reunion QR ticket"
                style="
                  display: inline-block;
                  width: 260px;
                  height: 260px;
                  max-width: 100%;
                  border: 0;
                "
              />
            </div>

            <div
              style="
                background: #f9fafb;
                border-radius: 8px;
                padding: 20px;
              "
            >
              <p style="margin: 0 0 10px;">
                <strong>Registration ID:</strong>
                ${escapeHtml(input.registrationId)}
              </p>

              <p style="margin: 0 0 10px;">
                <strong>Alumnae:</strong>
                ${input.alumnaeCount}
              </p>

              <p style="margin: 0 0 10px;">
                <strong>Additional adults:</strong>
                ${input.adultCount}
              </p>

              <p style="margin: 0 0 10px;">
                <strong>Children:</strong>
                ${input.childCount}
              </p>

              <p style="margin: 0 0 10px;">
                <strong>Total attendees:</strong>
                ${input.totalPeople}
              </p>

              <p style="margin: 0;">
                <strong>Amount paid:</strong>
                ${formatAmount(input.amountPaid)}
              </p>
            </div>

            <p
              style="
                margin-top: 24px;
                color: #4b5563;
                font-size: 14px;
              "
            >
              One QR ticket covers the complete booking.
              Please arrive together with all attendees
              included in this registration.
            </p>

            <p
              style="
                margin-top: 24px;
                color: #6b7280;
                font-size: 13px;
              "
            >
              Event date: 28 August 2026
            </p>
          </div>
        </div>
      </body>
    </html>
  `;

  const emailBody = {
    em: input.email,
    remarks: subject,
    message: html,

    attachments: [
      {
        filename: `${input.registrationId}-ticket.png`,

        content: qrImageBase64,

        contentType: "image/png",

        contentId: "ticket-qr",
      },
    ],
  };

  const response = await fetch(customEmailUrl, {
    method: "POST",

    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },

    body: JSON.stringify(emailBody),

    cache: "no-store",
  });

  const responseText = await response.text();

  let responseData: {
    id?: string;
    emailId?: string;
    messageId?: string;
    message?: string;
    success?: boolean;
  } | null = null;

  try {
    responseData = responseText ? JSON.parse(responseText) : null;
  } catch {
    responseData = null;
  }

  if (!response.ok) {
    throw new Error(
      responseData?.message ||
        responseText ||
        `Email API returned HTTP ${response.status}.`,
    );
  }

  if (responseData?.success === false) {
    throw new Error(
      responseData.message || "The email API could not send the ticket.",
    );
  }

  return (
    responseData?.id ||
    responseData?.emailId ||
    responseData?.messageId ||
    `custom-${input.registrationId}-${Date.now()}`
  );
}
// export async function sendTicketEmail(
//   input: TicketEmailInput,
// ): Promise<string> {
//   const fromEmail = process.env.RESEND_FROM_EMAIL;

//   const customEmailUrl = "https://smart.clcsl.edu.lk/api/agc";

//   const emailBody = {
//     em: '', //to,
//     remarks: '', // Subject
//     message: '' // html
//   }

//   if (!fromEmail) {
//     throw new Error("RESEND_FROM_EMAIL is not configured.");
//   }

//   const qrImage = await generateQrImage(input.qrToken);

//   const { data, error } = await resend.emails.send({
//     from: fromEmail,
//     to: [input.email],
//     subject: "Your Alumnae Reunion CLC Ticket",

//     html: `
//         <!DOCTYPE html>
//         <html lang="en">
//           <body style="margin: 0; padding: 0; background: #f3f4f6;">
//             <div
//               style="
//                 max-width: 600px;
//                 margin: 0 auto;
//                 padding: 32px 16px;
//                 font-family: Arial, sans-serif;
//                 color: #111827;
//               "
//             >
//               <div
//                 style="
//                   background: #ffffff;
//                   border-radius: 12px;
//                   padding: 32px;
//                 "
//               >
//                 <p
//                   style="
//                     margin: 0;
//                     color: #6b7280;
//                     font-size: 12px;
//                     font-weight: bold;
//                     letter-spacing: 1px;
//                     text-transform: uppercase;
//                   "
//                 >
//                   Ceylon Ladies' Campus
//                 </p>

//                 <h1
//                   style="
//                     margin: 10px 0 0;
//                     font-size: 26px;
//                   "
//                 >
//                   Alumnae Reunion CLC
//                 </h1>

//                 <p style="margin-top: 22px;">
//                   Dear ${escapeHtml(input.fullName)},
//                 </p>

//                 <p>
//                   Your payment has been approved.
//                   Please present the QR ticket below
//                   when entering the reunion.
//                 </p>

//                 <div
//                   style="
//                     margin: 28px 0;
//                     text-align: center;
//                   "
//                 >
//                   <img
//                     src="cid:ticket-qr"
//                     width="260"
//                     height="260"
//                     alt="Reunion QR ticket"
//                     style="
//                       display: inline-block;
//                       max-width: 100%;
//                     "
//                   />
//                 </div>

//                 <div
//                   style="
//                     background: #f9fafb;
//                     border-radius: 8px;
//                     padding: 20px;
//                   "
//                 >
//                   <p style="margin: 0 0 10px;">
//                     <strong>Registration ID:</strong>
//                     ${escapeHtml(input.registrationId)}
//                   </p>

//                   <p style="margin: 0 0 10px;">
//                     <strong>Alumnae:</strong>
//                     ${input.alumnaeCount}
//                   </p>

//                   <p style="margin: 0 0 10px;">
//                     <strong>Additional adults:</strong>
//                     ${input.adultCount}
//                   </p>

//                   <p style="margin: 0 0 10px;">
//                     <strong>Children:</strong>
//                     ${input.childCount}
//                   </p>

//                   <p style="margin: 0 0 10px;">
//                     <strong>Total attendees:</strong>
//                     ${input.totalPeople}
//                   </p>

//                   <p style="margin: 0;">
//                     <strong>Amount paid:</strong>
//                     ${formatAmount(input.amountPaid)}
//                   </p>
//                 </div>

//                 <p
//                   style="
//                     margin-top: 24px;
//                     color: #4b5563;
//                     font-size: 14px;
//                   "
//                 >
//                   One QR ticket covers the complete
//                   booking. Please arrive together with
//                   the attendees included in this
//                   registration.
//                 </p>

//                 <p
//                   style="
//                     margin-top: 24px;
//                     color: #6b7280;
//                     font-size: 13px;
//                   "
//                 >
//                   Event date: 28 August 2026
//                 </p>
//               </div>
//             </div>
//           </body>
//         </html>
//       `,

//     attachments: [
//       {
//         filename: `${input.registrationId}-ticket.png`,
//         content: qrImage,
//         contentId: "ticket-qr",
//       },
//     ],
//   });

//   if (error) {
//     throw new Error(error.message || "Unable to send the ticket email.");
//   }

//   if (!data?.id) {
//     throw new Error("Resend did not return an email ID.");
//   }

//   return data.id;
// }

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
