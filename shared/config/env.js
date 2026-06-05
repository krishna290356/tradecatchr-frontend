function getDefaultApiBaseUrl() {
  if (typeof window === "undefined") {
    return "http://127.0.0.1:8000";
  }

  const host = window.location.hostname;

  if (host === "localhost" || host === "127.0.0.1") {
    return "http://127.0.0.1:8000";
  }

  return `http://${host}:8000`;
}

const DEFAULT_API_BASE_URL = getDefaultApiBaseUrl();

function stripTrailingSlash(value) {
  return value.replace(/\/+$/, "");
}

export const API_BASE_URL = stripTrailingSlash(
  process.env.NEXT_PUBLIC_API_BASE_URL || DEFAULT_API_BASE_URL
);

export const WS_BASE_URL = stripTrailingSlash(
  process.env.NEXT_PUBLIC_WS_BASE_URL ||
    API_BASE_URL.replace(/^http:\/\//, "ws://").replace(/^https:\/\//, "wss://")
);