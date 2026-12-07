import { type CalcSpec, type Report } from "../../packages/engine/index.ts";
export declare function CompileModal({ open, onClose, onApplied, onStopped, onOpenCurated, }: {
    open: boolean;
    onClose: () => void;
    onApplied: (payload: {
        spec: CalcSpec;
        report: Report;
        requestId: string;
    }) => void;
    onStopped: (payload: {
        text: string;
        comments: string[];
        reasons: {
            code: string;
            message: string;
        }[];
        mode: string | null;
        requestId: string | null;
        sourceHash: string | null;
    }) => void;
    onOpenCurated: () => void;
}): import("react").JSX.Element | null;
