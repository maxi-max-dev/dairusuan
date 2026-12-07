import type { CalcSpec } from "./schema.ts";
export interface LedgerRow {
    id: string;
    label: string;
    amount: string;
    unit: string;
    patchId: string | null;
    highlight: boolean;
}
export interface Scenario {
    ok: boolean;
    missing: {
        inputId: string;
        label: string;
        message: string;
    }[];
    errors: {
        code: string;
        message: string;
    }[];
    values: Record<string, string>;
    inputs: Record<string, string>;
    metric: string | null;
    winner: "A" | "B" | "tie" | null;
    ledger: LedgerRow[];
}
export interface Check {
    exampleId: string;
    label: string;
    targetNodeId: string;
    expected: string;
    actual: string | null;
    diff: string | null;
    tolerance: string;
    pass: boolean;
    code: string;
}
export interface Report {
    status: "verified" | "conditional" | "blocked";
    reasons: {
        code: string;
        message: string;
    }[];
    missing: Scenario["missing"];
    checks: Check[];
    author: Scenario;
}
export declare function reachableInputs(spec: CalcSpec, nodeId: string): Set<string>;
export declare function resolveInputs(spec: CalcSpec, userValues: Record<string, string>, enabledPatchIds: string[]): {
    inputs: Record<string, string>;
    missing: Scenario["missing"];
    errors: Scenario["errors"];
};
export declare function evaluateScenario(spec: CalcSpec, choices?: {
    userValues?: Record<string, string>;
    enabledPatchIds?: string[];
}): Scenario;
export declare function compareCheck(actualRaw: string, expectedRaw: string, precision: "fen" | "yuan" | "approx"): Omit<Check, "exampleId" | "label" | "targetNodeId">;
export declare function buildReport(spec: CalcSpec): Report;
