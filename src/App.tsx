import { useEffect, useMemo, useRef, useState } from "react";
import {
  analyzeAxis,
  buildReport,
  CASES,
  caseById,
  D,
  ENGINE_VERSION,
  evaluateScenario,
  probe,
  type CalcSpec,
  type Report,
  type Scenario,
  } from "../packages/engine/index.ts";
import { CompileModal } from "./components/CompileModal.tsx";
import { ControlsPanel } from "./components/ControlsPanel.tsx";
import { LedgerDrawer } from "./components/LedgerDrawer.tsx";
import { SensitivityChart } from "./components/SensitivityChart.tsx";
import { SourcePanel } from "./components/SourcePanel.tsx";
import { TopBar } from "./components/TopBar.tsx";
import { VerdictCard } from "./components/VerdictCard.tsx";
import {
  authorMatchesCurve,
  controlsForSpan,
  deltaSum,
  fillPeriod,
  heroLine,
  originName,
  preDelta,
  replyDraft,
  shiftCopy,
  statusMark,
} from "./desk.ts";
import { displayNumber, formatYen } from "./format.ts";

type Play = { kind: "play"; spec: CalcSpec; report: Report; requestId: string | null };
type Stopped = {
  kind: "stopped";
  text: string;
  comments: string[];
  reasons: { code: string; message: string }[];
  mode: string | null;
  requestId: string | null;
  sourceHash: string | null;
};

function freshPlay(spec: CalcSpec, requestId: string | null, report = buildReport(spec)): Play {
  return { kind: "play", spec, report, requestId };
}

