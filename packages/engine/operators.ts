import Decimal from "decimal.js";

Decimal.set({ precision: 40, rounding: Decimal.ROUND_HALF_UP });

export function D(value: Decimal.Value): Decimal {
  return new Decimal(value);
}

export function roundFen(value: Decimal): Decimal {
  return value.toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
}

export function roundTo(value: Decimal, places: number): Decimal {
  return value.toDecimalPlaces(places, Decimal.ROUND_HALF_UP);
}

export class OperatorError extends Error {
  code: string;
  constructor(code: string, message: string) {
    super(message);
    this.code = code;
  }
}

function finite(value: Decimal, label: string): Decimal {
  if (!value.isFinite()) throw new OperatorError("non_finite", `${label}不是有限数`);
  return value;
}

export function opAdd(args: Decimal[]): Decimal {
  return args.reduce((sum, item) => finite(sum.plus(item), "加法"), D(0));
}

export function opSub(args: Decimal[]): Decimal {
  if (args.length < 2) throw new OperatorError("arity", "减法至少需要两个数");
  return args.slice(1).reduce((acc, item) => finite(acc.minus(item), "减法"), args[0]);
}

export function opMul(args: Decimal[]): Decimal {
  return args.reduce((acc, item) => finite(acc.mul(item), "乘法"), D(1));
}

export function opDiv(a: Decimal, b: Decimal): Decimal {
  if (b.isZero()) throw new OperatorError("div_zero", "除数不能为 0");
  return finite(a.div(b), "除法");
}

export function opMin(args: Decimal[]): Decimal {
  return args.reduce((acc, item) => Decimal.min(acc, item));
}

export function opMax(args: Decimal[]): Decimal {
  return args.reduce((acc, item) => Decimal.max(acc, item));
}

export function opCeilStep(value: Decimal, step: Decimal): Decimal {
  if (step.lte(0)) throw new OperatorError("step", "进位步长必须为正");
  return value.div(step).ceil().mul(step);
}

export function opBranch(cmp: "gt" | "gte" | "lt" | "lte" | "eq", left: Decimal, right: Decimal, yes: Decimal, no: Decimal): Decimal {
  const pass =
    cmp === "gt" ? left.gt(right) :
    cmp === "gte" ? left.gte(right) :
    cmp === "lt" ? left.lt(right) :
    cmp === "lte" ? left.lte(right) :
    left.eq(right);
  return pass ? yes : no;
}

export function nominalMonthlyRate(annual: Decimal): Decimal {
  if (annual.lt(0)) throw new OperatorError("rate", "名义年利率不能为负");
  return annual.div(12);
}

export function effectiveMonthlyRate(annual: Decimal): Decimal {
  if (annual.lte(-1)) throw new OperatorError("rate", "有效年收益率必须大于 -100%");
  return Decimal.pow(annual.plus(1), D(1).div(12)).minus(1);
}

export function annuityPayment(principal: Decimal, monthlyRate: Decimal, months: Decimal): Decimal {
  if (!months.isInteger() || months.lte(0)) throw new OperatorError("term", "期数必须是正整数");
  if (months.gt(480)) throw new OperatorError("term", "贷款期数超过 480 个月，当前算子不支持");
  if (principal.lt(0)) throw new OperatorError("principal", "本金不能为负");
  if (monthlyRate.isZero()) return principal.div(months);
  const growth = monthlyRate.plus(1).pow(months);
  return principal.mul(monthlyRate).mul(growth).div(growth.minus(1));
}

export function balanceAfter(principal: Decimal, payment: Decimal, monthlyRate: Decimal, elapsed: Decimal): Decimal {
  if (elapsed.eq(0)) return principal;
  if (monthlyRate.isZero()) return principal.minus(payment.mul(elapsed));
  const growth = monthlyRate.plus(1).pow(elapsed);
  return principal.mul(growth).minus(payment.mul(growth.minus(1).div(monthlyRate)));
}

export interface LoanAdvantageInput {
  principal: Decimal;
  months: Decimal;
  nominalAnnual: Decimal;
  prepay: Decimal;
  horizonMonths: Decimal;
  effectiveAnnual: Decimal;
  fee: Decimal;
}

export function loanPayment(principal: Decimal, months: Decimal, nominalAnnual: Decimal): Decimal {
  return annuityPayment(principal, nominalMonthlyRate(nominalAnnual), months);
}

