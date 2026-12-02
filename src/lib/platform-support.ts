export const PLATFORM_SUPPORT_BANK = {
  bank_name: "Opay",
  account_number: "9036413395",
  account_name: "David Damilola",
} as const;

export const TIP_PRESETS = [500, 1000, 2500, 5000] as const;

export function shouldOfferPlatformTip(amount: number, remaining: number) {
  return Number.isFinite(amount) && Number.isFinite(remaining) && remaining > 0 && amount >= remaining;
}