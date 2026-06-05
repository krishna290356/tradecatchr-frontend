import { WS_BASE_URL } from "@/shared/config/env";
import { getAuthHeaders, httpRequest } from "./httpClient";

export function sendOtp(email) {
  return httpRequest("/forgot-password", {
    query: { email },
  });
}

export function resetPassword({ email, otp, newPassword }) {
  return httpRequest("/reset-password", {
    query: {
      email,
      otp,
      new_password: newPassword,
    },
  });
}

export function login(email, password) {
  return httpRequest("/login", {
    method: "POST",
    body: { email, password },
  });
}

export function register(name, email, password) {
  return httpRequest("/register", {
    method: "POST",
    body: { name, email, password },
  });
}

export function fetchScannerResults() {
  return httpRequest("/scan-ai");
}

export function analyzeSymbol(symbol) {
  return httpRequest(`/analyze-ai/${symbol}`);
}

export function fetchEquityCurve() {
  return httpRequest("/paper-trade/equity-curve", {
    headers: getAuthHeaders(),
  });
}

export function fetchPortfolioSummary() {
  return httpRequest("/paper-trade/summary", {
    headers: getAuthHeaders(),
  });
}

export function fetchPaperTradesLive() {
  return httpRequest("/paper-trade/live", {
    headers: getAuthHeaders(),
  });
}

export function openPaperTrade(setup) {
  return httpRequest("/paper-trade/open", {
    query: {
      symbol: setup.symbol,
      signal: setup.signal,
      entry: setup.entry,
      stop_loss: setup.stop_loss,
      target: setup.target,
    },
    headers: getAuthHeaders(),
  });
}

export function closePaperTrade(tradeId, exitPrice) {
  return httpRequest("/paper-trade/close", {
    query: {
      trade_id: tradeId,
      exit_price: exitPrice,
    },
    headers: getAuthHeaders(),
  });
}

export function fetchCandles(symbol) {
  return httpRequest(`/candles/${symbol}`);
}

export function buildPriceWebSocketUrl(symbol) {
  return `${WS_BASE_URL}/ws/price/${encodeURIComponent(symbol)}`;
}
