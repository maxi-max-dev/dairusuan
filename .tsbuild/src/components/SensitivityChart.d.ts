import type { CalcSpec, Sensitivity, Series } from "../../packages/engine/index.ts";
export declare function SensitivityChart({ spec, sensitivity, previous, axisValue, metricValue, winner, secondaryValue, authorX, authorY, authorOnCurve, }: {
    spec: CalcSpec;
    sensitivity: Sensitivity | null;
    previous: Series | null;
    axisValue: string;
    metricValue: string | null;
    winner: "A" | "B" | "tie" | null;
    secondaryValue: string | null;
    authorX: string | null;
    authorY: string | null;
    authorOnCurve: boolean;
}): import("react").JSX.Element;
