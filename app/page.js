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
import DashboardPage from "./components/DashboardPage";
import ForgotPasswordPage from "./components/ForgotPasswordPage";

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

  return (
    <DashboardPage
      user={user}
      loading={loading}
      fetchScan={fetchScan}
      portfolio={portfolio}
      scanData={scanData}
      setSelectedSymbol={setSelectedSymbol}
      analyzeStock={analyzeStock}
      takePaperTrade={takePaperTrade}
      equityCurve={equityCurve}
      selectedSymbol={selectedSymbol}
      analysisLoading={analysisLoading}
      analysis={analysis}
      paperTrades={paperTrades}
      closePaperTrade={closePaperTrade}
      updateTradePnL={updateTradePnL}
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      logout={logout}
    />
  );
}