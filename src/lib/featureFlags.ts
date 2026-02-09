export type UiVariant = 'A' | 'B' | 'C';

function readBool(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined) return fallback;
  return value.toLowerCase() === 'true';
}

export function getUiVariant(): UiVariant {
  const value = process.env.NEXT_PUBLIC_UI_VARIANT?.toUpperCase();
  if (value === 'B' || value === 'C') return value;
  return 'A';
}

export const featureFlags = {
  uiVariant: getUiVariant(),
  enablePhoneGating: readBool(process.env.NEXT_PUBLIC_ENABLE_PHONE_GATING, false),
  enablePremium: readBool(process.env.NEXT_PUBLIC_ENABLE_PREMIUM, true),
  enableBoosts: readBool(process.env.NEXT_PUBLIC_ENABLE_BOOSTS, true),
};
