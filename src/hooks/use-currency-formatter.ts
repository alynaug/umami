// src/hooks/useCurrencyFormatter.ts
import { useMemo } from "react";

export function useCurrencyFormatter(locale: string, currency: string) {
  return useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        style: "currency",
        currency: currency,
      }),
    [locale, currency],
  );
}
