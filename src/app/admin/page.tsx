"use client";

import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { firebaseAuth } from "@/lib/firebase-client";
import { formatCurrency } from "@/lib/pricing";

type RegistrationStatus = "pending" | "approved" | "rejected";

type RegistrationListItem = {
  registrationId: string;
  fullName: string;
  email: string;
  phone: string;
  batchYear: string;

  adultCount: number;
  childCount: number;
  totalPeople: number;

  expectedAmount: number;
  amountPaid: number;

  status: RegistrationStatus;

  ticketSent: boolean;
  checkedIn: boolean;

  createdAt: string | null;
};

type RegistrationsResponse = {
  success: boolean;
  registrations?: RegistrationListItem[];
  message?: string;
};

function getStatusClasses(status: RegistrationStatus): string {
  if (status === "approved") {
    return "bg-green-100 text-green-800";
  }

  if (status === "rejected") {
    return "bg-red-100 text-red-800";
  }

  return "bg-amber-100 text-amber-800";
}

export default function AdminPage() {
  const router = useRouter();

  const [adminUser, setAdminUser] = useState<User | null>(null);

  const [registrations, setRegistrations] = useState<RegistrationListItem[]>(
    [],
  );

  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  const [isLoading, setIsLoading] = useState(false);

  const [error, setError] = useState("");

  const loadRegistrations = useCallback(async (user: User) => {
    setError("");
    setIsLoading(true);

    try {
      const idToken = await user.getIdToken();

      const response = await fetch("/api/admin/registrations", {
        headers: {
          Authorization: `Bearer ${idToken}`,
        },
      });

      const result = (await response.json()) as RegistrationsResponse;

      if (!response.ok || !result.registrations) {
        setError(result.message ?? "Unable to load registrations.");

        return;
      }

      setRegistrations(result.registrations);
    } catch (error) {
      console.error("Registration loading failed:", error);

      setError("Unable to load registrations.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(firebaseAuth, async (user) => {
      if (!user) {
        setAdminUser(null);
        setIsCheckingAuth(false);

        router.replace("/admin/login");

        return;
      }

      setAdminUser(user);
      setIsCheckingAuth(false);

      await loadRegistrations(user);
    });

    return unsubscribe;
  }, [loadRegistrations, router]);

  async function handleLogout() {
    await signOut(firebaseAuth);

    router.replace("/admin/login");
  }

  async function handleRefresh() {
    if (!adminUser) {
      return;
    }

    await loadRegistrations(adminUser);
  }

  if (isCheckingAuth) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-100">
        <p className="text-gray-600">Checking admin access...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-100 px-4 py-8">
      <section className="mx-auto max-w-6xl">
        <header className="flex flex-col gap-4 rounded-xl bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-gray-500">
              Ceylon Ladies&apos; Campus
            </p>

            <h1 className="mt-1 text-2xl font-bold text-gray-900">
              Reunion registrations
            </h1>

            <p className="mt-1 text-sm text-gray-600">
              Signed in as {adminUser?.email}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={isLoading}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? "Refreshing..." : "Refresh"}
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Sign out
            </button>
          </div>
        </header>

        {error && (
          <div
            role="alert"
            className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        <div className="mt-6 overflow-hidden rounded-xl bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
            <h2 className="font-semibold text-gray-900">Registrations</h2>

            <span className="text-sm text-gray-500">
              {registrations.length} total
            </span>
          </div>

          {isLoading ? (
            <p className="p-6 text-gray-600">Loading registrations...</p>
          ) : registrations.length === 0 ? (
            <p className="p-6 text-gray-600">No registrations found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-250 text-left text-sm">
                <thead className="bg-gray-50 text-gray-600">
                  <tr>
                    <th className="px-6 py-3 font-medium">Participant</th>

                    <th className="px-6 py-3 font-medium">Batch</th>

                    <th className="px-6 py-3 font-medium">People</th>

                    <th className="px-6 py-3 font-medium">Expected</th>

                    <th className="px-6 py-3 font-medium">Paid</th>

                    <th className="px-6 py-3 font-medium">Status</th>

                    <th className="px-6 py-3 font-medium">Ticket</th>

                    <th className="px-6 py-3 font-medium">Check-in</th>

                    <th className="px-6 py-3 font-medium">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-200">
                  {registrations.map((registration) => (
                    <tr
                      key={registration.registrationId}
                      className="text-gray-700 hover:bg-gray-50"
                    >
                      <td className="px-6 py-4">
                        <p className="font-medium text-gray-900">
                          {registration.fullName}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {registration.registrationId}
                        </p>
                      </td>

                      <td className="px-6 py-4">{registration.batchYear}</td>

                      <td className="px-6 py-4">{registration.totalPeople}</td>

                      <td className="px-6 py-4">
                        {formatCurrency(registration.expectedAmount)}
                      </td>

                      <td className="px-6 py-4">
                        {formatCurrency(registration.amountPaid)}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusClasses(
                            registration.status,
                          )}`}
                        >
                          {registration.status}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        {registration.ticketSent ? "Sent" : "Not sent"}
                      </td>

                      <td className="px-6 py-4">
                        {registration.checkedIn
                          ? "Checked in"
                          : "Not checked in"}
                      </td>

                      <td className="px-6 py-4">
                        <Link
                          href={`/admin/registrations/${registration.registrationId}`}
                          className="inline-flex rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
