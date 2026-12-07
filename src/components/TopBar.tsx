import { CASES } from "../../packages/engine/index.ts";

export function TopBar({
  seatId,
  compiled,
  onSeat,
  onPaste,
}: {
  seatId: string;
  compiled: boolean;
  onSeat: (id: string) => void;
  onPaste: () => void;
}) {
  return (
    <header className="topbar">
      <div className="brand">代入算</div>
      <nav className="seat-tabs" aria-label="精选场景">
        {CASES.map((item) => (
          <button
            key={item.id}
            type="button"
            className={!compiled && seatId === item.id ? "seat-tab is-active" : "seat-tab"}
            aria-pressed={!compiled && seatId === item.id}
            onClick={() => onSeat(item.id)}
          >
            {item.seatLabel}
          </button>
        ))}
        {compiled && (
          <span className="seat-tab is-active" aria-current="page">
            自定义粘贴
          </span>
        )}
      </nav>
      <label className="seat mobile-only">
        <span className="sr">席位</span>
        <select
          aria-label="席位"
          value={compiled ? "__compiled" : seatId}
          onChange={(event) => {
            if (event.target.value !== "__compiled") onSeat(event.target.value);
          }}
        >
          {compiled && <option value="__compiled">这次粘贴</option>}
          {CASES.map((item) => (
            <option key={item.id} value={item.id}>
              {item.seatLabel}
            </option>
          ))}
        </select>
      </label>
      <button type="button" className="btn primary paste-btn" onClick={onPaste}>
        + 粘贴任意知乎回答
      </button>
    </header>
  );
}
