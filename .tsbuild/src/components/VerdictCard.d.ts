import type { CalcSpec, Report, Scenario } from "../../packages/engine/index.ts";
export declare const VerdictCard: import("react").ForwardRefExoticComponent<{
    spec: CalcSpec;
    scenario: Scenario;
    report: Report;
    shift: {
        arrow: string;
        line: string;
    } | null;
    thresholdHint?: string | null;
    onUndo: () => void;
    onFill: (values: Record<string, string>) => void;
} & import("react").RefAttributes<HTMLElement>>;
