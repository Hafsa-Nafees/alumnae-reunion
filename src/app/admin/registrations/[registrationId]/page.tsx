"use client";

import { onAuthStateChanged, type User } from "firebase/auth";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { firebaseAuth } from "@/lib/firebase-client";
import { formatCurrency } from "@/lib/pricing";

type RegistrationDetails = {
  registrationId: string;

  fullName: string;
  email: string;
  phone: string;
  batchYear: string;

  hasAdditionalAttendees: boolean;
  guestPurpose: string | null;

  alumnaeCount: number;
  adultCount: number;
  childCount: number;
  totalPeople: number;

  alumnaeAmount: number;
  adultAmount: number;
  childAmount: number;

  expectedAmount: number;
  amountPaid: number;

  receiptOriginalName: string;
  receiptUrl: string | null;

  status: "pending" | "approved" | "rejected";

  rejectionReason: string | null;

  ticketSent: boolean;
  checkedIn: boolean;

  createdAt: string | null;
};

type RegistrationResponse = {
  success: boolean;
  registration?: RegistrationDetails;
  message?: string;
};

export default function RegistrationDetailsPage() {
  const router = useRouter();

  const params = useParams<{
    registrationId: string;
  }>();

  const registrationId = params.registrationId;

  const [registration, setRegistration] = useState<RegistrationDetails | null>(
    null,
  );

  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  const [isLoading, setIsLoading] = useState(false);

  const [error, setError] = useState("");

  async function loadRegistration(user: User, currentRegistrationId: string) {
    setError("");
    setIsLoading(true);

    try {
      const idToken = await user.getIdToken();

      const response = await fetch(
        `/api/admin/registrations/${currentRegistrationId}`,
        {
          headers: {
            Authorization: `Bearer ${idToken}`,
          },
        },
      );

      const result = (await response.json()) as RegistrationResponse;

      if (!response.ok || !result.registration) {
        setError(result.message ?? "Unable to load registration.");

        return;
      }

      setRegistration(result.registration);
    } catch (error) {
      console.error("Registration loading failed:", error);

      setError("Unable to load registration.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(firebaseAuth, async (user) => {
      if (!user) {
        setIsCheckingAuth(false);
        router.replace("/admin/login");
        return;
      }

      setIsCheckingAuth(false);

      await loadRegistration(user, registrationId);
    });

    return unsubscribe;
  }, [registrationId, router]);

  if (isCheckingAuth || isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-100">
        <p className="text-gray-600">Loading registration...</p>
      </main>
    );
  }

  if (error || !registration) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-100 px-4">
        <section className="w-full max-w-lg rounded-xl bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-bold text-gray-900">
            Unable to load registration
          </h1>

          <p className="mt-3 text-gray-600">
            {error || "Registration was not found."}
          </p>

          <Link
            href="/admin"
            className="mt-6 inline-block font-medium text-blue-700 hover:underline"
          >
            Return to registrations
          </Link>
        </section>
      </main>
    );
  }

  const paymentMatches =
    registration.amountPaid === registration.expectedAmount;

  return (
    <main className="min-h-screen bg-gray-100 px-4 py-8">
      <section className="mx-auto max-w-4xl">
        <div className="mb-5">
          <Link
            href="/admin"
            className="text-sm font-medium text-blue-700 hover:underline"
          >
            ← Back to registrations
          </Link>
        </div>

        <header className="rounded-xl bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-wide text-gray-500">
            Registration
          </p>

          <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {registration.fullName}
              </h1>

              <p className="mt-1 text-sm text-gray-500">
                {registration.registrationId}
              </p>
            </div>

            <span className="w-fit rounded-full bg-gray-100 px-3 py-1 text-sm font-medium capitalize text-gray-700">
              {registration.status}
            </span>
          </div>
        </header>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <section className="rounded-xl bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900">
              Alumnae details
            </h2>

            <dl className="mt-5 space-y-4">
              <div>
                <dt className="text-sm text-gray-500">Full name</dt>

                <dd className="mt-1 font-medium text-gray-900">
                  {registration.fullName}
                </dd>
              </div>

              <div>
                <dt className="text-sm text-gray-500">Email</dt>

                <dd className="mt-1 text-gray-900">{registration.email}</dd>
              </div>

              <div>
                <dt className="text-sm text-gray-500">WhatsApp / mobile</dt>

                <dd className="mt-1 text-gray-900">{registration.phone}</dd>
              </div>

              <div>
                <dt className="text-sm text-gray-500">Batch / year</dt>

                <dd className="mt-1 text-gray-900">{registration.batchYear}</dd>
              </div>
            </dl>
          </section>

          <section className="rounded-xl bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900">Attendance</h2>

            <dl className="mt-5 space-y-4">
              <div className="flex justify-between gap-4">
                <dt className="text-gray-600">Alumnae</dt>

                <dd className="font-medium text-gray-900">
                  {registration.alumnaeCount}
                </dd>
              </div>

              <div className="flex justify-between gap-4">
                <dt className="text-gray-600">Additional adults</dt>

                <dd className="font-medium text-gray-900">
                  {registration.adultCount}
                </dd>
              </div>

              <div className="flex justify-between gap-4">
                <dt className="text-gray-600">Children</dt>

                <dd className="font-medium text-gray-900">
                  {registration.childCount}
                </dd>
              </div>

              <div className="border-t border-gray-200 pt-4">
                <div className="flex justify-between gap-4">
                  <dt className="font-medium text-gray-700">Total people</dt>

                  <dd className="font-bold text-gray-900">
                    {registration.totalPeople}
                  </dd>
                </div>
              </div>

              {registration.guestPurpose && (
                <div>
                  <dt className="text-sm text-gray-500">Joining participant</dt>

                  <dd className="mt-1 text-gray-900">
                    {registration.guestPurpose}
                  </dd>
                </div>
              )}
            </dl>
          </section>
        </div>

        <section className="mt-6 rounded-xl bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900">
            Payment details
          </h2>

          <div className="mt-5 grid gap-6 md:grid-cols-2">
            <div className="space-y-3 rounded-lg bg-gray-50 p-5">
              <div className="flex justify-between gap-4">
                <span className="text-gray-600">Alumnae</span>

                <span className="font-medium">
                  {formatCurrency(registration.alumnaeAmount)}
                </span>
              </div>

              {registration.adultCount > 0 && (
                <div className="flex justify-between gap-4">
                  <span className="text-gray-600">Adults</span>

                  <span className="font-medium">
                    {formatCurrency(registration.adultAmount)}
                  </span>
                </div>
              )}

              {registration.childCount > 0 && (
                <div className="flex justify-between gap-4">
                  <span className="text-gray-600">Children</span>

                  <span className="font-medium">
                    {formatCurrency(registration.childAmount)}
                  </span>
                </div>
              )}

              <div className="border-t border-gray-200 pt-3">
                <div className="flex justify-between gap-4">
                  <span className="font-bold text-gray-900">
                    Expected total
                  </span>

                  <span className="font-bold text-gray-900">
                    {formatCurrency(registration.expectedAmount)}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <p className="text-sm text-gray-500">Amount paid</p>

              <p className="mt-1 text-2xl font-bold text-gray-900">
                {formatCurrency(registration.amountPaid)}
              </p>

              <p
                className={`mt-3 text-sm font-medium ${
                  paymentMatches ? "text-green-700" : "text-amber-700"
                }`}
              >
                {paymentMatches
                  ? "Amount matches the expected total."
                  : "Amount does not match the expected total."}
              </p>

              <div className="mt-6">
                {registration.receiptUrl ? (
                  <a
                    href={registration.receiptUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex rounded-lg bg-gray-900 px-4 py-2.5 font-medium text-white hover:bg-gray-800"
                  >
                    View payment receipt
                  </a>
                ) : (
                  <p className="text-sm text-red-700">
                    Payment receipt is unavailable.
                  </p>
                )}
              </div>

              <p className="mt-3 text-xs text-gray-500">
                The secure receipt link expires shortly.
              </p>
            </div>
          </div>
        </section>
      </section>
    </main>
  );
}
