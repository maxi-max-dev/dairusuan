import Decimal from "decimal.js";
import type { InputDef } from "../packages/engine/index.ts";
import { toCanonical, toDisplay } from "../packages/engine/index.ts";

export function placesOf(step: string): number {
  const index = step.indexOf(".");
  return index < 0 ? 0 : step.length - index - 1;
}

export function displayNumber(canonical: string, input: Pick<InputDef, "toCanonicalFactor" | "displayStep">): string {
  return new Decimal(toDisplay(canonical, input.toCanonicalFactor)).toFixed(placesOf(input.displayStep));
}

export function parseDisplay(text: string, input: Pick<InputDef, "toCanonicalFactor">): string | null {
  try {
    return toCanonical(text, input.toCanonicalFactor);
  } catch {
    return null;
  }
}

export function formatYen(value: string): string {
  const amount = new Decimal(value).toDecimalPlaces(2);
  const body = amount.abs().toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return amount.isNeg() ? `−¥${body}` : `¥${body}`;
}

export function formatPlain(value: string, places = 2): string {
  const amount = new Decimal(value).toDecimalPlaces(places);
  const body = amount.abs().toFixed(places).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return amount.isNeg() ? `−${body}` : body;
}

export function sameQty(left: string, right: string): boolean {
  return new Decimal(left).eq(right);
}

export function clampCanonical(value: string, min: string, max: string): string {
  const amount = new Decimal(value);
  if (amount.lt(min)) return new Decimal(min).toFixed();
  if (amount.gt(max)) return new Decimal(max).toFixed();
  return amount.toFixed();
}

export function charCount(text: string): number {
  return Array.from(text).length;
}
