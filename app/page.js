"use client";

import { useEffect, useState } from "react";
import {
  analyzeSymbol,
  closePaperTrade as closePaperTradeApi,
  fetchEquityCurve as fetchEquityCurveApi,
  fetchPaperTradesLive,
  fetchPortfolioSummary as fetchPortfolioSummaryApi,
  fetchScannerResults,
  login,
  openPaperTrade,
  register,
  resetPassword as resetPasswordApi,
  sendOtp as sendOtpApi,
} from "@/lib/api/tradecatchrApi";
import AuthPage from "./components/AuthPage";
import AISignalsPage from "./components/AISignalsPage";
import DashboardPage from "./components/DashboardPage";
import ForgotPasswordPage from "./components/ForgotPasswordPage";
import MarketsPage from "./components/MarketsPage";
import NewsPage from "./components/NewsPage";
import Sidebar from "./components/Sidebar";
import TopBar from "./components/TopBar";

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

  if (["Sat", "Sun"].includes(weekday)) {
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

function getSetupScore(setup) {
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

export default function Home() {
  const [scanData, setScanData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedSymbol, setSelectedSymbol] = useState("RELIANCE.NS");
  const [analysis, setAnalysis] = useState(null);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [error, setError] = useState("");
  const [paperTrades, setPaperTrades] = useState([]);
  const [portfolio, setPortfolio] = useState(null);
  const [equityCurve, setEquityCurve] = useState([]);
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [marketStatus, setMarketStatus] = useState(() => getNseMarketStatus());
  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [forgotMode, setForgotMode] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [resetData, setResetData] = useState({
    email: "",
    otp: "",
    newPassword: "",
  });

  function updateTradePnL(livePrice) {
    setPaperTrades((prevTrades) => {
      return prevTrades.map((trade) => {
        if (trade.symbol !== selectedSymbol || trade.status !== "OPEN") {
          return trade;
        }

        let pnl = 0;

        if (trade.signal === "BUY") {
          pnl = livePrice - trade.entry;
        } else {
          pnl = trade.entry - livePrice;
        }

        return {
          ...trade,
          live_price: livePrice,
          live_pnl: Number(pnl.toFixed(2)),
          live_pnl_percent: Number(((pnl / trade.entry) * 100).toFixed(2)),
        };
      });
    });
  }

  async function sendOtp() {
    try {
      const data = await sendOtpApi(resetData.email);

      if (data.error) {
        setError(data.error);
        return;
      }

      setOtpSent(true);
      setError("");
    } catch (err) {
      setError("Failed to send OTP");
    }
  }

  async function resetPassword() {
    try {
      const data = await resetPasswordApi({
        email: resetData.email,
        otp: resetData.otp,
        newPassword: resetData.newPassword,
      });

      if (data.error) {
        setError(data.error);
        return;
      }

      setForgotMode(false);
      setOtpSent(false);
      setResetData({ email: "", otp: "", newPassword: "" });
      alert("Password reset successful");
    } catch (err) {
      setError("Reset failed");
    }
  }

  async function fetchEquityCurve() {
    try {
      const data = await fetchEquityCurveApi();
      setEquityCurve(data.equity_curve || []);
    } catch (err) {
      console.log("Equity curve error", err);
    }
  }

  async function fetchPortfolioSummary() {
    try {
      const data = await fetchPortfolioSummaryApi();
      setPortfolio(data);
    } catch (err) {
      console.log("Portfolio summary error", err);
    }
  }

  async function fetchPaperTrades() {
    try {
      const data = await fetchPaperTradesLive();

      if (data.error) {
        setPaperTrades([]);
        return;
      }

      setPaperTrades(data.trades || []);
      fetchPortfolioSummary();
      fetchEquityCurve();
    } catch (err) {
      console.log("Paper trades error", err);
    }
  }

  async function handleAuth() {
    try {
      setError("");

      const data =
        authMode === "login"
          ? await login(authForm.email, authForm.password)
          : await register(authForm.name, authForm.email, authForm.password);

      if (data.error) {
        setError(data.error);
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      setUser(data.user);
      setPaperTrades([]);
      setPortfolio(null);
      setEquityCurve([]);

      fetchPaperTrades();
      fetchPortfolioSummary();
      fetchEquityCurve();
      setError("");
    } catch (err) {
      setError("Auth failed. Check backend.");
    }
  }

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setUser(null);
    setPaperTrades([]);
    setPortfolio(null);
    setEquityCurve([]);
    setAnalysis(null);
    setScanData(null);
  }

  async function takePaperTrade(setup) {
    await openPaperTrade(setup);

    fetchPaperTrades();
  }

  async function closePaperTrade(trade) {
    const exitPrice = prompt("Enter exit price:");

    if (!exitPrice) return;

    await closePaperTradeApi(trade.id, exitPrice);

    fetchPaperTrades();
  }

  async function fetchScan() {
    try {
      setLoading(true);
      setError("");

      const data = await fetchScannerResults();

      setScanData(data);
    } catch (err) {
      setError("Backend not connected. Make sure FastAPI is running on port 8000.");
    } finally {
      setLoading(false);
    }
  }

  async function analyzeStock(symbol = selectedSymbol) {
    try {
      setAnalysisLoading(true);
      setError("");

      const data = await analyzeSymbol(symbol);

      setAnalysis(data);
    } catch (err) {
      setError("Could not analyze stock. Check backend server.");
    } finally {
      setAnalysisLoading(false);
    }
  }

  useEffect(() => {
    async function loadData() {
      await fetchScan();
      await analyzeStock("RELIANCE.NS");
      await fetchPaperTrades();
      await fetchPortfolioSummary();
      await fetchEquityCurve();
    }

    loadData();

    const interval = setInterval(() => {
      fetchScan();
    }, 60000);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const savedUser = localStorage.getItem("user");

    if (!savedUser) return;

    setTimeout(() => {
      setUser(JSON.parse(savedUser));
    }, 0);
  }, []);

  useEffect(() => {
    const update = () => setMarketStatus(getNseMarketStatus());
    update();
    const interval = setInterval(update, 60000);
    return () => clearInterval(interval);
  }, []);

  if (forgotMode) {
    return (
      <ForgotPasswordPage
        error={error}
        resetData={resetData}
        setResetData={setResetData}
        otpSent={otpSent}
        sendOtp={sendOtp}
        resetPassword={resetPassword}
        onBack={() => {
          setForgotMode(false);
          setOtpSent(false);
        }}
      />
    );
  }

  if (!user) {
    return (
      <AuthPage
        error={error}
        authMode={authMode}
        setAuthMode={setAuthMode}
        authForm={authForm}
        setAuthForm={setAuthForm}
        handleAuth={handleAuth}
        onForgotPassword={() => setForgotMode(true)}
      />
    );
  }

  const setups = scanData?.setups ?? [];
  const normalizedSetups = setups.map((setup) => ({
    ...setup,
    action: setup.signal ?? "BUY",
    confidence: getSetupScore(setup),
    reason: setup.technical_reason,
  }));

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

  const isMarketClosedNoSetups =
    marketStatus.tone === "closed" && normalizedSetups.length === 0;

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

  const hasPortfolioData = Boolean(portfolio && !portfolio.error);
  const buyCount = normalizedSetups.filter((item) => item.action === "BUY").length;
  const sellCount = normalizedSetups.filter((item) => item.action === "SELL").length;
  const directionalCount = buyCount + sellCount;
  const buyRatio = directionalCount > 0 ? buyCount / directionalCount : 0;
  const sellRatio = directionalCount > 0 ? sellCount / directionalCount : 0;
  const avgConfidence =
    normalizedSetups.length > 0
      ? Math.round(
          normalizedSetups.reduce((sum, item) => sum + Number(item.confidence || 0), 0) /
            normalizedSetups.length
        )
      : null;
  const winRate = hasPortfolioData ? Number(portfolio.win_rate ?? 0) : null;
  const openTrades = hasPortfolioData ? Number(portfolio.open_trades ?? 0) : 0;
  const marketDNA =
    normalizedSetups.length > 0 && hasPortfolioData
      ? {
          momentum: clamp(Math.round(buyRatio * 100)),
          trendStrength: clamp(avgConfidence ?? 0),
          volatilityProxy: clamp(
            Math.round((100 - (avgConfidence ?? 0)) * 0.6 + sellRatio * 40)
          ),
          liquidityProxy: clamp(
            Math.round(
              (normalizedSetups.length /
                Math.max(1, normalizedSetups.length + openTrades)) *
                100
            )
          ),
          riskAppetite: clamp(Math.round(buyRatio * 60 + Number(winRate ?? 0) * 0.4)),
        }
      : null;

  const hallBestTrade = hasPortfolioData ? portfolio.best_trade ?? null : null;
  const hallBestTradePnl = hallBestTrade ? Number(hallBestTrade.pnl ?? 0) : null;
  const hallBestTradePct =
    hallBestTrade && Number(hallBestTrade.entry)
      ? Number(
          ((Number(hallBestTrade.pnl ?? 0) / Number(hallBestTrade.entry)) * 100).toFixed(2)
        )
      : null;

  let runningClosedPnl = 0;
  const hallSparklineData = (paperTrades || [])
    .filter((trade) => trade.status === "CLOSED" && Number.isFinite(Number(trade.pnl)))
    .map((trade) => {
      runningClosedPnl += Number(trade.pnl);
      return Number(runningClosedPnl.toFixed(2));
    });

  const activePage =
    activeTab === "ai-signals" ? (
      <AISignalsPage
        topTrades={topTrades}
        isMarketClosedNoSetups={isMarketClosedNoSetups}
        setSelectedSymbol={setSelectedSymbol}
        analyzeStock={analyzeStock}
        takePaperTrade={takePaperTrade}
        hallBestTrade={hallBestTrade}
        hallBestTradePct={hallBestTradePct}
        hallBestTradePnl={hallBestTradePnl}
        hallSparklineData={hallSparklineData}
      />
    ) : activeTab === "news" ? (
      <NewsPage
        whyTodayItems={whyTodayItems}
        activeSymbol={selectedSymbol || "RELIANCE.NS"}
        analyzeStock={analyzeStock}
      />
    ) : activeTab === "markets" ? (
      <MarketsPage marketDNA={marketDNA} />
    ) : (
      <DashboardPage
        loading={loading}
        fetchScan={fetchScan}
        portfolio={portfolio}
        scanData={scanData}
        setSelectedSymbol={setSelectedSymbol}
        analyzeStock={analyzeStock}
        analysis={analysis}
        setActiveTab={setActiveTab}
      />
    );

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
        {activePage}
      </section>
    </main>
  );
}
