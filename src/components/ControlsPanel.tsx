import { useState } from "react";
import type { CalcSpec, Scenario } from "../../packages/engine/index.ts";
import { clampCanonical, displayNumber, parseDisplay, sameQty } from "../format.ts";

function Field({
  id,
  controlKey,
  canonical,
  input,
  hot,
  onCommit,
  onDrag,
}: {
  id: string;
  controlKey: string;
  canonical: string;
  input: CalcSpec["inputs"][number];
  hot: boolean;
  onCommit: (value: string) => void;
  onDrag?: (active: boolean) => void;
}) {
  const shown = displayNumber(canonical, input);
  const [draft, setDraft] = useState<string | null>(null);
  const commitDisplay = (text: string) => {
    const parsed = parseDisplay(text, input);
    if (!parsed) return;
    onCommit(clampCanonical(parsed, input.canonicalMin, input.canonicalMax));
  };
  return (
    <div className={hot ? "axis-row is-hot" : "axis-row"}>
      <input
        id={id}
        data-control={controlKey}
        type="range"
        min={displayNumber(input.canonicalMin, input)}
        max={displayNumber(input.canonicalMax, input)}
        step={input.displayStep}
        value={shown}
        onChange={(event) => commitDisplay(event.target.value)}
        onPointerDown={() => onDrag?.(true)}
        onPointerUp={() => onDrag?.(false)}
        onKeyUp={() => onDrag?.(false)}
      />
      <input
        className="num"
        inputMode="decimal"
        value={draft ?? shown}
        step={input.displayStep}
        onFocus={() => setDraft(shown)}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={() => {
          if (draft != null && draft.trim() !== "") commitDisplay(draft);
          setDraft(null);
        }}
      />
      <span>{input.displayUnit}</span>
    </div>
  );
}

export function ControlsPanel({
  spec,
  scenario,
  touched,
  enabled,
  hotControl,
  onCommit,
  onRestore,
  onQuote,
  onToggle,
  onDrag,
  slot,
}: {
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
}) {
  const axis = spec.axes[0];
  const axisInput = spec.inputs.find((input) => input.id === axis.inputId);
  const rest = spec.inputs.filter((input) => input.id !== axis.inputId);
  if (!axisInput || scenario.inputs[axisInput.id] == null) return null;

  return (
    <div className="controls">
      {slot === "axis" && (
      <div className="axis-block">
        <div className="labelrow">
          <label htmlFor={`control-${axisInput.id}`}>{axisInput.label}</label>
          <button type="button" onClick={onRestore}>恢复答主原例</button>
        </div>
        <Field
          id={`control-${axisInput.id}`}
          controlKey={axisInput.id}
          canonical={scenario.inputs[axisInput.id]}
          input={axisInput}
          hot={hotControl === axisInput.id}
          onCommit={(value) => onCommit(axisInput.id, value)}
          onDrag={onDrag}
        />
        <Mark input={axisInput} canonical={scenario.inputs[axisInput.id]} touched={touched.includes(axisInput.id)} />
        {axisInput.sourceSpanId && (
          <button type="button" className="btn-text" onClick={() => onQuote(axisInput.sourceSpanId as string, axisInput.id)}>
            原句
          </button>
        )}
      </div>
      )}
      {slot === "follow" && (
      <>
      <details className="rest">
        <summary>其余参数</summary>
        {rest.map((input) => {
          const canonical = scenario.inputs[input.id];
          if (canonical == null) return null;
          return (
            <div key={input.id} className={hotControl === input.id ? "rest-row is-hot" : "rest-row"}>
              <div className="labelrow">
                <label htmlFor={`control-${input.id}`}>{input.label}</label>
                {input.sourceSpanId && (
                  <button type="button" className="btn-text" onClick={() => onQuote(input.sourceSpanId as string, input.id)}>
                    原句
                  </button>
                )}
              </div>
              <Field
                id={`control-${input.id}`}
                controlKey={input.id}
                canonical={canonical}
                input={input}
                hot={false}
                onCommit={(value) => onCommit(input.id, value)}
              />
              <Mark input={input} canonical={canonical} touched={touched.includes(input.id)} />
            </div>
          );
        })}
      </details>
      <div className="mobile-patches">
        {spec.patches.map((patch) => (
          <div key={patch.id} className="patch-row">
            <label className="check">
              <input data-control={patch.id} type="checkbox" checked={enabled.includes(patch.id)} onChange={() => onToggle(patch.id)} />
              <span>{patch.label}</span>
            </label>
            <button type="button" className="btn-text" onClick={() => onQuote(patch.commentSpanId, patch.id)}>
              依据 ↗
            </button>
          </div>
        ))}
      </div>
      </>
      )}
    </div>
  );
}

function Mark({
  input,
  canonical,
  touched,
}: {
  input: CalcSpec["inputs"][number];
  canonical: string;
  touched: boolean;
}) {
  if (touched) {
    return (
      <p className="mark">
        <b className="tone-ok">● 我填的</b>
        {input.authorValue != null && (
          <span className="num">答主 {displayNumber(input.authorValue, input)} {input.displayUnit}</span>
        )}
      </p>
    );
  }
  if (input.authorValue != null && !sameQty(canonical, input.authorValue)) {
    return (
      <p className="mark">
        <b className="tone-stop">↻ 补丁</b>
        <span className="num">答主 {displayNumber(input.authorValue, input)} {input.displayUnit}</span>
      </p>
    );
  }
  return null;
}
