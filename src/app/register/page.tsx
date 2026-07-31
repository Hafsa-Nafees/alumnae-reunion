"use client";

import { useState } from "react";

import { eventConfig } from "../../config/event";
import { calculatePrice, formatCurrency } from "../../lib/pricing";

type RegistrationResponse = {
  success: boolean;
  message: string;
  registrationId?: string;
};

export default function RegistrationPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [batchYear, setBatchYear] = useState("");

  const [hasAdditionalAttendees, setHasAdditionalAttendees] = useState(false);

  const [guestPurpose, setGuestPurpose] = useState("");
  const [adultCount, setAdultCount] = useState(0);
  const [childCount, setChildCount] = useState(0);

  const [amountPaid, setAmountPaid] = useState("");
  const [receipt, setReceipt] = useState<File | null>(null);
  const [informationConfirmed, setInformationConfirmed] = useState(false);

  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registrationId, setRegistrationId] = useState("");

  const price = calculatePrice(adultCount, childCount);

  function handleAdditionalAttendeesChange(value: boolean) {
    setFormError("");
    setHasAdditionalAttendees(value);

    if (!value) {
      setGuestPurpose("");
      setAdultCount(0);
      setChildCount(0);
    }
  }

  function handleReceiptChange(event: React.ChangeEvent<HTMLInputElement>) {
    setFormError("");

    const file = event.target.files?.[0];

    if (!file) {
      setReceipt(null);
      return;
    }

    const allowedTypes: readonly string[] = eventConfig.receipt.acceptedTypes;

    const maximumSize = eventConfig.receipt.maximumSizeInBytes;

    if (!allowedTypes.includes(file.type)) {
      setReceipt(null);
      event.target.value = "";

      setFormError("Please upload a JPG, PNG or WEBP receipt image.");

      return;
    }

    if (file.size > maximumSize) {
      setReceipt(null);
      event.target.value = "";

      setFormError("The receipt image must be smaller than 5 MB.");

      return;
    }

    setReceipt(file);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    const paidAmount = Number(amountPaid);

    if (!fullName.trim()) {
      setFormError("Please enter your full name.");
      return;
    }

    if (!email.trim()) {
      setFormError("Please enter your email address.");
      return;
    }

    if (!phone.trim()) {
      setFormError("Please enter your WhatsApp or mobile number.");
      return;
    }

    if (!batchYear.trim()) {
      setFormError("Please enter your batch or year.");
      return;
    }

    if (hasAdditionalAttendees && adultCount === 0 && childCount === 0) {
      setFormError("Please enter at least one additional adult or child.");
      return;
    }

    if (hasAdditionalAttendees && !guestPurpose.trim()) {
      setFormError("Please mention who will be joining you.");
      return;
    }

    if (
      !Number.isInteger(adultCount) ||
      adultCount < 0 ||
      adultCount > eventConfig.attendance.maximumAdditionalAdults
    ) {
      setFormError("Additional adult count must be between 0 and 2.");
      return;
    }

    if (!Number.isInteger(childCount) || childCount < 0) {
      setFormError("Child count must be a non-negative whole number.");
      return;
    }

    if (!Number.isFinite(paidAmount) || paidAmount <= 0) {
      setFormError("Please enter a valid amount paid.");
      return;
    }

    if (!receipt) {
      setFormError("Please upload the payment receipt.");
      return;
    }

    if (!informationConfirmed) {
      setFormError("Please confirm that the provided information is correct.");
      return;
    }

    const requestData = new FormData();

    requestData.append("fullName", fullName.trim());

    requestData.append("email", email.trim().toLowerCase());

    requestData.append("phone", phone.trim());

    requestData.append("batchYear", batchYear.trim());

    requestData.append(
      "hasAdditionalAttendees",
      String(hasAdditionalAttendees),
    );

    requestData.append(
      "guestPurpose",
      hasAdditionalAttendees ? guestPurpose.trim() : "",
    );

    requestData.append("adultCount", String(adultCount));

    requestData.append("childCount", String(childCount));

    requestData.append("amountPaid", String(paidAmount));

    requestData.append("receipt", receipt);

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/register", {
        method: "POST",
        body: requestData,
      });

      const result = (await response.json()) as RegistrationResponse;

      if (!response.ok || !result.registrationId) {
        setFormError(result.message || "Unable to submit the registration.");

        return;
      }

      setRegistrationId(result.registrationId);
    } catch (error) {
      console.error("Registration request failed:", error);

      setFormError("Unable to connect to the server. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (registrationId) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-100 px-4 py-10">
        <section className="w-full max-w-lg rounded-xl bg-white p-8 text-center shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-wide text-gray-500">
            Ceylon Ladies&apos; Campus
          </p>

          <h1 className="mt-2 text-2xl font-bold text-gray-900">
            Registration submitted
          </h1>

          <p className="mt-4 text-gray-600">
            Your registration and payment receipt have been submitted
            successfully.
          </p>

          <p className="mt-2 text-gray-600">
            Your payment will be verified by the Alumnae Guild.
          </p>

          <div className="mt-6 rounded-lg bg-gray-100 p-4">
            <p className="text-sm text-gray-600">Registration ID</p>

            <p className="mt-1 text-xl font-bold text-gray-900">
              {registrationId}
            </p>
          </div>

          <p className="mt-5 text-sm text-gray-500">
            Keep this registration ID for reference. Your QR ticket will be
            emailed after payment approval.
          </p>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[linear-gradient(135deg,#f8fafc_0%,#eef2ff_100%)] px-4 py-8 sm:px-6 lg:px-8">
      <section className="mx-auto max-w-3xl overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-[0_20px_60px_-20px_rgba(15,23,42,0.25)]">
        <div className="bg-linear-to-r from-gray-900 via-gray-800 to-gray-700 px-6 py-8 text-white sm:px-8">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-gray-300">
            Ceylon Ladies&apos; Campus
          </p>

          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
            {eventConfig.name}
          </h1>

          <p className="mt-3 max-w-2xl text-sm text-gray-200 sm:text-base">
            Complete the form below to reserve your place for the reunion and
            share your payment details.
          </p>
        </div>

        <form className="space-y-8 px-6 py-8 sm:px-8" onSubmit={handleSubmit}>
          <div className="rounded-2xl border border-gray-200 bg-gray-50/70 p-5 sm:p-6">
            <h2 className="text-xl font-semibold text-gray-900">
              Alumnae details
            </h2>

            <div className="mt-5 grid gap-5">
              <div>
                <label
                  htmlFor="fullName"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Full name
                </label>

                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-gray-900 outline-none focus:border-gray-600"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Email address
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-gray-900 outline-none focus:border-gray-600"
                  required
                />

                <p className="mt-1.5 text-sm text-gray-500">
                  Your QR ticket will be sent to this email.
                </p>
              </div>

              <div>
                <label
                  htmlFor="phone"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  WhatsApp / mobile number
                </label>

                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-gray-900 outline-none focus:border-gray-600"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="batchYear"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Batch / year
                </label>

                <input
                  id="batchYear"
                  name="batchYear"
                  type="text"
                  value={batchYear}
                  onChange={(event) => setBatchYear(event.target.value)}
                  placeholder="Example: 2010 A/L"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-gray-900 outline-none focus:border-gray-600"
                  required
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
            <h2 className="text-xl font-semibold text-gray-900">
              Attendance details
            </h2>

            <div className="mt-5 rounded-xl border border-gray-200 bg-gray-50 p-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-medium text-gray-900">Alumnae member</p>

                  <p className="text-sm text-gray-500">
                    Your registration includes one alumnae ticket.
                  </p>
                </div>

                <p className="font-semibold text-gray-900">
                  {formatCurrency(eventConfig.pricing.alumnae)}
                </p>
              </div>
            </div>

            <fieldset className="mt-6">
              <legend className="text-sm font-medium text-gray-700">
                Will anyone else be joining you?
              </legend>

              <div className="mt-3 flex flex-wrap gap-6">
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="hasAdditionalAttendees"
                    checked={!hasAdditionalAttendees}
                    onChange={() => handleAdditionalAttendeesChange(false)}
                  />

                  <span className="text-gray-700">No</span>
                </label>

                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="hasAdditionalAttendees"
                    checked={hasAdditionalAttendees}
                    onChange={() => handleAdditionalAttendeesChange(true)}
                  />

                  <span className="text-gray-700">Yes</span>
                </label>
              </div>
            </fieldset>

            {hasAdditionalAttendees && (
              <div className="mt-6 grid gap-5 rounded-xl border border-gray-200 bg-gray-50 p-4 sm:p-5">
                <div>
                  <label
                    htmlFor="guestPurpose"
                    className="mb-2 block text-sm font-medium text-gray-700"
                  >
                    Who will be joining you?
                  </label>

                  <input
                    id="guestPurpose"
                    name="guestPurpose"
                    type="text"
                    value={guestPurpose}
                    onChange={(event) => setGuestPurpose(event.target.value)}
                    placeholder="Example: Mother and child"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-gray-900 outline-none focus:border-gray-600"
                    required
                  />
                </div>

                <div>
                  <label
                    htmlFor="adultCount"
                    className="mb-2 block text-sm font-medium text-gray-700"
                  >
                    Number of additional adults
                  </label>

                  <select
                    id="adultCount"
                    name="adultCount"
                    value={adultCount}
                    onChange={(event) =>
                      setAdultCount(Number(event.target.value))
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-gray-900 outline-none focus:border-gray-600"
                  >
                    <option value={0}>0 adults — {formatCurrency(0)}</option>

                    <option value={1}>
                      1 adult — {formatCurrency(eventConfig.pricing.adult)}
                    </option>

                    <option value={2}>
                      2 adults — {formatCurrency(eventConfig.pricing.adult * 2)}
                    </option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="childCount"
                    className="mb-2 block text-sm font-medium text-gray-700"
                  >
                    Number of children
                  </label>

                  <input
                    id="childCount"
                    name="childCount"
                    type="number"
                    min={0}
                    step={1}
                    value={childCount}
                    onChange={(event) => {
                      const value = Number(event.target.value);

                      setChildCount(
                        Number.isFinite(value)
                          ? Math.max(0, Math.floor(value))
                          : 0,
                      );
                    }}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-gray-900 outline-none focus:border-gray-600"
                  />

                  <p className="mt-1.5 text-sm text-gray-500">
                    Each child costs {formatCurrency(eventConfig.pricing.child)}
                    .
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-gray-200 bg-gray-50/80 p-5 sm:p-6">
            <h2 className="text-xl font-semibold text-gray-900">
              Payment summary
            </h2>

            <div className="mt-5 space-y-3 rounded-xl bg-white p-5 shadow-sm">
              <div className="flex justify-between gap-4">
                <span className="text-gray-600">Alumnae member</span>

                <span className="font-medium text-gray-900">
                  1 × {formatCurrency(eventConfig.pricing.alumnae)} ={" "}
                  {formatCurrency(price.alumnaeAmount)}
                </span>
              </div>

              {adultCount > 0 && (
                <div className="flex justify-between gap-4">
                  <span className="text-gray-600">Additional adults</span>

                  <span className="font-medium text-gray-900">
                    {adultCount} × {formatCurrency(eventConfig.pricing.adult)} ={" "}
                    {formatCurrency(price.adultAmount)}
                  </span>
                </div>
              )}

              {childCount > 0 && (
                <div className="flex justify-between gap-4">
                  <span className="text-gray-600">Children</span>

                  <span className="font-medium text-gray-900">
                    {childCount} × {formatCurrency(eventConfig.pricing.child)} ={" "}
                    {formatCurrency(price.childAmount)}
                  </span>
                </div>
              )}

              <div className="border-t border-gray-200 pt-3">
                <div className="flex justify-between gap-4">
                  <span className="font-medium text-gray-700">
                    Total attendees
                  </span>

                  <span className="font-semibold text-gray-900">
                    {price.totalPeople}
                  </span>
                </div>

                <div className="mt-2 flex justify-between gap-4 text-lg">
                  <span className="font-bold text-gray-900">Total payable</span>

                  <span className="font-bold text-gray-900">
                    {formatCurrency(price.expectedAmount)}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6">
              <label
                htmlFor="amountPaid"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Amount paid
              </label>

              <input
                id="amountPaid"
                name="amountPaid"
                type="number"
                min={0}
                step={1}
                value={amountPaid}
                onChange={(event) => setAmountPaid(event.target.value)}
                placeholder="Enter the paid amount"
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-gray-900 outline-none focus:border-gray-600"
                required
              />

              {amountPaid && Number(amountPaid) !== price.expectedAmount && (
                <p className="mt-2 text-sm font-medium text-amber-700">
                  The amount entered does not match the calculated total. You
                  may still continue, but the payment will be verified by the
                  Alumnae Guild.
                </p>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
            <label
              htmlFor="receipt"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Payment receipt
            </label>

            <input
              id="receipt"
              name="receipt"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleReceiptChange}
              className="block w-full rounded-xl border border-gray-300 bg-gray-50 px-3 py-2.5 text-sm text-gray-700 file:mr-4 file:rounded-md file:border-0 file:bg-gray-200 file:px-4 file:py-2 file:font-medium file:text-gray-700 hover:file:bg-gray-300"
              required
            />

            <p className="mt-1.5 text-sm text-gray-500">
              Upload a JPG, PNG or WEBP image. Maximum size: 5 MB.
            </p>

            {receipt && (
              <div className="mt-3 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800">
                <p className="font-medium">Receipt selected</p>

                <p className="mt-1">{receipt.name}</p>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">
            <label className="flex items-start gap-3">
              <input
                type="checkbox"
                checked={informationConfirmed}
                onChange={(event) =>
                  setInformationConfirmed(event.target.checked)
                }
                className="mt-1"
                required
              />

              <span className="text-sm text-gray-700">
                I confirm that the information, attendee quantities and payment
                details provided are correct.
              </span>
            </label>
          </div>

          {formError && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
            >
              {formError}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-xl bg-gray-900 px-5 py-3.5 font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Submitting..." : "Submit Registration"}
          </button>
        </form>

        <footer className="border-t border-gray-200 bg-gray-50 px-6 py-4 text-center text-sm text-gray-600 sm:px-8">
          <span>Powered by:</span>{" "}
          <a
            href="https://tandhlabs.com"
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-gray-900 transition hover:text-gray-700"
          >
            tandhlabs.com
          </a>
        </footer>
      </section>
    </main>
  );
}
