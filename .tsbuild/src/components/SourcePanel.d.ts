import type { CalcSpec, Report } from "../../packages/engine/index.ts";
export declare function SourcePanel({ spec, report, hotSpan, pickerSpan, contextOpen, enabled, mobileReturn, off, onContext, onToggle, onJump, onActivate, onReturn, stopped, audit, }: {
    spec: CalcSpec | null;
    report: Report | null;
    hotSpan: string | null;
    pickerSpan: string | null;
    contextOpen: boolean;
    enabled: string[];
    mobileReturn: boolean;
    off: boolean;
    onContext: (open: boolean) => void;
    onToggle: (id: string) => void;
    onJump: (id: string) => void;
    onActivate: (spanId: string) => void;
    onReturn: () => void;
    stopped: {
        text: string;
        comments: string[];
    } | null;
    audit: {
        sourceHash: string | null;
        requestId: string | null;
        engineVersion: string;
        originToken: string;
    };
}): import("react").JSX.Element;
