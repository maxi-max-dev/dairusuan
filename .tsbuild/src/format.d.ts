import type { InputDef } from "../packages/engine/index.ts";
export declare function placesOf(step: string): number;
export declare function displayNumber(canonical: string, input: Pick<InputDef, "toCanonicalFactor" | "displayStep">): string;
export declare function parseDisplay(text: string, input: Pick<InputDef, "toCanonicalFactor">): string | null;
export declare function formatYen(value: string): string;
export declare function formatPlain(value: string, places?: number): string;
export declare function sameQty(left: string, right: string): boolean;
export declare function clampCanonical(value: string, min: string, max: string): string;
export declare function charCount(text: string): number;
