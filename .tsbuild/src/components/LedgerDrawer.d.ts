import type { CalcSpec, LedgerRow } from "../../packages/engine/index.ts";
export declare function LedgerDrawer({ spec, rows, freshPatchIds, draft, onQuote, }: {
    spec: CalcSpec;
    rows: LedgerRow[];
    freshPatchIds: string[];
    draft: string;
    onQuote: (spanId: string) => void;
}): import("react").JSX.Element;
