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
