import Decimal from "decimal.js";
import type { CalcSpec } from "./schema.ts";
export interface PlotPoint {
    x: string;
    y: string;
    marker: "none" | "open" | "closed";
}
export interface PlotSegment {
    points: PlotPoint[];
}
export type Winner = "A" | "B" | "tie";
export interface AxisEvent {
    kind: "crossing" | "jump" | "tieRange" | "touch";
    x0: string;
    x1: string;
    inclusive0: boolean;
    inclusive1: boolean;
    leftWinner: Winner;
    rightWinner: Winner;
    leftValue: string;
    rightValue: string;
    reversal: boolean;
}
export interface Series {
    yLabel: string;
    segments: PlotSegment[];
    events: AxisEvent[];
    samples: {
        x: string;
        y: string;
        winner: Winner;
    }[];
}
export interface Sensitivity {
    sampledOnly: boolean;
    note?: string;
    rootExact: string | null;
    primary: Series;
    secondary?: Series;
}
export declare function probe(spec: CalcSpec, userValues: Record<string, string>, enabledPatchIds: string[], axisInputId: string, x: Decimal, nodeId: string): Decimal | null;
export declare function analyzeAxis(spec: CalcSpec, userValues?: Record<string, string>, enabledPatchIds?: string[], axisIndex?: number): Sensitivity;
