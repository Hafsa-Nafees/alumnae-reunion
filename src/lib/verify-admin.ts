import "server-only";

import { adminAuth } from "@/lib/firebase-admin";

const ADMIN_EMAIL = "hafsanafees21@gmail.com";

export async function verifyAdminToken(authorizationHeader: string | null) {
  if (!authorizationHeader?.startsWith("Bearer ")) {
    throw new Error("Missing authentication token.");
  }

  const idToken = authorizationHeader.slice("Bearer ".length);

  const decodedToken = await adminAuth.verifyIdToken(idToken);

  const email = decodedToken.email?.toLowerCase();

  if (!email || email !== ADMIN_EMAIL.toLowerCase()) {
    throw new Error("This user is not an authorized administrator.");
  }

  return decodedToken;
}
