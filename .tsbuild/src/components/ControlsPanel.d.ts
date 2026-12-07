import type { CalcSpec, Scenario } from "../../packages/engine/index.ts";
export declare function ControlsPanel({ spec, scenario, touched, enabled, hotControl, onCommit, onRestore, onQuote, onToggle, onDrag, slot, }: {
    spec: CalcSpec;
    scenario: Scenario;
    touched: string[];
    enabled: string[];
    hotControl: string | null;
    onCommit: (id: string, effective: string) => void;
    onRestore: () => void;
    onQuote: (spanId: string, controlId: string) => void;
    onToggle: (id: string) => void;
    onDrag: (active: boolean) => void;
    slot: "axis" | "follow";
}): import("react").JSX.Element | null;
