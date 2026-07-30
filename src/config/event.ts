export const eventConfig = {
  name: "Alumnae Reunion CLC",
  eventDate: "2026-08-28",
  registrationClosingDate: "2026-08-05",

  pricing: {
    alumnae: 4000,
    adult: 2500,
    child: 1500,
  },

  attendance: {
    alumnaeCount: 1,
    maximumAdditionalAdults: 2,
  },

  currency: "LKR",

  receipt: {
    maximumSizeInBytes: 5 * 1024 * 1024,
    acceptedTypes: ["image/jpeg", "image/png", "image/webp"],
  },
} as const;