export function loanAdvantage(input: LoanAdvantageInput): Decimal {
  const { principal, months, nominalAnnual, prepay, horizonMonths, effectiveAnnual, fee } = input;
  if (prepay.lt(0)) throw new OperatorError("prepay", "提前还款额不能为负");
  if (prepay.gt(principal)) throw new OperatorError("prepay", "提前还款额不能超过本金");
  if (!horizonMonths.isInteger() || horizonMonths.lte(0)) throw new OperatorError("horizon", "比较月数必须是正整数");
  if (horizonMonths.gt(months)) throw new OperatorError("horizon", "比较月数不能超过剩余期数");
  if (fee.lt(0)) throw new OperatorError("fee", "手续费不能为负");
  const rate = nominalMonthlyRate(nominalAnnual);
  const invest = effectiveMonthlyRate(effectiveAnnual);
  const payB = annuityPayment(principal, rate, months);
  const payA = annuityPayment(principal.minus(prepay), rate, months);
  const balB = balanceAfter(principal, payB, rate, horizonMonths);
  const balA = balanceAfter(principal.minus(prepay), payA, rate, horizonMonths);
  const delta = payB.minus(payA);
  const growth = invest.plus(1);
  let saved = D(0);
  const horizon = horizonMonths.toNumber();
  for (let t = 1; t <= horizon; t += 1) saved = saved.plus(delta.mul(growth.pow(horizon - t)));
  const end = growth.pow(horizon);
  const raw = balB.minus(balA).plus(saved).minus(prepay.mul(end)).minus(fee.mul(end));
  return roundFen(raw);
}

const ANNUAL_BRACKETS = [
  { upTo: "36000", rate: "0.03", quick: "0" },
  { upTo: "144000", rate: "0.10", quick: "2520" },
  { upTo: "300000", rate: "0.20", quick: "16920" },
  { upTo: "420000", rate: "0.25", quick: "31920" },
  { upTo: "660000", rate: "0.30", quick: "52920" },
  { upTo: "960000", rate: "0.35", quick: "85920" },
  { upTo: null, rate: "0.45", quick: "181920" },
] as const;

const MONTHLY_BRACKETS = [
  { upTo: "3000", rate: "0.03", quick: "0" },
  { upTo: "12000", rate: "0.10", quick: "210" },
  { upTo: "25000", rate: "0.20", quick: "1410" },
  { upTo: "35000", rate: "0.25", quick: "2660" },
  { upTo: "55000", rate: "0.30", quick: "4410" },
  { upTo: "80000", rate: "0.35", quick: "7160" },
  { upTo: null, rate: "0.45", quick: "15160" },
] as const;

function bracketTax(amount: Decimal, brackets: readonly { upTo: string | null; rate: string; quick: string }[]): Decimal {
  if (amount.lte(0)) return D(0);
  let chosen = brackets[brackets.length - 1];
  for (const bracket of brackets) {
    if (bracket.upTo == null || amount.lte(bracket.upTo)) {
      chosen = bracket;
      break;
    }
  }
  return roundFen(amount.mul(chosen.rate).minus(chosen.quick));
}

export function incomeTax(amount: Decimal): Decimal {
  return bracketTax(amount, ANNUAL_BRACKETS);
}

export function bonusTax(bonus: Decimal): { tax: Decimal; net: Decimal } {
  if (bonus.lt(0)) throw new OperatorError("bonus", "奖金不能为负");
  if (bonus.isZero()) return { tax: D(0), net: D(0) };
  const monthly = bonus.div(12);
  let chosen: { rate: string; quick: string } = MONTHLY_BRACKETS[MONTHLY_BRACKETS.length - 1];
  for (const bracket of MONTHLY_BRACKETS) {
    if (bracket.upTo == null || monthly.lte(bracket.upTo)) {
      chosen = bracket;
      break;
    }
  }
  const tax = roundFen(bonus.mul(chosen.rate).minus(chosen.quick));
  return { tax, net: bonus.minus(tax) };
}

export const BONUS_MONTHLY_EDGES = ["36000", "144000", "300000", "420000", "660000", "960000"];
export const ANNUAL_TAX_EDGES = ["36000", "144000", "300000", "420000", "660000", "960000"];

export function tieredPackageCost(fee: Decimal, included: Decimal, usage: Decimal, step: Decimal, price: Decimal): Decimal {
  if (fee.lt(0) || included.lt(0) || price.lt(0)) throw new OperatorError("package", "套餐费用和额度不能为负");
  if (usage.lt(0)) throw new OperatorError("package", "用量不能为负");
  if (step.lte(0)) throw new OperatorError("step", "进位步长必须为正");
  const over = Decimal.max(usage.minus(included), 0);
  const packs = over.div(step).ceil();
  return fee.plus(packs.mul(price));
}
