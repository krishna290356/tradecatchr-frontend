import { AlertTriangle, Bot, Target, Trophy } from "lucide-react";
import { Line, LineChart, ResponsiveContainer } from "recharts";

function clamp(value, min = 0, max = 100) {
  return Math.min(max, Math.max(min, value));
}

function Sparkline({ data, positive }) {
  if (!Array.isArray(data) || data.length < 2) {
    return null;
  }

  return (
    <div className="tc-sparkline-wrap">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data.map((value, i) => ({ i, value }))}>
          <Line
            type="monotone"
            dataKey="value"
            stroke={positive ? "#22c55e" : "#ef4444"}
            strokeWidth={2.4}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

function Ring({ value, size = 112, color = "#22c55e", label, sublabel }) {
  const safe = clamp(Number(value) || 0);
  return (
    <div
      className="tc-ring"
      style={{
        "--ring-size": `${size}px`,
        "--ring-color": color,
        "--ring-value": `${safe}%`,
      }}
    >
      <div className="tc-ring-inner">
        <strong>{label}</strong>
        {sublabel ? <span>{sublabel}</span> : null}
      </div>
    </div>
  );
}

export default function AISignalsPage({
  topTrades,
  isMarketClosedNoSetups,
  setSelectedSymbol,
  analyzeStock,
  takePaperTrade,
  hallBestTrade,
  hallBestTradePct,
  hallBestTradePnl,
  hallSparklineData,
}) {
  return (
    <div className="tc-copilot-grid">
      <article className="tc-card tc-panel">
        <header>
          <div className="title-with-icon">
            <Bot size={16} />
            <h3>Ask TradeCatchr AI</h3>
          </div>
          <span className="ai-chip">BETA</span>
        </header>
        <p className="muted">Interactive AI Q&A is not connected to a real backend endpoint yet.</p>
      </article>

      <article className="tc-card tc-panel">
        <header>
          <div className="title-with-icon">
            <Target size={16} />
            <h3>Top AI Conviction Trades</h3>
          </div>
          <span className="ai-chip">AI</span>
        </header>
        <div className="table-list">
          {topTrades.length === 0 ? (
            <p className="muted">
              {isMarketClosedNoSetups
                ? "No live scanner opportunities while market is closed."
                : "No active scanner opportunities. Run Scanner to refresh."}
            </p>
          ) : (
            topTrades.map((trade, i) => (
              <div key={`${trade.symbol}-${i}-conviction`} className="row">
                <span>{trade.symbol}</span>
                <span className={trade.action === "SELL" ? "down" : "up"}>
                  {trade.action}
                </span>
                <strong>{trade.confidence}%</strong>
                <button
                  type="button"
                  className="mini-action-btn"
                  onClick={() => {
                    setSelectedSymbol(trade.symbol);
                    analyzeStock(trade.symbol);
                  }}
                >
                  Analyze
                </button>
                <button
                  type="button"
                  className="mini-action-btn alt"
                  onClick={() => takePaperTrade(trade)}
                >
                  Paper
                </button>
              </div>
            ))
          )}
        </div>
      </article>

      <article className="tc-card tc-panel">
        <header>
          <div className="title-with-icon">
            <Trophy size={16} />
            <h3>AI Hall of Fame</h3>
          </div>
        </header>
        {!hallBestTrade ? (
          <p className="muted">No closed winning trade yet</p>
        ) : (
          <div className="hall-layout">
            <Ring
              value={clamp(Math.abs(Math.round(hallBestTradePct ?? 0)))}
              size={110}
              color={(hallBestTradePnl ?? 0) >= 0 ? "#22c55e" : "#ef4444"}
              label={`${hallBestTradePct ?? 0}%`}
              sublabel="Best Trade"
            />
            <div className="hall-meta">
              <p>Best Trade</p>
              <h4>{hallBestTrade.symbol}</h4>
              <strong className={(hallBestTradePnl ?? 0) >= 0 ? "up" : "down"}>
                {(hallBestTradePnl ?? 0).toFixed(2)}
              </strong>
              <Sparkline positive={(hallBestTradePnl ?? 0) >= 0} data={hallSparklineData} />
            </div>
          </div>
        )}
      </article>

      <article className="tc-card tc-panel">
        <header>
          <div className="title-with-icon">
            <AlertTriangle size={16} />
            <h3>Missed Opportunities</h3>
          </div>
        </header>
        <p className="muted">Historical missed-opportunity tracking is not available from current backend endpoints.</p>
      </article>
    </div>
  );
}
