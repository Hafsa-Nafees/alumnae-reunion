export type RegistrationStatus = "pending" | "approved" | "rejected";

export type RegistrationFormInput = {
  fullName: string;
  email: string;
  phone: string;
  batchYear: string;

  hasAdditionalAttendees: boolean;
  guestPurpose: string | null;

  adultCount: number;
  childCount: number;

  amountPaid: number;
};

export type Registration = {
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

  receiptPublicId: string;
  receiptAssetId: string;
  receiptFormat: string;
  receiptBytes: number;
  receiptOriginalName: string;
  receiptContentType: string;

  status: RegistrationStatus;
  rejectionReason: string | null;

  qrToken: string | null;
  ticketSent: boolean;
  ticketSentAt: string | null;

  checkedIn: boolean;
  checkedInAt: string | null;
  checkedInDeviceId: string | null;

  createdAt: string;
  updatedAt: string;
};
