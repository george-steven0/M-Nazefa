// The "max" data checks the digits of each country; the default one lets short numbers through
import {
  getCountries,
  getCountryCallingCode,
  parsePhoneNumberFromString,
  type CountryCode,
} from "libphonenumber-js/max";

export type { CountryCode };

export const DEFAULT_COUNTRY: CountryCode = "EG";

export const callingCode = (country: CountryCode) =>
  `+${getCountryCallingCode(country)}`;

/** Every country with its calling code: Egypt first, the rest by name */
export const countryOptions = (lang: string) => {
  const names = new Intl.DisplayNames([lang], { type: "region" });
  const englishNames = new Intl.DisplayNames(["en"], { type: "region" });
  return getCountries()
    .map((country) => {
      const name = names.of(country) ?? country;
      return {
        value: country,
        label: name,
        search: `${name} ${englishNames.of(country)} ${country} ${callingCode(country)}`.toLowerCase(),
      };
    })
    .sort(
      (a, b) =>
        Number(b.value === DEFAULT_COUNTRY) - Number(a.value === DEFAULT_COUNTRY) ||
        a.label.localeCompare(b.label, lang),
    );
};

/**
 * WhatsApp numbers are stored as digits only, calling code included (201001234567).
 * Returns that form, or null when the number is not valid for the country.
 */
export const toWhatsAppNumber = (
  value: string | number | undefined,
  country: CountryCode = DEFAULT_COUNTRY,
) => {
  const phone = parsePhoneNumberFromString(String(value ?? ""), country);
  return phone?.isValid() ? phone.number.slice(1) : null;
};

/** Splits a stored WhatsApp number into its country and local part */
export const fromWhatsAppNumber = (stored?: string | number | null) => {
  const digits = String(stored ?? "").replace(/^\+/, "");
  const phone = parsePhoneNumberFromString(`+${digits}`);
  if (phone?.country) {
    return { country: phone.country, number: String(phone.nationalNumber) };
  }
  // Old or incomplete numbers were all entered as Egyptian
  return { country: DEFAULT_COUNTRY, number: digits.replace(/^20/, "") };
};
