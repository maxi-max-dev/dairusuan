import { useEffect, useState } from "react";
import type { AxisEvent, CalcSpec, Sensitivity, Series, Winner } from "../../packages/engine/index.ts";
import { displayNumber, formatYen } from "../format.ts";

const PAD = { l: 62, r: 12, t: 16, b: 26 };

function num(value: string): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function eventLabel(event: AxisEvent): "反转" | "跳档" | "持平" | "临界" {
  if (event.reversal) return "反转";
  if (event.kind === "jump") return "跳档";
  if (event.kind === "tieRange" || event.kind === "touch") return "持平";
  if (event.leftWinner === "tie" || event.rightWinner === "tie") return "持平";
  return "临界";
}

function mark(kind: ReturnType<typeof eventLabel>): { symbol: string; tone: string } {
  if (kind === "反转") return { symbol: "↻", tone: "stop" };
  if (kind === "跳档") return { symbol: "▮", tone: "stop" };
  if (kind === "持平") return { symbol: "=", tone: "wait" };
  return { symbol: "●", tone: "ok" };
}

function rangeText(event: AxisEvent, fmt: (value: string) => string): string {
  if (event.x0 === event.x1) return fmt(event.x0);
  const left = event.inclusive0 ? "[" : "(";
  const right = event.inclusive1 ? "]" : ")";
  return `${left}${fmt(event.x0)}, ${fmt(event.x1)}${right}`;
}

function winnerText(spec: CalcSpec, winner: Winner): string {
  if (winner === "A") return spec.presentation.aName;
  if (winner === "B") return spec.presentation.bName;
  return "并列";
}

function stepped(series: Series): boolean {
  return series.segments.length > 1 || series.events.some((event) => event.kind === "jump" || event.kind === "tieRange");
}

function nearest(events: AxisEvent[], x: number): number {
  let best = 0;
  let distance = Number.POSITIVE_INFINITY;
  events.forEach((event, index) => {
    const mid = (num(event.x0) + num(event.x1)) / 2;
    const next = Math.abs(mid - x);
    if (next < distance) {
      distance = next;
      best = index;
    }
  });
  return best;
}

