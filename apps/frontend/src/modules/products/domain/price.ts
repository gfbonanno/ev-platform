export type Currency = "EUR";

export type Price = {
  amount: number;
  currency: Currency;
};

/** Shown while the business has not decided the price yet. */
export const PRICE_PLACEHOLDER = "[Precio]";

export function formatPrice(price: Price | null): string {
  if (price === null) {
    return PRICE_PLACEHOLDER;
  }
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: price.currency,
    minimumFractionDigits: Number.isInteger(price.amount) ? 0 : 2,
  }).format(price.amount);
}
