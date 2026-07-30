import { eventConfig } from "@/config/event";

export function calculatePrice(adultCount: number, childCount: number) {
  const alumnaeCount = eventConfig.attendance.alumnaeCount;

  const alumnaeAmount = alumnaeCount * eventConfig.pricing.alumnae;

  const adultAmount = adultCount * eventConfig.pricing.adult;

  const childAmount = childCount * eventConfig.pricing.child;

  const totalPeople = alumnaeCount + adultCount + childCount;

  const expectedAmount = alumnaeAmount + adultAmount + childAmount;

  return {
    alumnaeCount,
    adultCount,
    childCount,
    totalPeople,
    alumnaeAmount,
    adultAmount,
    childAmount,
    expectedAmount,
  };
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-LK", {
    style: "currency",
    currency: eventConfig.currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}