function Plot({
  title,
  series,
  previous,
  xMin,
  xMax,
  yZero,
  current,
  author,
  authorOff,
  selected,
  clipId,
  height,
}: {
  title: string;
  series: Series;
  previous: Series | null;
  xMin: number;
  xMax: number;
  yZero: boolean;
  current: { x: number; y: number; tone: string } | null;
  author: { x: number; y: number } | null;
  authorOff: boolean;
  selected: AxisEvent | null;
  clipId: string;
  height: number;
}) {
  const width = 640;
  const plotW = width - PAD.l - PAD.r;
  const plotH = height - PAD.t - PAD.b;
  const ys = series.segments.flatMap((segment) => segment.points.map((point) => num(point.y)));
  if (previous) ys.push(...previous.segments.flatMap((segment) => segment.points.map((point) => num(point.y))));
  if (current) ys.push(current.y);
  if (author) ys.push(author.y);
  if (yZero) ys.push(0);
  let yMin = Math.min(...ys);
  let yMax = Math.max(...ys);
  if (!Number.isFinite(yMin) || !Number.isFinite(yMax)) {
    yMin = -1;
    yMax = 1;
  }
  if (yMin === yMax) {
    yMin -= 1;
    yMax += 1;
  }
  const pad = (yMax - yMin) * 0.08;
  yMin -= pad;
  yMax += pad;
  const xSpan = xMax - xMin || 1;
  const ySpan = yMax - yMin || 1;
  const xy = (x: number, y: number): [number, number] => [
    PAD.l + ((x - xMin) / xSpan) * plotW,
    PAD.t + (1 - (y - yMin) / ySpan) * plotH,
  ];
  const pathOf = (points: Series["segments"][number]["points"]): string =>
    points
      .map((point, index) => {
        const [x, y] = xy(num(point.x), num(point.y));
        return `${index === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`;
      })
      .join(" ");
  const zeroY = xy(xMin, 0)[1];
  const ticks = [xMin, (xMin + xMax) / 2, xMax];

  return (
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={title}>
      <title>{title}</title>
      <line x1={PAD.l} x2={width - PAD.r} y1={height - PAD.b} y2={height - PAD.b} stroke="#C5D5D0" />
      {yZero && zeroY >= PAD.t && zeroY <= height - PAD.b && (
        <line x1={PAD.l} x2={width - PAD.r} y1={zeroY} y2={zeroY} stroke="#52666B" strokeDasharray="2 4" />
      )}
      <defs>
        <clipPath id={clipId}>
          <rect x={PAD.l} y={PAD.t} width={plotW} height={plotH} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        {series.events
          .filter((event) => event.kind === "tieRange")
          .map((event) => {
            const [x0, y] = xy(num(event.x0), 0);
            const [x1] = xy(num(event.x1), 0);
            const left = Math.min(x0, x1);
            const band = Math.max(8, Math.abs(x1 - x0));
            return <rect key={`${event.x0}-${event.x1}`} x={left} y={y - 6} width={band} height={12} fill="#9A671A" opacity={0.22} />;
          })}
        {previous?.segments.map((segment, index) => (
          <path key={`old-${index}`} d={pathOf(segment.points)} fill="none" stroke="#52666B" strokeWidth={1.6} strokeDasharray="1.5 3.5" />
        ))}
        {/* 跳档处引擎已拆成独立段；段与段之间不连线，避免斜连出假交点。 */}
        {series.segments.map((segment, index) => (
          <path key={`now-${index}`} d={pathOf(segment.points)} fill="none" stroke="#152E35" strokeWidth={1.8} />
        ))}
        {series.segments.flatMap((segment, segmentIndex) =>
          segment.points.map((point, pointIndex) => {
            if (point.marker === "none") return null;
            const [cx, cy] = xy(num(point.x), num(point.y));
            const open = point.marker === "open";
            return (
              <circle
                key={`${segmentIndex}-${pointIndex}`}
                cx={cx}
                cy={cy}
                r={open ? 3.6 : 3.2}
                fill={open ? "#FFFFFF" : "#152E35"}
                stroke="#152E35"
                strokeWidth={1.4}
              />
            );
          }),
        )}
        {selected && (
          <>
            <line x1={xy(num(selected.x0), 0)[0]} x2={xy(num(selected.x0), 0)[0]} y1={PAD.t} y2={height - PAD.b} stroke="#9A671A" strokeDasharray="3 3" />
            {selected.x0 !== selected.x1 && (
              <line x1={xy(num(selected.x1), 0)[0]} x2={xy(num(selected.x1), 0)[0]} y1={PAD.t} y2={height - PAD.b} stroke="#9A671A" strokeDasharray="3 3" />
            )}
          </>
        )}
      </g>
      {author && (
        <>
          <circle cx={xy(author.x, author.y)[0]} cy={xy(author.x, author.y)[1]} r={5} fill="#FFFFFF" stroke="#152E35" strokeWidth={1.6} />
          <text x={xy(author.x, author.y)[0] + 8} y={xy(author.x, author.y)[1] - 8} fill="#152E35" fontSize="11">
            原例
          </text>
        </>
      )}
      {authorOff && (
        <text x={width - PAD.r} y={PAD.t + 12} textAnchor="end" fill="#9A671A" fontSize="12">
          原例，另一组条件
        </text>
      )}
      {current && (
        <circle cx={xy(current.x, current.y)[0]} cy={xy(current.x, current.y)[1]} r={5.5} fill={current.tone} stroke="#FFFFFF" strokeWidth={1.8} />
      )}
      {ticks.map((tick) => (
        <text key={tick} x={xy(tick, 0)[0]} y={height - 8} textAnchor="middle" fill="#52666B" fontSize="11">
          {formatTick(tick)}
        </text>
      ))}
      <text x={PAD.l - 8} y={PAD.t + 4} textAnchor="end" fill="#52666B" fontSize="11">
        {formatTick(yMax)}
      </text>
      {yZero && <text x={PAD.l - 8} y={zeroY + 4} textAnchor="end" fill="#52666B" fontSize="11">0</text>}
    </svg>
  );
}

function formatTick(value: number): string {
  const abs = Math.abs(value);
  const places = abs >= 100 ? 0 : abs >= 1 ? 2 : 4;
  const raw = value.toFixed(places);
  const text = places > 0 ? raw.replace(/\.?0+$/, "") : raw;
  const [whole, fraction] = text.split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return fraction ? `${grouped}.${fraction}` : grouped;
}

function Tone({ winner, spec }: { winner: Winner; spec: CalcSpec }) {
  const tone = winner === "A" ? "ok" : winner === "B" ? "stop" : "wait";
  const symbol = winner === "A" ? "▲" : winner === "B" ? "▼" : "=";
  return (
    <b className={`tone-${tone}`}>
      {symbol} {winnerText(spec, winner)}
    </b>
  );
}

