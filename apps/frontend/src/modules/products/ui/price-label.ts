import { formatPrice, type Price } from "../domain/price";

/** The formatted price, or the placeholder while the price is not decided. */
export function priceLabel(
  price: Price | null,
  intlLocale: string,
  placeholder: string,
): string {
  return price === null ? placeholder : formatPrice(price, intlLocale);
}
