import { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Bell,
  Bot,
  BriefcaseBusiness,
  Dna,
  FlaskConical,
  Newspaper,
  Radar,
  ScanLine,
  Shield,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  Zap,
} from "lucide-react";
import { CandlestickSeries, createChart } from "lightweight-charts";
import { Line, LineChart, ResponsiveContainer } from "recharts";
import { fetchCandles } from "@/lib/api/tradecatchrApi";
import Sidebar from "./Sidebar";
import TopBar from "./TopBar";

const marketIndexSymbols = [
  { label: "NIFTY 50", symbol: "^NSEI" },
  { label: "BANKNIFTY", symbol: "^NSEBANK" },
  { label: "SENSEX", symbol: "^BSESN" },
  { label: "INDIA VIX", symbol: "^INDIAVIX" },
];

function clamp(value, min = 0, max = 100) {
  return Math.min(max, Math.max(min, value));
}

function getNseMarketStatus(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);

  const weekday = parts.find((part) => part.type === "weekday")?.value ?? "";
  const hour = Number(parts.find((part) => part.type === "hour")?.value ?? 0);
  const minute = Number(parts.find((part) => part.type === "minute")?.value ?? 0);
  const totalMinutes = hour * 60 + minute;

  const isWeekday = !["Sat", "Sun"].includes(weekday);

  if (!isWeekday) {
    return { label: "Market Closed", tone: "closed" };
  }

  if (totalMinutes < 9 * 60 + 15) {
    return { label: "Pre Market", tone: "pre" };
  }

  if (totalMinutes <= 15 * 60 + 30) {
    return { label: "Market Open", tone: "open" };
  }

  return { label: "Market Closed", tone: "closed" };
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

function MiniCandleChart({ candles }) {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || !Array.isArray(candles) || candles.length < 2) {
      return undefined;
    }

    const container = containerRef.current;

    const chart = createChart(container, {
      width: container.clientWidth,
      height: 82,
      attributionLogo: false,
      layout: {
        background: { color: "transparent" },
        textColor: "transparent",
      },
      grid: {
        vertLines: { visible: false },
        horzLines: { visible: false },
      },
      crosshair: {
        vertLine: { visible: false, labelVisible: false },
        horzLine: { visible: false, labelVisible: false },
      },
      rightPriceScale: {
        visible: false,
        borderVisible: false,
      },
      leftPriceScale: {
        visible: false,
        borderVisible: false,
      },
      timeScale: {
        visible: false,
        borderVisible: false,
      },
      handleScroll: false,
      handleScale: false,
    });

    const series = chart.addSeries(CandlestickSeries, {
      upColor: "#22c55e",
      downColor: "#ef4444",
      borderVisible: false,
      wickUpColor: "#22c55e",
      wickDownColor: "#ef4444",
      priceLineVisible: false,
      lastValueVisible: false,
    });

    series.setData(candles);
    chart.timeScale().fitContent();

    const observer = new ResizeObserver(() => {
      chart.applyOptions({ width: container.clientWidth });
      chart.timeScale().fitContent();
    });
    observer.observe(container);

    return () => {
      observer.disconnect();
      chart.remove();
    };
  }, [candles]);

  return <div ref={containerRef} className="tc-mini-candle" />;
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

