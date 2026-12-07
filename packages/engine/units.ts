import Decimal from "decimal.js";

export const UNIT_NAMES = [
  "CNY",
  "CNY/year",
  "CNY/month",
  "CNY/day",
  "CNY/hour",
  "CNY/km",
  "CNY/L",
  "CNY/kWh",
  "CNY/GB",
  "CNY/unit",
  "km",
  "km/year",
  "L/km",
  "kWh",
  "kWh/km",
  "kWh/year",
  "kWh/day",
  "kWh/hour",
  "GB",
  "GB/month",
  "year",
  "month",
  "week",
  "day",
  "day/year",
  "hour",
  "hour/day",
  "unit",
  "unit/year",
  "unit/month",
  "unit/week",
  "unit/day",
  "1",
  "ratio_nominal_annual",
  "ratio_effective_annual",
] as const;

export type UnitName = (typeof UNIT_NAMES)[number];

const DIM: Record<UnitName, Record<string, number>> = {
  CNY: { CNY: 1 },
  "CNY/year": { CNY: 1, year: -1 },
  "CNY/month": { CNY: 1, month: -1 },
  "CNY/day": { CNY: 1, day: -1 },
  "CNY/hour": { CNY: 1, hour: -1 },
  "CNY/km": { CNY: 1, km: -1 },
  "CNY/L": { CNY: 1, L: -1 },
  "CNY/kWh": { CNY: 1, kWh: -1 },
  "CNY/GB": { CNY: 1, GB: -1 },
  "CNY/unit": { CNY: 1, unit: -1 },
  km: { km: 1 },
  "km/year": { km: 1, year: -1 },
  "L/km": { L: 1, km: -1 },
  kWh: { kWh: 1 },
  "kWh/km": { kWh: 1, km: -1 },
  "kWh/year": { kWh: 1, year: -1 },
  "kWh/day": { kWh: 1, day: -1 },
  "kWh/hour": { kWh: 1, hour: -1 },
  GB: { GB: 1 },
  "GB/month": { GB: 1, month: -1 },
  year: { year: 1 },
  month: { month: 1 },
  week: { week: 1 },
  day: { day: 1 },
  "day/year": { day: 1, year: -1 },
  hour: { hour: 1 },
  "hour/day": { hour: 1, day: -1 },
  unit: { unit: 1 },
  "unit/year": { unit: 1, year: -1 },
  "unit/month": { unit: 1, month: -1 },
  "unit/week": { unit: 1, week: -1 },
  "unit/day": { unit: 1, day: -1 },
  "1": {},
  ratio_nominal_annual: { ratio_nominal: 1 },
  ratio_effective_annual: { ratio_effective: 1 },
};

export function isUnit(value: string): value is UnitName {
  return Object.prototype.hasOwnProperty.call(DIM, value);
}

export function dimension(unit: string): Record<string, number> | null {
  if (!isUnit(unit)) return null;
  return DIM[unit];
}

function clean(dim: Record<string, number>): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [key, value] of Object.entries(dim)) {
    if (value !== 0) out[key] = value;
  }
  return out;
}

export function sameDimension(a: string, b: string): boolean {
  const da = dimension(a);
  const db = dimension(b);
  if (!da || !db) return false;
  const keys = new Set([...Object.keys(da), ...Object.keys(db)]);
  for (const key of keys) {
    if ((da[key] ?? 0) !== (db[key] ?? 0)) return false;
  }
  return true;
}

export function multiplyDimensions(a: string, b: string): Record<string, number> | null {
  const da = dimension(a);
  const db = dimension(b);
  if (!da || !db) return null;
  const out: Record<string, number> = { ...da };
  for (const [key, value] of Object.entries(db)) out[key] = (out[key] ?? 0) + value;
  return clean(out);
}

export function divideDimensions(a: string, b: string): Record<string, number> | null {
  const da = dimension(a);
  const db = dimension(b);
  if (!da || !db) return null;
  const out: Record<string, number> = { ...da };
  for (const [key, value] of Object.entries(db)) out[key] = (out[key] ?? 0) - value;
  return clean(out);
}

export function dimensionMatches(unit: string, dim: Record<string, number>): boolean {
  const own = dimension(unit);
  if (!own) return false;
  const keys = new Set([...Object.keys(own), ...Object.keys(dim)]);
  for (const key of keys) {
    if ((own[key] ?? 0) !== (dim[key] ?? 0)) return false;
  }
  return true;
}

export interface InterpretedQuantity {
  canonicalUnit: UnitName;
  canonicalValue: string;
  displayUnit: string;
  toCanonicalFactor: string;
  displayValue: string;
}