export function SensitivityChart({
  spec,
  sensitivity,
  previous,
  axisValue,
  metricValue,
  winner,
  secondaryValue,
  authorX,
  authorY,
  authorOnCurve,
}: {
  spec: CalcSpec;
  sensitivity: Sensitivity | null;
  previous: Series | null;
  axisValue: string;
  metricValue: string | null;
  winner: "A" | "B" | "tie" | null;
  secondaryValue: string | null;
  authorX: string | null;
  authorY: string | null;
  authorOnCurve: boolean;
}) {
  const axis = spec.axes[0];
  const input = spec.inputs.find((item) => item.id === axis.inputId);
  const xMin = num(axis.canonicalMin);
  const xMax = num(axis.canonicalMax);
  const fmtX = (value: string) => (input ? displayNumber(value, input) : formatTick(num(value)));
  const events = sensitivity?.primary.events ?? [];
  const signature = events.map((event) => `${event.kind}:${event.x0}:${event.x1}`).join("|");
  const [index, setIndex] = useState(0);

  useEffect(() => {
    setIndex(nearest(events, num(axisValue)));
    // 只在边界集合变化时把步进对准当前点，拖动滑块不改选中的边界。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature]);

  if (!sensitivity) return <p className="tone-wait">◌ 正在计算边界</p>;

  const selected = events[index] ?? null;
  const primaryStep = stepped(sensitivity.primary);
  const tone = winner === "B" ? "#A23E27" : winner === "tie" ? "#9A671A" : "#075F63";
  const current =
    metricValue == null
      ? null
      : { x: num(axisValue), y: num(metricValue), tone };
  const author = authorOnCurve && authorX && authorY ? { x: num(authorX), y: num(authorY) } : null;
  const secondaryEvent = selected
    ? sensitivity.secondary?.events.find((event) => event.kind === selected.kind && event.x0 === selected.x0 && event.x1 === selected.x1)
    : undefined;

  return (
    <div className="chart-block">
      <div className="legend">
        <span><i className="swatch solid" /> 当前</span>
        {previous && <span><i className="swatch dash" /> 勾选前</span>}
        {author && <span><i className="swatch hollow" /> 原例</span>}
        {authorOnCurve === false && authorX && <span className="tone-wait">◇ 原例，另一组条件</span>}
      </div>
      <h3>{axis.yLabel}</h3>
      <Plot
        title={axis.yLabel}
        series={sensitivity.primary}
        previous={previous}
        xMin={xMin}
        xMax={xMax}
        yZero
        current={current}
        author={author}
        authorOff={!authorOnCurve && authorX != null}
        selected={selected}
        clipId={`clip-${axis.id}`}
        height={156}
      />
      {sensitivity.secondary && (
        <>
          <h3>{sensitivity.secondary.yLabel}</h3>
          <Plot
            title={sensitivity.secondary.yLabel}
            series={sensitivity.secondary}
            previous={null}
            xMin={xMin}
            xMax={xMax}
            yZero={false}
            current={secondaryValue == null ? null : { x: num(axisValue), y: num(secondaryValue), tone: "#152E35" }}
            author={null}
            authorOff={false}
            selected={selected}
            clipId={`clip-${axis.id}-b`}
            height={112}
          />
        </>
      )}
      {sensitivity.note && <p className="tone-wait">◌ {sensitivity.note}</p>}
      {events.length > 0 && selected && (
        <div className="boundary">
          <button type="button" disabled={index <= 0} onClick={() => setIndex((value) => Math.max(0, value - 1))}>
            上一个边界
          </button>
          <button type="button" disabled={index >= events.length - 1} onClick={() => setIndex((value) => Math.min(events.length - 1, value + 1))}>
            下一个边界
          </button>
          <p aria-live="polite">
            <b className={`tone-${mark(eventLabel(selected)).tone}`}>
              {mark(eventLabel(selected)).symbol} {eventLabel(selected)}
            </b>{" "}
            <span className="num">{rangeText(selected, fmtX)}</span>
            {" "}界前 <span className="num">{formatYen(selected.leftValue)}</span> <Tone winner={selected.leftWinner} spec={spec} />
            {" "}界后 <span className="num">{formatYen(selected.rightValue)}</span> <Tone winner={selected.rightWinner} spec={spec} />
            {secondaryEvent && (
              <>
                {" "}副图界前 <span className="num">{formatYen(secondaryEvent.leftValue)}</span>
                {" "}界后 <span className="num">{formatYen(secondaryEvent.rightValue)}</span>
              </>
            )}
          </p>
        </div>
      )}
      {primaryStep ? (
        <table className="numtable">
          <caption>边界两侧</caption>
          <thead>
            <tr>
              <th scope="col">位置</th>
              <th scope="col">界前</th>
              <th scope="col">界后</th>
              <th scope="col">标记</th>
            </tr>
          </thead>
          <tbody>
            {events.map((event, eventIndex) => {
              const kind = eventLabel(event);
              const badge = mark(kind);
              return (
                <tr key={`${event.kind}-${event.x0}-${eventIndex}`} className={eventIndex === index ? "is-hot" : undefined}>
                  <td className="num">{rangeText(event, fmtX)}</td>
                  <td className="num">{formatYen(event.leftValue)} {winnerText(spec, event.leftWinner)}</td>
                  <td className="num">{formatYen(event.rightValue)} {winnerText(spec, event.rightWinner)}</td>
                  <td className={`tone-${badge.tone}`}>{badge.symbol} {kind}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      ) : (
        <table className="numtable">
          <caption>数值</caption>
          <thead>
            <tr>
              <th scope="col">{axis.xLabel}</th>
              <th scope="col">{axis.yLabel}</th>
              <th scope="col">胜方</th>
            </tr>
          </thead>
          <tbody>
            {sensitivity.primary.samples.map((sample) => (
              <tr key={sample.x}>
                <td className="num">{fmtX(sample.x)}</td>
                <td className="num">{formatYen(sample.y)}</td>
                <td><Tone winner={sample.winner} spec={spec} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
