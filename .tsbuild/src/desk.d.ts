import Decimal from "decimal.js";
import type { CalcSpec, Report, Scenario } from "../packages/engine/index.ts";
export type OriginName = CalcSpec["origin"];
export declare function originName(origin: string): {
    word: string;
    token: OriginName | string;
};
export declare function statusMark(status: Report["status"]): {
    symbol: string;
    text: string;
    tone: "ok" | "wait" | "stop";
};
export declare function deltaSum(spec: CalcSpec, inputId: string, enabled: string[]): Decimal;
export declare function preDelta(effective: string, delta: Decimal): string;
export declare function fillPeriod(spec: CalcSpec, inputs: Record<string, string>): string;
export declare function winnerPhrase(spec: CalcSpec, winner: "A" | "B" | "tie"): string;
export declare function heroLine(spec: CalcSpec, scenario: Scenario): string | null;
export declare function shiftCopy(spec: CalcSpec, before: Scenario, after: Scenario): {
    arrow: string;
    line: string;
} | null;
export declare function authorMatchesCurve(spec: CalcSpec, inputs: Record<string, string>): boolean;
export declare function controlsForSpan(spec: CalcSpec, spanId: string): {
    id: string;
    label: string;
}[];
export declare function gapSentence(spec: CalcSpec, missing: Report["missing"]): string;
export declare function replyDraft(options: {
    spec: CalcSpec;
    scenario: Scenario;
    report: Report;
    touched: string[];
    enabled: string[];
}): string;
