import Decimal from "decimal.js";
export declare function D(value: Decimal.Value): Decimal;
export declare function roundFen(value: Decimal): Decimal;
export declare function roundTo(value: Decimal, places: number): Decimal;
export declare class OperatorError extends Error {
    code: string;
    constructor(code: string, message: string);
}
export declare function opAdd(args: Decimal[]): Decimal;
export declare function opSub(args: Decimal[]): Decimal;
export declare function opMul(args: Decimal[]): Decimal;
export declare function opDiv(a: Decimal, b: Decimal): Decimal;
export declare function opMin(args: Decimal[]): Decimal;
export declare function opMax(args: Decimal[]): Decimal;
export declare function opCeilStep(value: Decimal, step: Decimal): Decimal;
export declare function opBranch(cmp: "gt" | "gte" | "lt" | "lte" | "eq", left: Decimal, right: Decimal, yes: Decimal, no: Decimal): Decimal;
export declare function nominalMonthlyRate(annual: Decimal): Decimal;
export declare function effectiveMonthlyRate(annual: Decimal): Decimal;
export declare function annuityPayment(principal: Decimal, monthlyRate: Decimal, months: Decimal): Decimal;
export declare function balanceAfter(principal: Decimal, payment: Decimal, monthlyRate: Decimal, elapsed: Decimal): Decimal;
export interface LoanAdvantageInput {
    principal: Decimal;
    months: Decimal;
    nominalAnnual: Decimal;
    prepay: Decimal;
    horizonMonths: Decimal;
    effectiveAnnual: Decimal;
    fee: Decimal;
}
export declare function loanPayment(principal: Decimal, months: Decimal, nominalAnnual: Decimal): Decimal;
export declare function loanAdvantage(input: LoanAdvantageInput): Decimal;
export declare function incomeTax(amount: Decimal): Decimal;
export declare function bonusTax(bonus: Decimal): {
    tax: Decimal;
    net: Decimal;
};
export declare const BONUS_MONTHLY_EDGES: string[];
export declare const ANNUAL_TAX_EDGES: string[];
export declare function tieredPackageCost(fee: Decimal, included: Decimal, usage: Decimal, step: Decimal, price: Decimal): Decimal;