export default function DashboardPage({
  user,
  loading,
  fetchScan,
  portfolio,
  scanData,
  setSelectedSymbol,
  analyzeStock,
  takePaperTrade,
  selectedSymbol,
  paperTrades,
  analysis,
  activeTab,
  setActiveTab,
  logout,
}) {
  const activeSymbol = selectedSymbol || "RELIANCE.NS";
  const setups = scanData?.setups ?? [];
  const [indexCardsState, setIndexCardsState] = useState({});
  const [marketStatus, setMarketStatus] = useState(() => getNseMarketStatus());

  useEffect(() => {
    let cancelled = false;

    async function loadIndexCards() {
      const loadingState = marketIndexSymbols.reduce((acc, item) => {
        acc[item.symbol] = { status: "loading" };
        return acc;
      }, {});
      setIndexCardsState(loadingState);

      const results = await Promise.all(
        marketIndexSymbols.map(async (item) => {
          try {
            const response = await fetchCandles(item.symbol);
            const candles = Array.isArray(response?.candles) ? response.candles : [];

            if (candles.length < 2) {
              return [item.symbol, { status: "unavailable" }];
            }

            const recentCandles = candles.slice(-30);
            const validCandles = recentCandles
              .map((candle) => ({
                time: Number(candle?.time),
                open: Number(candle?.open),
                high: Number(candle?.high),
                low: Number(candle?.low),
                close: Number(candle?.close),
              }))
              .filter(
                (candle) =>
                  Number.isFinite(candle.time) &&
                  Number.isFinite(candle.open) &&
                  Number.isFinite(candle.high) &&
                  Number.isFinite(candle.low) &&
                  Number.isFinite(candle.close)
              );

            if (validCandles.length < 2) {
              return [item.symbol, { status: "unavailable" }];
            }

            const closeSeries = validCandles
              .map((candle) => candle.close)
              .filter((value) => Number.isFinite(value));

            if (closeSeries.length < 2) {
              return [item.symbol, { status: "unavailable" }];
            }

            const firstClose = closeSeries[0];
            const latestClose = closeSeries[closeSeries.length - 1];
            const changePct =
              firstClose === 0 ? 0 : ((latestClose - firstClose) / firstClose) * 100;

            return [
              item.symbol,
              {
                status: "ready",
                latestClose,
                changePct,
                candles: validCandles,
              },
            ];
          } catch (error) {
            return [item.symbol, { status: "unavailable" }];
          }
        })
      );

      if (cancelled) {
        return;
      }

      setIndexCardsState(Object.fromEntries(results));
    }

    loadIndexCards();
    const interval = setInterval(loadIndexCards, 120000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    const update = () => setMarketStatus(getNseMarketStatus());
    update();
    const interval = setInterval(update, 60000);
    return () => clearInterval(interval);
  }, []);

  const indexCards = useMemo(
    () =>
      marketIndexSymbols.map((item) => ({
        ...item,
        data: indexCardsState[item.symbol] ?? { status: "loading" },
      })),
    [indexCardsState]
  );

  function toScore(setup) {
    const qualityBase =
      setup?.strategy_quality === "STRONG"
        ? 72
        : setup?.strategy_quality === "MODERATE"
        ? 62
        : 48;

    const winRatePart = Number.isFinite(Number(setup?.win_rate))
      ? Math.max(0, Math.min(20, Math.round(Number(setup.win_rate) / 5)))
      : 0;

    const profitFactorPart = Number.isFinite(Number(setup?.profit_factor))
      ? Math.max(0, Math.min(12, Math.round(Number(setup.profit_factor) * 4)))
      : 0;

    return Math.max(0, Math.min(99, qualityBase + winRatePart + profitFactorPart));
  }

  const normalizedSetups = setups.map((setup) => ({
    ...setup,
    action: setup.signal ?? "BUY",
    confidence: toScore(setup),
    reason: setup.technical_reason,
  }));
  const isMarketClosedNoSetups =
    marketStatus.tone === "closed" && normalizedSetups.length === 0;

  const radarItems = normalizedSetups
    .slice()
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, 5);

  const topTrades = normalizedSetups
    .slice()
    .sort((a, b) => {
      const aBuy = a.action === "BUY" ? 0 : 1;
      const bBuy = b.action === "BUY" ? 0 : 1;
      if (aBuy !== bBuy) return aBuy - bBuy;
      return b.confidence - a.confidence;
    })
    .slice(0, 5);

  const radarPointSlots = [
    { x: 54, y: 22 },
    { x: 74, y: 40 },
    { x: 42, y: 54 },
    { x: 82, y: 74 },
    { x: 30, y: 82 },
  ];

  const radarBlips = radarItems.slice(0, 5).map((item, i) => {
    const slot = radarPointSlots[i] ?? radarPointSlots[radarPointSlots.length - 1];
    return {
      ...item,
      ...slot,
      size: Math.max(8, Math.min(14, Math.round(item.confidence / 10) + 4)),
    };
  });

  const hasScannerData = normalizedSetups.length > 0;
  const hasPortfolioData = Boolean(portfolio && !portfolio.error);

  const buyCount = normalizedSetups.filter((item) => item.action === "BUY").length;
  const sellCount = normalizedSetups.filter((item) => item.action === "SELL").length;
  const directionalCount = buyCount + sellCount;

  const buyRatio = directionalCount > 0 ? buyCount / directionalCount : 0;
  const sellRatio = directionalCount > 0 ? sellCount / directionalCount : 0;

  const avgConfidence = hasScannerData
    ? Math.round(
        normalizedSetups.reduce((sum, item) => sum + Number(item.confidence || 0), 0) /
          normalizedSetups.length
      )
    : null;

  const profitFactors = normalizedSetups
    .map((item) => Number(item.profit_factor))
    .filter((value) => Number.isFinite(value));

  const avgProfitFactor =
    profitFactors.length > 0
      ? Number(
          (
            profitFactors.reduce((sum, value) => sum + value, 0) / profitFactors.length
          ).toFixed(2)
        )
      : null;

  const marketBias =
    directionalCount === 0
      ? "Neutral"
      : buyRatio > sellRatio
      ? "Bullish"
      : sellRatio > buyRatio
      ? "Bearish"
      : "Neutral";

  const topOpportunity = radarItems[0] ?? null;
  const avoidSetup = normalizedSetups
    .slice()
    .sort((a, b) => {
      const aSell = a.action === "SELL" ? 0 : 1;
      const bSell = b.action === "SELL" ? 0 : 1;
      if (aSell !== bSell) return aSell - bSell;
      return a.confidence - b.confidence;
    })[0] ?? null;

  const scannerVolatilityProxy =
    avgConfidence == null
      ? null
      : clamp(Math.round((100 - avgConfidence) * 0.6 + sellRatio * 40));

  const marketOutlookSparkline = radarItems.map((item) => item.confidence);

  const reasonPool = [];
  radarItems.forEach((item) => {
    const raw = Array.isArray(item.reason) ? item.reason : [item.reason];
    raw.forEach((reason) => {
      const text = typeof reason === "string" ? reason.trim() : "";
      if (text) {
        reasonPool.push(text);
      }
    });
  });
  const whyTodayItems = [...new Set(reasonPool)].slice(0, 5);

  const winRate = hasPortfolioData ? Number(portfolio.win_rate ?? 0) : null;
  const totalPnl = hasPortfolioData ? Number(portfolio.total_pnl ?? 0) : null;
  const openTrades = hasPortfolioData ? Number(portfolio.open_trades ?? 0) : 0;
  const closedTrades = hasPortfolioData ? Number(portfolio.closed_trades ?? 0) : 0;
  const totalTrades = openTrades + closedTrades;

  const confidenceScorePart = avgConfidence ?? null;
  const profitFactorScorePart =
    avgProfitFactor == null ? null : clamp(Math.round((avgProfitFactor / 3) * 100));
  const closedTradesScorePart =
    closedTrades > 0 ? clamp(Math.round((Math.min(closedTrades, 20) / 20) * 100)) : null;
  const pnlPerClosedTrade =
     totalPnl != null ? totalPnl / Math.max(1, closedTrades) : null;
  const pnlScorePart =
    pnlPerClosedTrade == null
      ? null
      : clamp(
          Math.round(
            50 +
              Math.sign(pnlPerClosedTrade) *
                Math.min(50, Math.log10(Math.abs(pnlPerClosedTrade) + 1) * 20)
          )
        );

  // Trading score formula (0-100):
  // 35% win rate + 25% scanner confidence + 20% avg profit factor
  // + 15% average PnL per closed trade + 5% closed-trade sample depth.
  const weightedScoreParts = [
    { value: winRate, weight: 0.35 },
    { value: confidenceScorePart, weight: 0.25 },
    { value: profitFactorScorePart, weight: 0.2 },
    { value: pnlScorePart, weight: 0.15 },
    { value: closedTradesScorePart, weight: 0.05 },
  ].filter((part) => Number.isFinite(part.value));

  const weightedTotalWeight = weightedScoreParts.reduce((sum, part) => sum + part.weight, 0);
  const tradingScore =
    weightedTotalWeight > 0
      ? Math.round(
          weightedScoreParts.reduce(
            (sum, part) => sum + Number(part.value) * part.weight,
            0
          ) / weightedTotalWeight
        )
      : null;

  const tradingLevel =
    tradingScore == null
      ? null
      : {
          level: Math.max(1, Math.ceil(tradingScore / 10)),
          title:
            tradingScore >= 80
              ? "Elite"
              : tradingScore >= 65
              ? "Advanced"
              : tradingScore >= 50
              ? "Developing"
              : "Early Stage",
        };

  const portfolioHealthScoreParts = [
   { value: winRate, weight: 0.55 },
    { value: pnlScorePart, weight: 0.25 },
    {
      value:
        totalTrades > 0
          ? clamp(Math.round((closedTrades / Math.max(1, totalTrades)) * 100))
          : null,
      weight: 0.2,
    },
  ].filter((part) => Number.isFinite(part.value));

  const portfolioHealthWeight = portfolioHealthScoreParts.reduce(
    (sum, part) => sum + part.weight,
    0
  );
  const portfolioHealthScore =
    portfolioHealthWeight > 0
      ? Math.round(
          portfolioHealthScoreParts.reduce(
            (sum, part) => sum + Number(part.value) * part.weight,
            0
          ) / portfolioHealthWeight
        )
      : null;

  const exposureRatio = totalTrades > 0 ? Math.round((openTrades / totalTrades) * 100) : null;

  const dnaAvailable = hasScannerData && hasPortfolioData;
  const marketDNA = dnaAvailable
    ? {
        momentum: clamp(Math.round(buyRatio * 100)),
        trendStrength: clamp(avgConfidence ?? 0),
        volatilityProxy: clamp(Math.round((100 - (avgConfidence ?? 0)) * 0.6 + sellRatio * 40)),
        liquidityProxy: clamp(
          Math.round((normalizedSetups.length / Math.max(1, normalizedSetups.length + openTrades)) * 100)
        ),
        riskAppetite: clamp(Math.round(buyRatio * 60 + Number(winRate ?? 0) * 0.4)),
      }
    : null;

  const hallBestTrade = hasPortfolioData ? portfolio.best_trade ?? null : null;
  const hallBestTradePnl = hallBestTrade ? Number(hallBestTrade.pnl ?? 0) : null;
  const hallBestTradePct =
    hallBestTrade && Number(hallBestTrade.entry)
      ? Number(((Number(hallBestTrade.pnl ?? 0) / Number(hallBestTrade.entry)) * 100).toFixed(2))
      : null;

  let runningClosedPnl = 0;
  const hallSparklineData = (paperTrades || [])
    .filter((trade) => trade.status === "CLOSED" && Number.isFinite(Number(trade.pnl)))
    .map((trade) => {
      runningClosedPnl += Number(trade.pnl);
      return Number(runningClosedPnl.toFixed(2));
    });

  const bestSetup = radarItems[0] ?? null;
  const bestSetupMovePct =
    bestSetup && Number(bestSetup.entry) && Number(bestSetup.target)
      ? Number(
          (
            (bestSetup.action === "SELL"
              ? (Number(bestSetup.entry) - Number(bestSetup.target)) / Number(bestSetup.entry)
              : (Number(bestSetup.target) - Number(bestSetup.entry)) / Number(bestSetup.entry)) *
            100
          ).toFixed(2)
        )
      : null;

  const briefingText =
    scanData?.ai_explanation ||
    analysis?.ai_explanation ||
    "Run scanner to generate AI briefing";

  return (
    <main className="tc-dashboard-shell">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        logout={logout}
        user={user}
      />

      <section className="tc-dashboard-content tc-dashboard-reference">
        <TopBar fetchScan={fetchScan} loading={loading} logout={logout} />

        <div className="tc-copilot-header tc-card">
          <div className="tc-copilot-header-main">
            <div className="tc-copilot-icon">
              <Sparkles size={20} />
            </div>
            <div>
              <h1>AI Copilot Briefing</h1>
              <p>{briefingText}</p>
            </div>
          </div>
          <div className={`tc-copilot-badge tc-market-${marketStatus.tone}`}>
            {marketStatus.label}
          </div>
        </div>

        <div className="tc-copilot-grid">
          <article className="tc-card tc-panel market-outlook">
            <header>
              <div className="title-with-icon">
                <TrendingUp size={16} />
                <h3>Market Outlook</h3>
              </div>
              <span className="pill">{marketBias}</span>
            </header>

                        {!hasScannerData ? (
              isMarketClosedNoSetups ? (
                <div className="market-closed-state">
                  <strong>Market Closed</strong>
                  <p>Market closed. Live outlook will update during market hours.</p>
                </div>
              ) : (
                <p className="muted">Run scanner to generate market outlook.</p>
              )
            ) : (
              <div className="market-outlook-body">
                <div className="market-outlook-left">
                  <div className="outlook-tags">
                    <span>Top: {topOpportunity?.symbol ?? "-"}</span>
                    <span>Avoid: {avoidSetup?.symbol ?? "-"}</span>
                    <span>BUY: {buyCount}</span>
                    <span>SELL: {sellCount}</span>
                  </div>
                  <div className="outlook-summary">
                    <p>
                      Avg. scanner confidence: {avgConfidence ?? "-"}%
                    </p>
                    <p>
                      Avg. profit factor: {avgProfitFactor ?? "-"}
                    </p>
                  </div>
                  <div className="outlook-volatility">
                    <p>Volatility Proxy</p>
                    <strong>
                      {scannerVolatilityProxy == null
                        ? "-"
                        : scannerVolatilityProxy >= 67
                        ? "High"
                        : scannerVolatilityProxy >= 34
                        ? "Medium"
                        : "Low"}
                    </strong>
                    <Sparkline
                      positive={(avgConfidence ?? 0) >= 50}
                      data={marketOutlookSparkline}
                    />
                  </div>
                </div>

                <Ring
                  value={avgConfidence ?? 0}
                  size={122}
                  color={marketBias === "Bearish" ? "#ef4444" : "#22c55e"}
                  label={`${avgConfidence ?? 0}%`}
                  sublabel="Confidence"
                />
              </div>
            )}
          </article>

          {indexCards.map((item) => {
            if (item.data.status === "loading") {
              return (
                <article key={item.symbol} className="tc-card tc-panel index-card">
                  <h4>{item.label}</h4>
                  <p>Loading...</p>
                  <span>Fetching live candles</span>
                </article>
              );
            }

            if (item.data.status !== "ready") {
              return (
                <article key={item.symbol} className="tc-card tc-panel index-card">
                  <h4>{item.label}</h4>
                  <p>--</p>
                  <span>Market data unavailable</span>
                </article>
              );
            }

            const isUp = Number(item.data.changePct) >= 0;
            return (
              <article
                key={item.symbol}
                className={`tc-card tc-panel index-card ${isUp ? "index-up" : "index-down"}`}
              >
                <h4>{item.label}</h4>
                <p>{Number(item.data.latestClose).toFixed(2)}</p>
                <span className={isUp ? "up" : "down"}>
                  {isUp ? "+" : ""}
                  {Number(item.data.changePct).toFixed(2)}%
                </span>
                <MiniCandleChart candles={item.data.candles} />
              </article>
            );
          })}

          <article className="tc-card tc-panel">
            <header>
              <div className="title-with-icon">
                <ShieldCheck size={16} />
                <h3>Why Today Matters</h3>
              </div>
              <span className="ai-chip">AI</span>
            </header>
            {whyTodayItems.length === 0 ? (
              <p className="muted">No scanner reasons available yet. Run scanner to populate this card.</p>
            ) : (
              <>
                <ol className="number-list">
                  {whyTodayItems.map((item, index) => (
                    <li key={`reason-${index}`}>{item}</li>
                  ))}
                </ol>
                <button
                  type="button"
                  className="inline-link-btn"
                  onClick={() => analyzeStock(activeSymbol)}
                >
                  View Full Analysis <ArrowRight size={14} />
                </button>
              </>
            )}
          </article>

          <article className="tc-card tc-panel">
            <header>
              <div className="title-with-icon">
                <Radar size={16} />
                <h3>Opportunity Radar</h3>
              </div>
              <span className="ai-chip">AI</span>
            </header>

                        <div className="radar-layout">
              <div className={`radar-visual ${loading ? "is-loading" : ""}`}>
                <div className="radar-rings" />
                <div className="radar-sweep" />
                <span className="radar-center-dot" />
                {isMarketClosedNoSetups && !loading ? (
                  <span className="radar-closed-chip">Market Closed</span>
                ) : null}
                {!loading &&
                  radarBlips.map((item, i) => (
                    <span
                      key={`${item.symbol}-blip-${i}`}
                      className="radar-blip"
                      style={{
                        left: `${item.x}%`,
                        top: `${item.y}%`,
                        width: `${item.size}px`,
                        height: `${item.size}px`,
                      }}
                      title={`${item.symbol} ${item.confidence}%`}
                    />
                  ))}
              </div>

              <div className="opportunity-list">
                {loading && (
                  <>
                    <p className="muted"><strong>Scanning...</strong></p>
                    <p className="muted">Scanning market...</p>
                  </>
                )}
                                {!loading && radarItems.length === 0 ? (
                  isMarketClosedNoSetups ? (
                    <div className="market-closed-state compact">
                      <strong>Market Closed</strong>
                      <p>Scanner will resume when NSE opens.</p>
                    </div>
                  ) : (
                    <p className="muted">No active opportunities detected</p>
                  )
                ) : !loading ? (
                  radarItems.map((item, i) => (
                    <button
                      key={`${item.symbol}-${i}`}
                      type="button"
                      onClick={() => {
                        setSelectedSymbol(item.symbol);
                        analyzeStock(item.symbol);
                      }}
                      className="opportunity-item"
                      title={
                        Array.isArray(item.reason)
                          ? item.reason.join(" | ")
                          : item.reason || "Scanner setup"
                      }
                    >
                      <span>{item.symbol}</span>
                      <strong>{item.confidence}%</strong>
                    </button>
                  ))
                ) : null}
              </div>
            </div>
          </article>

          <article className="tc-card tc-panel">
            <header>
              <div className="title-with-icon">
                <Bot size={16} />
                <h3>Ask TradeCatchr AI</h3>
              </div>
              <span className="ai-chip">BETA</span>
            </header>
            <p className="muted">Connect data source</p>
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
                <Activity size={16} />
                <h3>Portfolio Health</h3>
              </div>
              <span className="ai-chip">AI</span>
            </header>
            {!hasPortfolioData ? (
              <p className="muted">Paper trading summary unavailable.</p>
            ) : (
              <div className="health-score">
                <Ring
                  value={portfolioHealthScore ?? 0}
                  size={106}
                  color={(portfolioHealthScore ?? 0) >= 60 ? "#22c55e" : "#f59e0b"}
                  label={`${portfolioHealthScore ?? 0}`}
                  sublabel="Health"
                />
                <div>
                  <p>Win Rate <strong>{winRate ?? 0}%</strong></p>
                  <p>Total PnL <strong>{(totalPnl ?? 0).toFixed(2)}</strong></p>
                  <p>Open / Closed <strong>{openTrades} / {closedTrades}</strong></p>
                  <p>Exposure Ratio <strong>{exposureRatio == null ? "-" : `${exposureRatio}%`}</strong></p>
                </div>
              </div>
            )}
          </article>

          <article className="tc-card tc-panel">
            <header>
              <div className="title-with-icon">
                <Dna size={16} />
                <h3>Market DNA</h3>
              </div>
              <span className="ai-chip">AI</span>
            </header>
            {!marketDNA ? (
              <p className="muted">Run scanner to calculate Market DNA</p>
            ) : (
              <div className="market-dna-layout">
                <div className="dna-visual">
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
                <div className="dna-grid">
                  <p>Momentum <strong>{marketDNA.momentum}%</strong></p>
                  <p>Trend Strength <strong>{marketDNA.trendStrength}%</strong></p>
                  <p>Volatility Proxy <strong>{marketDNA.volatilityProxy}%</strong></p>
                  <p>Liquidity Proxy <strong>{marketDNA.liquidityProxy}%</strong></p>
                  <p>Risk Appetite <strong>{marketDNA.riskAppetite}%</strong></p>
                </div>
              </div>
            )}
          </article>

          <article className="tc-card tc-panel">
            <header>
              <div className="title-with-icon">
                <Trophy size={16} />
                <h3>Trading Score</h3>
              </div>
            </header>
            {tradingScore == null || !tradingLevel ? (
              <p className="muted">Run scanner or complete paper trades to calculate score.</p>
            ) : (
              <>
                <div className="score-layout">
                  <div>
                    <h4>Level {tradingLevel.level}</h4>
                    <p>{tradingLevel.title}</p>
                  </div>
                  <Ring
                    value={tradingScore}
                    size={122}
                    color="#3b82f6"
                    label={`${tradingScore}`}
                    sublabel="Score"
                  />
                </div>
                <div className="score-footer">
                  <span><Shield size={14} /> Win {winRate ?? 0}%</span>
                  <span><TrendingUp size={14} /> Avg Confidence {avgConfidence ?? 0}%</span>
                </div>
              </>
            )}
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
            <p className="muted">Connect data source</p>
            <p className="muted">Historical missed-opportunity tracking is not available from current backend endpoints.</p>
          </article>

          <article className="tc-card tc-panel">
            <header>
              <div className="title-with-icon">
                <BarChart3 size={16} />
                <h3>AI Performance Overview</h3>
              </div>
            </header>
            <div className="perf-grid">
              <div className="perf-box">
                <span>Signals Generated</span>
                <strong>{setups.length}</strong>
              </div>
              <div className="perf-box">
                <span>Win Rate</span>
                <strong>{winRate == null ? "--" : `${winRate}%`}</strong>
              </div>
              <div className="perf-box">
                <span>Avg Profit Factor</span>
                <strong>{avgProfitFactor ?? "--"}</strong>
              </div>
            </div>
            {setups.length === 0 && winRate == null && avgProfitFactor == null ? (
              <p className="muted">No performance data available. Run Scanner to populate.</p>
            ) : (
              <div className="perf-best">
                <span>Best Signal</span>
                <strong>{bestSetup?.symbol ?? "--"}</strong>
                <b className={(bestSetupMovePct ?? 0) >= 0 ? "up" : "down"}>
                  {bestSetupMovePct == null ? "--" : `${bestSetupMovePct}%`}
                </b>
              </div>
            )}
          </article>

          <article className="tc-card tc-panel">
            <header>
              <div className="title-with-icon">
                <Newspaper size={16} />
                <h3>Recent News Summary</h3>
              </div>
              <span className="ai-chip">AI</span>
            </header>
            <p className="muted">Connect data source</p>
            <p className="muted">No real news feed endpoint is connected yet.</p>
          </article>
        </div>

        <div className="tc-card tc-quick-actions">
          <h3>Quick Actions</h3>
          <div className="quick-actions-grid">
            <button type="button" className="qa-btn qa-purple">
              <Zap size={16} /> Generate Signals
            </button>
            <button type="button" className="qa-btn qa-blue" onClick={fetchScan}>
              <ScanLine size={16} /> Run Scanner
            </button>
            <button
              type="button"
              className="qa-btn qa-green"
              onClick={() => setActiveTab("portfolio")}
            >
              <BriefcaseBusiness size={16} /> Paper Trading
            </button>
            <button
              type="button"
              className="qa-btn qa-amber"
              onClick={() => setActiveTab("backtest")}
            >
              <FlaskConical size={16} /> Backtest Strategy
            </button>
            <button type="button" className="qa-btn qa-red">
              <Bell size={16} /> Create Alert
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}