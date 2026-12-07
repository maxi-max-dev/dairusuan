export declare const UNIT_NAMES: readonly ["CNY", "CNY/year", "CNY/month", "CNY/day", "CNY/hour", "CNY/km", "CNY/L", "CNY/kWh", "CNY/GB", "CNY/unit", "km", "km/year", "L/km", "kWh", "kWh/km", "kWh/year", "kWh/day", "kWh/hour", "GB", "GB/month", "year", "month", "week", "day", "day/year", "hour", "hour/day", "unit", "unit/year", "unit/month", "unit/week", "unit/day", "1", "ratio_nominal_annual", "ratio_effective_annual"];
export type UnitName = (typeof UNIT_NAMES)[number];
export declare function isUnit(value: string): value is UnitName;
export declare function dimension(unit: string): Record<string, number> | null;
export declare function sameDimension(a: string, b: string): boolean;
export declare function multiplyDimensions(a: string, b: string): Record<string, number> | null;
export declare function divideDimensions(a: string, b: string): Record<string, number> | null;
export declare function dimensionMatches(unit: string, dim: Record<string, number>): boolean;
export interface InterpretedQuantity {
    canonicalUnit: UnitName;
    canonicalValue: string;
    displayUnit: string;
    toCanonicalFactor: string;
    displayValue: string;
}
export declare function normalizeNumericText(raw: string): string;
export declare function interpretQuantity(rawText: string, rawUnit: string): InterpretedQuantity;
export declare function toCanonical(displayValue: string, factor: string): string;
export declare function toDisplay(canonicalValue: string, factor: string): string;