const UNIT_ALIASES: Record<string, { unit: UnitName; factor: string; display: string }> = {
  元: { unit: "CNY", factor: "1", display: "元" },
  万元: { unit: "CNY", factor: "10000", display: "万元" },
  "元/年": { unit: "CNY/year", factor: "1", display: "元/年" },
  "万元/年": { unit: "CNY/year", factor: "10000", display: "万元/年" },
  "元/月": { unit: "CNY/month", factor: "1", display: "元/月" },
  "元/公里": { unit: "CNY/km", factor: "1", display: "元/公里" },
  "元/km": { unit: "CNY/km", factor: "1", display: "元/公里" },
  "元/升": { unit: "CNY/L", factor: "1", display: "元/升" },
  "元/L": { unit: "CNY/L", factor: "1", display: "元/升" },
  "元/度": { unit: "CNY/kWh", factor: "1", display: "元/度" },
  "元/kWh": { unit: "CNY/kWh", factor: "1", display: "元/度" },
  "元/GB": { unit: "CNY/GB", factor: "1", display: "元/GB" },
  公里: { unit: "km", factor: "1", display: "公里" },
  km: { unit: "km", factor: "1", display: "公里" },
  万公里: { unit: "km", factor: "10000", display: "万公里" },
  "公里/年": { unit: "km/year", factor: "1", display: "公里/年" },
  "km/年": { unit: "km/year", factor: "1", display: "公里/年" },
  "km/year": { unit: "km/year", factor: "1", display: "公里/年" },
  "万公里/年": { unit: "km/year", factor: "10000", display: "万公里/年" },
  "L/km": { unit: "L/km", factor: "1", display: "L/km" },
  "升/公里": { unit: "L/km", factor: "1", display: "升/公里" },
  "L/100km": { unit: "L/km", factor: "0.01", display: "L/100km" },
  "升/百公里": { unit: "L/km", factor: "0.01", display: "升/百公里" },
  "升/100公里": { unit: "L/km", factor: "0.01", display: "升/百公里" },
  "kWh/km": { unit: "kWh/km", factor: "1", display: "kWh/km" },
  "度/公里": { unit: "kWh/km", factor: "1", display: "度/公里" },
  "kWh/100km": { unit: "kWh/km", factor: "0.01", display: "kWh/100km" },
  "度/百公里": { unit: "kWh/km", factor: "0.01", display: "度/百公里" },
  "度/100公里": { unit: "kWh/km", factor: "0.01", display: "度/百公里" },
  GB: { unit: "GB", factor: "1", display: "GB" },
  "GB/月": { unit: "GB/month", factor: "1", display: "GB/月" },
  年: { unit: "year", factor: "1", display: "年" },
  月: { unit: "month", factor: "1", display: "月" },
  个月: { unit: "month", factor: "1", display: "个月" },
  期: { unit: "month", factor: "1", display: "期" },
  "%名义年": { unit: "ratio_nominal_annual", factor: "0.01", display: "%" },
  "%有效年": { unit: "ratio_effective_annual", factor: "0.01", display: "%" },
};

export function normalizeNumericText(raw: string): string {
  const folded = raw
    .trim()
    .replace(/，/g, "")
    .replace(/,/g, "")
    .replace(/[０-９]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xff10 + 0x30))
    .replace(/．/g, ".");
  if (!/^-?\d+(\.\d+)?$/.test(folded)) {
    throw new Error(`无法解析数字“${raw}”`);
  }
  return new Decimal(folded).toFixed();
}

export function interpretQuantity(rawText: string, rawUnit: string): InterpretedQuantity {
  const alias = UNIT_ALIASES[rawUnit.replace(/\s+/g, "")];
  if (!alias) throw new Error(`无法识别单位“${rawUnit}”`);
  const displayValue = normalizeNumericText(rawText);
  const canonicalValue = new Decimal(displayValue).mul(alias.factor).toFixed();
  return {
    canonicalUnit: alias.unit,
    canonicalValue,
    displayUnit: alias.display,
    toCanonicalFactor: alias.factor,
    displayValue,
  };
}

export function toCanonical(displayValue: string, factor: string): string {
  return new Decimal(normalizeNumericText(displayValue)).mul(factor).toFixed();
}

export function toDisplay(canonicalValue: string, factor: string): string {
  const factorDec = new Decimal(factor);
  if (factorDec.isZero()) throw new Error("换算系数不能为 0");
  return new Decimal(canonicalValue).div(factorDec).toFixed();
}
