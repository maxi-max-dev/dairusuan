export { ENGINE_VERSION, RULE_SET_VERSIONS, CalcSpecSchema, parseSpec } from "./schema.ts";
export type { AstNode, CalcSpec, InputDef, PatchDef, ArgRef } from "./schema.ts";
export {
  UNIT_NAMES,
  isUnit,
  dimension,
  sameDimension,
  multiplyDimensions,
  divideDimensions,
  dimensionMatches,
  normalizeNumericText,
  interpretQuantity,
  toCanonical,
  toDisplay,
} from "./units.ts";
export type { UnitName, InterpretedQuantity } from "./units.ts";
export {
  D,
  OperatorError,
  roundFen,
  roundTo,
  opAdd,
  opSub,
  opMul,
  opDiv,
  opMin,
  opMax,
  opCeilStep,
  opBranch,
  nominalMonthlyRate,
  effectiveMonthlyRate,
  annuityPayment,
  balanceAfter,
  loanPayment,
  loanAdvantage,
  incomeTax,
  bonusTax,
  tieredPackageCost,
  BONUS_MONTHLY_EDGES,
  ANNUAL_TAX_EDGES,
} from "./operators.ts";
export type { LoanAdvantageInput } from "./operators.ts";
export { reachableInputs, resolveInputs, evaluateScenario, compareCheck, buildReport } from "./evaluate.ts";
export type { LedgerRow, Scenario, Check, Report } from "./evaluate.ts";
export { probe, analyzeAxis } from "./sensitivity.ts";
export type { PlotPoint, PlotSegment, AxisEvent, Series, Sensitivity, Winner } from "./sensitivity.ts";
export { sha256, sourceHashOf } from "./sha256.ts";
export { CASES, caseById, carCase, loanCase, bonusCase, packageCase } from "./cases.ts";