export function App() {
  const [desk, setDesk] = useState<Play | Stopped>(() => freshPlay(CASES[0], null));
  const [overrides, setOverrides] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<string[]>([]);
  const [enabled, setEnabled] = useState<string[]>([]);
  const [compareAgainst, setCompareAgainst] = useState<string[] | null>(null);
  const [page, setPage] = useState<"calc" | "source">("calc");
  const [mobile, setMobile] = useState(() => window.matchMedia("(max-width: 860px)").matches);
  const [keyboard, setKeyboard] = useState(false);
  const [modal, setModal] = useState(false);
  const [hotSpan, setHotSpan] = useState<string | null>(CASES[0].highlights[0]?.spanId ?? null);
  const [pickerSpan, setPickerSpan] = useState<string | null>(null);
  const [contextOpen, setContextOpen] = useState(false);
  const [hotControl, setHotControl] = useState<string | null>(CASES[0].axes[0].inputId);
  const [returnControl, setReturnControl] = useState<string | null>(null);
  const [announce, setAnnounce] = useState("");
  const [pulse, setPulse] = useState(0);
  const [release, setRelease] = useState(0);
  const [verdictOnScreen, setVerdictOnScreen] = useState(true);
  const verdictRef = useRef<HTMLElement>(null);
  const calcScroll = useRef(0);
  const sourceScroll = useRef(0);
  const pendingFocus = useRef<string | null>(null);

  const deskKey = desk.kind === "play" ? `${desk.spec.origin}:${desk.spec.sourceHash}:${desk.requestId ?? ""}` : `stop:${desk.sourceHash ?? ""}:${desk.requestId ?? ""}`;
  const spec = desk.kind === "play" ? desk.spec : null;
  const scenario = useMemo(() => {
    if (!spec) return null;
    try {
      return evaluateScenario(spec, { userValues: overrides, enabledPatchIds: enabled });
    } catch {
      return null;
    }
  }, [spec, overrides, enabled]);
  const before = useMemo(() => {
    if (!spec || !compareAgainst) return null;
    try {
      return evaluateScenario(spec, { userValues: overrides, enabledPatchIds: compareAgainst });
    } catch {
      return null;
    }
  }, [spec, overrides, compareAgainst]);

  const axis = spec?.axes[0];
  const axisInput = spec?.inputs.find((input) => input.id === axis?.inputId);
  const curveKey = JSON.stringify([
    spec?.sourceHash ?? "",
    enabled,
    axis?.inputId ?? "",
    Object.entries(overrides).filter(([id]) => id !== axis?.inputId).sort(([a], [b]) => a.localeCompare(b)),
  ]);
  const chartOn = Boolean(spec && scenario?.ok && desk.kind === "play" && desk.report.status !== "blocked");
  const sensitivity = useMemo(() => {
    if (!chartOn || !spec) return null;
    try {
      return analyzeAxis(spec, overrides, enabled);
    } catch {
      return null;
    }
    // curveKey 已排除主轴；轴向滑动只移动当前点，不重算整条曲线。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chartOn, curveKey, spec]);
  const oldKey = compareAgainst ? `${curveKey}|${compareAgainst.join(",")}` : "";
  const previous = useMemo(() => {
    if (!chartOn || !spec || !compareAgainst) return null;
    try {
      return analyzeAxis(spec, overrides, compareAgainst).primary;
    } catch {
      return null;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chartOn, oldKey, spec, compareAgainst]);

  useEffect(() => {
    setOverrides({});
    setTouched([]);
    setEnabled([]);
    setCompareAgainst(null);
    setPage("calc");
    setContextOpen(false);
    setPickerSpan(null);
    setReturnControl(null);
    if (desk.kind === "play") {
      setHotSpan(desk.spec.highlights[0]?.spanId ?? null);
      setHotControl(desk.spec.axes[0]?.inputId ?? null);
    }
  }, [deskKey, desk]);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 860px)");
    const apply = () => setMobile(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const apply = () => setKeyboard(window.innerHeight - viewport.height > 80);
    viewport.addEventListener("resize", apply);
    return () => viewport.removeEventListener("resize", apply);
  }, []);

  useEffect(() => {
    const node = verdictRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => setVerdictOnScreen(entry.isIntersecting && entry.intersectionRatio > 0.4),
      { threshold: [0, 0.4, 1] },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [deskKey, page, chartOn]);

  useEffect(() => {
    const selector = pendingFocus.current;
    if (selector) {
      pendingFocus.current = null;
      requestAnimationFrame(() => {
        if (selector === "#ledger") {
          const details = document.querySelector("#ledger details");
          if (details instanceof HTMLDetailsElement) details.open = true;
        }
        const node = document.querySelector<HTMLElement>(selector);
        node?.scrollIntoView({ block: "center" });
        node?.focus();
      });
      return;
    }
    if (mobile) window.scrollTo(0, page === "calc" ? calcScroll.current : sourceScroll.current);
  }, [page, mobile]);

  useEffect(() => {
    if (!pulse || !spec || !scenario) return;
    const line = heroLine(spec, scenario);
    if (line) setAnnounce(line);
  }, [pulse, spec, scenario]);

  useEffect(() => {
    if (!release || !spec || !scenario) return;
    const line = heroLine(spec, scenario);
    if (line) setAnnounce(line);
  }, [release, spec, scenario]);

  function saveScroll() {
    const y = window.scrollY;
    if (page === "calc") calcScroll.current = y;
    else sourceScroll.current = y;
  }

  function visibleControl(id: string): HTMLElement | null {
    const nodes = [...document.querySelectorAll<HTMLElement>(`[data-control="${id}"]`)];
    return nodes.find((node) => node.getClientRects().length > 0) ?? nodes[0] ?? null;
  }

  function spanFor(current: CalcSpec, id: string): string | null {
    return (
      current.inputs.find((input) => input.id === id)?.sourceSpanId ??
      current.patches.find((patch) => patch.id === id)?.commentSpanId ??
      null
    );
  }

  function jumpControl(id: string) {
    if (!spec) return;
    setReturnControl(id);
    setHotControl(id);
    const spanId = spanFor(spec, id);
    if (spanId) setHotSpan(spanId);
    if (mobile && page !== "calc") {
      saveScroll();
      pendingFocus.current = `[data-control="${id}"]`;
      setPage("calc");
      return;
    }
    const node = visibleControl(id);
    node?.scrollIntoView({ block: "center" });
    node?.focus();
  }

  function revealSpan(spanId: string, controlId: string) {
    setHotSpan(spanId);
    const spanSourceId = spec?.spans.find((item) => item.id === spanId)?.sourceId;
    const isComment = spec?.sources.some((source) => source.id === spanSourceId && source.kind === "comment");
    if (!isComment) setContextOpen(true);
    setReturnControl(controlId);
    setHotControl(controlId);
    const selector = `#quote-${CSS.escape(spanId)}`;
    if (mobile && page !== "source") {
      saveScroll();
      pendingFocus.current = selector;
      setPage("source");
      return;
    }
    const node = document.querySelector<HTMLElement>(selector);
    node?.scrollIntoView({ block: "center" });
    node?.focus();
  }

  function switchPage(next: "calc" | "source") {
    if (next === page) return;
    saveScroll();
    pendingFocus.current = null;
    setPage(next);
  }

  function chooseSeat(id: string) {
    const next = caseById(id);
    if (!next) return;
    setDesk(freshPlay(next, null));
  }

  function togglePatch(id: string) {
    if (!spec) return;
    const patch = spec.patches.find((item) => item.id === id);
    if (!patch) return;
    if (enabled.includes(id)) {
      setCompareAgainst(null);
      setEnabled(enabled.filter((item) => item !== id));
    } else {
      setCompareAgainst(enabled);
      setEnabled([
        ...enabled.filter((item) => spec.patches.find((itemPatch) => itemPatch.id === item)?.conflictGroup !== patch.conflictGroup),
        id,
      ]);
    }
    setPulse((value) => value + 1);
  }

  function commit(id: string, effective: string) {
    if (!spec) return;
    const pre = preDelta(effective, deltaSum(spec, id, enabled));
    setOverrides((current) => ({ ...current, [id]: pre }));
    setTouched((current) => (current.includes(id) ? current : [...current, id]));
    setHotControl(id);
  }

  function fillMissing(values: Record<string, string>) {
    if (!spec) return;
    setOverrides((current) => {
      const next = { ...current };
      for (const [id, effective] of Object.entries(values)) next[id] = preDelta(effective, deltaSum(spec, id, enabled));
      return next;
    });
    setTouched((current) => [...new Set([...current, ...Object.keys(values)])]);
  }

  const answer = spec?.sources.find((source) => source.kind === "answer" || source.kind === "paste");
  const answerHref = answer?.url && /^https:\/\/[^\s]+$/.test(answer.url) ? answer.url : null;
  const status = desk.kind === "play" ? statusMark(desk.report.status) : statusMark("blocked");
  const origin = spec ? originName(spec.origin) : originName(desk.kind === "stopped" ? desk.mode ?? "local-parser" : "curated");
  const shift = spec && scenario && before ? shiftCopy(spec, before, scenario) : null;
  const onCurve = Boolean(spec && scenario?.ok && authorMatchesCurve(spec, scenario.inputs));
  const authorY =
    chartOn && spec && axis && onCurve && axisInput?.authorValue
      ? probe(spec, overrides, enabled, axis.inputId, D(axisInput.authorValue), axis.metricNodeId)?.toFixed() ?? null
      : null;
  const secondaryValue = spec && axis?.secondaryNodeId && scenario ? scenario.values[axis.secondaryNodeId] ?? null : null;
  const fresh = compareAgainst ? enabled.filter((id) => !compareAgainst.includes(id)) : [];
  const draft =
    spec && scenario?.ok && desk.kind === "play"
      ? replyDraft({ spec, scenario, report: desk.report, touched, enabled })
      : "";
  const dockOn = mobile && !keyboard && !verdictOnScreen;
  const calcOff = mobile && page !== "calc";
  const period = spec && scenario ? fillPeriod(spec, scenario.inputs) : "";
  const thresholdHint = useMemo(() => {
    if (!spec || !axisInput || !sensitivity) return null;
    const rev = sensitivity.primary.events.find((e) => e.reversal);
    if (!rev) return null;
    const val = displayNumber(rev.x0, axisInput);
    const leftName = rev.leftWinner === "A" ? spec.presentation.aName : rev.leftWinner === "B" ? spec.presentation.bName : "持平";
    const rightName = rev.rightWinner === "A" ? spec.presentation.aName : rev.rightWinner === "B" ? spec.presentation.bName : "持平";
    return `分界线：${axisInput.label}达到 ${val} ${axisInput.displayUnit} 时结论反转（低于它 ${leftName} 占优，超过它 ${rightName} 占优）`;
  }, [spec, axisInput, sensitivity]);

  return (
    <div className={dockOn ? "app show-dock" : keyboard ? "app keyboard" : "app"}>
      <TopBar
        seatId={spec?.origin === "curated" ? spec.id : CASES[0].id}
        compiled={spec?.origin !== "curated"}
        onSeat={chooseSeat}
        onPaste={() => setModal(true)}
      />
      <div className="titleband">
        <div>
          <p className={`plaque tone-${status.tone}`}>
            <b>{status.symbol} {status.text}</b>
            <span>{origin.word}</span>
          </p>
          <h1>{spec?.title ?? "贴进来的文字"}</h1>
        </div>
        <div className="title-meta">
          <p>
            {spec ? (spec.origin === "curated" ? (answer?.author || answer?.authorLabel) : "你粘贴的文字") : "你粘贴的文字"}
            {" · "}
            {answerHref ? (
              <a href={answerHref} target="_blank" rel="noreferrer">查看知乎原答 ↗</a>
            ) : (
              "原答待采编"
            )}
          </p>
          {period && <p>{period}</p>}
        </div>
        <nav className="pages mobile-only" aria-label="同一案例">
          <button type="button" aria-pressed={page === "calc"} onClick={() => switchPage("calc")}>算一算</button>
          <button type="button" aria-pressed={page === "source"} onClick={() => switchPage("source")}>原文与评论</button>
        </nav>
      </div>
      <div className="guide-bar">
        <span><b>①</b> 左看知乎原答与评论区提醒</span>
        <span><b>②</b> 右拖滑块或勾评论，实时看你的结论会不会反转</span>
        <span><b>③</b> 也可点右上角粘贴任意知乎回答现编</span>
      </div>
      <div className="stage">
        <SourcePanel
          spec={spec}
          report={desk.kind === "play" ? desk.report : null}
          hotSpan={hotSpan}
          pickerSpan={pickerSpan}
          contextOpen={contextOpen}
          enabled={enabled}
          mobileReturn={mobile && page === "source" && returnControl != null}
          off={mobile && page !== "source"}
          onContext={setContextOpen}
          onToggle={togglePatch}
          onJump={jumpControl}
          onActivate={(spanId) => {
            if (!spec) return;
            setHotSpan(spanId);
            setPickerSpan(spanId);
            const controls = controlsForSpan(spec, spanId);
            if (controls.length === 1) jumpControl(controls[0].id);
          }}
          onReturn={() => {
            if (returnControl) jumpControl(returnControl);
          }}
          stopped={desk.kind === "stopped" ? { text: desk.text, comments: desk.comments } : null}
          audit={{
            sourceHash: spec?.sourceHash ?? (desk.kind === "stopped" ? desk.sourceHash : null),
            requestId: desk.requestId,
            engineVersion: spec?.engineVersion ?? ENGINE_VERSION,
            originToken: origin.token,
          }}
        />
        <div className={calcOff ? "col calc is-off" : "col calc"}>
          {spec && axisInput?.sourceSpanId && (
            <button
              type="button"
              className="one-line quote mobile-only"
              onClick={() => revealSpan(axisInput.sourceSpanId as string, axisInput.id)}
            >
              {spec.spans.find((span) => span.id === axisInput.sourceSpanId)?.quote}
            </button>
          )}
          {desk.kind === "stopped" && (
            <section ref={verdictRef} className="card verdict" id="verdict">
              <p className="tone-stop">× 已停算</p>
              {desk.reasons.map((reason) => (
                <p key={`${reason.code}-${reason.message}`}>{reason.message}</p>
              ))}
              <div className="fold-row">
                <button type="button" onClick={() => setModal(true)}>换一段</button>
                <button type="button" onClick={() => chooseSeat(CASES[0].id)}>打开精选</button>
              </div>
            </section>
          )}
          {spec && scenario && (
            <VerdictCard
              ref={verdictRef}
              spec={spec}
              scenario={scenario}
              report={desk.kind === "play" ? desk.report : emptyReport(scenario)}
              shift={shift}
              thresholdHint={thresholdHint}
              onUndo={() => {
                if (!compareAgainst) return;
                setEnabled(compareAgainst);
                setCompareAgainst(null);
                setPulse((value) => value + 1);
              }}
              onFill={fillMissing}
            />
          )}
          {spec && scenario && desk.kind === "play" && desk.report.status !== "blocked" && scenario.missing.length === 0 && (
            <ControlsPanel
              slot="axis"
              spec={spec}
              scenario={scenario}
              touched={touched}
              enabled={enabled}
              hotControl={hotControl}
              onCommit={commit}
              onRestore={() => {
                setOverrides({});
                setTouched([]);
                setEnabled([]);
                setCompareAgainst(null);
              }}
              onQuote={revealSpan}
              onToggle={togglePatch}
              onDrag={(active) => {
                if (!axisInput) return;
                if (active) {
                  if (axisInput.sourceSpanId) setHotSpan(axisInput.sourceSpanId);
                  setHotControl(axisInput.id);
                  return;
                }
                setRelease((value) => value + 1);
              }}
            />
          )}
          {chartOn && spec && scenario && axisInput && (
            <SensitivityChart
              spec={spec}
              sensitivity={sensitivity}
              previous={previous}
              axisValue={scenario.inputs[axisInput.id] ?? axisInput.authorValue ?? "0"}
              metricValue={scenario.metric}
              winner={scenario.winner}
              secondaryValue={secondaryValue}
              authorX={axisInput.authorValue}
              authorY={authorY}
              authorOnCurve={onCurve}
            />
          )}
          {spec && scenario && desk.kind === "play" && desk.report.status !== "blocked" && scenario.missing.length === 0 && (
            <ControlsPanel
              slot="follow"
              spec={spec}
              scenario={scenario}
              touched={touched}
              enabled={enabled}
              hotControl={hotControl}
              onCommit={commit}
              onRestore={() => {
                setOverrides({});
                setTouched([]);
                setEnabled([]);
                setCompareAgainst(null);
              }}
              onQuote={revealSpan}
              onToggle={togglePatch}
              onDrag={() => undefined}
            />
          )}
          {chartOn && spec && scenario?.ok && desk.kind === "play" && (
            <LedgerDrawer
              spec={spec}
              rows={scenario.ledger}
              freshPatchIds={fresh}
              draft={draft}
              onQuote={(spanId) => revealSpan(spanId, axisInput?.id ?? spanId)}
            />
          )}
          {spec && desk.kind === "play" && desk.report.status === "blocked" && (
            <div className="fold-row">
              <button type="button" onClick={() => setModal(true)}>换一段</button>
              <button type="button" onClick={() => chooseSeat(CASES[0].id)}>打开精选</button>
            </div>
          )}
        </div>
      </div>
      <div className="dock">
        <strong className="num">{dockText(desk, scenario)}</strong>
        {page === "source" ? (
          <button type="button" onClick={() => switchPage("calc")}>回推演</button>
        ) : (
          <button
            type="button"
            onClick={() => {
              if (mobile && page !== "calc") {
                saveScroll();
                pendingFocus.current = "#ledger";
                setPage("calc");
                return;
              }
              const details = document.querySelector("#ledger details");
              if (details instanceof HTMLDetailsElement) details.open = true;
              document.getElementById("ledger")?.scrollIntoView({ block: "start" });
            }}
          >
            账单
          </button>
        )}
      </div>
      <p className="sr" aria-live="polite">{announce}</p>
      <CompileModal
        open={modal}
        onClose={() => setModal(false)}
        onApplied={({ spec: next, report, requestId }) => setDesk({ kind: "play", spec: next, report, requestId })}
        onStopped={(payload) => setDesk({ kind: "stopped", ...payload })}
        onOpenCurated={() => {
          setModal(false);
          chooseSeat(CASES[0].id);
        }}
      />
    </div>
  );
}

function emptyReport(scenario: Scenario): Report {
  return { status: "conditional", reasons: scenario.errors, missing: scenario.missing, checks: [], author: scenario };
}

function dockText(desk: Play | Stopped, scenario: Scenario | null): string {
  if (desk.kind === "stopped") return "× 已停算";
  if (!scenario?.ok || !scenario.winner || scenario.metric == null) return `${statusMark(desk.report.status).symbol} ${statusMark(desk.report.status).text}`;
  const symbol = scenario.winner === "A" ? "▲" : scenario.winner === "B" ? "▼" : "=";
  return `${symbol} ${formatYen(scenario.metric)}`;
}
