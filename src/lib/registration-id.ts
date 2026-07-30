import { randomBytes } from "crypto";

export function generateRegistrationId(): string {
  const randomPart = randomBytes(4).toString("hex").toUpperCase();

  return `CLC-AR-${randomPart}`;
}
