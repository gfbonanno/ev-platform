export type Currency = "EUR";

export type Price = {
  amount: number;
  currency: Currency;
};

/**
 * Formats a price for a locale: "€197" in English, "197 €" in Czech.
 * Cents appear only when the amount has them.
 */
export function formatPrice(price: Price, intlLocale: string): string {
  return new Intl.NumberFormat(intlLocale, {
    style: "currency",
    currency: price.currency,
    minimumFractionDigits: Number.isInteger(price.amount) ? 0 : 2,
  }).format(price.amount);
}
