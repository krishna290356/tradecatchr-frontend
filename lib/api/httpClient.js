import { API_BASE_URL } from "@/shared/config/env";

function appendQuery(url, query) {
  if (!query) return url;

  const params = new URLSearchParams();

  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      params.set(key, String(value));
    }
  });

  const queryString = params.toString();
  if (!queryString) return url;

  return `${url}?${queryString}`;
}

function buildUrl(path, query) {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return appendQuery(`${API_BASE_URL}${normalizedPath}`, query);
}

export function getAuthHeaders() {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  return {
    Authorization: `Bearer ${token}`,
  };
}

export async function httpRequest(path, options = {}) {
  const { method = "GET", query, headers = {}, body } = options;
  const url = buildUrl(path, query);

  const requestHeaders = { ...headers };
  const requestOptions = { method, headers: requestHeaders };

  if (body !== undefined) {
    requestOptions.body = typeof body === "string" ? body : JSON.stringify(body);

    if (!requestHeaders["Content-Type"]) {
      requestHeaders["Content-Type"] = "application/json";
    }
  }

  const res = await fetch(url, requestOptions);
  return res.json();
}