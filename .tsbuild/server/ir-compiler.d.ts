export interface CompactInput {
    id: string;
    label: string;
    rawText?: string;
    rawUnit?: string;
    value?: string | number | null;
    min?: string | number;
    max?: string | number;
    step?: string | number;
    quote?: string;
    source?: "answer" | "comment1" | "comment2" | "comment3";
    rateBasis?: "nominal_annual" | "effective_annual" | null;
}
export interface CompactStep {
    id: string;
    label: string;
    expr: string;
    unit?: string;
    showInBill?: boolean;
    patchId?: string | null;
}
export interface CompactPatch {
    id: string;
    label: string;
    commentIndex: number;
    quote?: string;
    inputId: string;
    mode: "set" | "delta";
    value: string | number;
}
export interface CompactClaimed {
    nodeId: string;
    label?: string;
    value: string | number;
    unit?: string;
    precision?: "fen" | "yuan" | "approx";
    quote?: string;
}
export interface CompactIR {
    blocked?: boolean;
    reason?: string;
    title?: string;
    seatLabel?: string;
    aName?: string;
    bName?: string;
    aWins?: string;
    bWins?: string;
    tie?: string;
    periodLabel?: string;
    formulaText?: string;
    keyQuote?: string;
    inputs?: CompactInput[];
    steps?: CompactStep[];
    patches?: CompactPatch[];
    metricId?: string;
    axisInputId?: string;
    claimed?: CompactClaimed | CompactClaimed[] | null;
    softFactors?: {
        text: string;
        quote?: string;
    }[];
}
export declare function compileCompactIrToSpec(ir: CompactIR, ctx: {
    answerText: string;
    comments: string[];
    answerUrl: string;
}): Record<string, unknown>;
