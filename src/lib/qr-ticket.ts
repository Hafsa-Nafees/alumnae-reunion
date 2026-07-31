import "server-only";

import { randomBytes } from "crypto";

import QRCode from "qrcode";

const QR_PREFIX = "CLCQR1";

export function generateQrToken(): string {
  return randomBytes(24).toString("base64url");
}

export function createQrPayload(qrToken: string): string {
  return `${QR_PREFIX}:${qrToken}`;
}

export async function generateQrImage(qrToken: string): Promise<Buffer> {
  const payload = createQrPayload(qrToken);

  return QRCode.toBuffer(payload, {
    type: "png",
    errorCorrectionLevel: "H",
    width: 560,
    margin: 2,
  });
}
