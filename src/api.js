const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8010/api/v1";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { Accept: "application/json", ...options.headers },
    ...options,
  });

  if (!response.ok) {
    let detail = `${response.status} ${response.statusText}`;
    try {
      const payload = await response.json();
      detail = payload.detail || payload.message || detail;
    } catch {
      // Keep HTTP detail.
    }
    throw new Error(detail);
  }

  return response.json();
}

export const api = {
  baseUrl: API_BASE,
  health: () => request("/health"),
  searchPlayers: (query, limit = 8) =>
    request(`/players/search?q=${encodeURIComponent(query)}&limit=${limit}`),
  profile: (accountId) => request(`/players/${accountId}`),
  summary: (accountId) => request(`/players/${accountId}/summary`),
  matches: (accountId, limit = 20, hydrate = false) =>
    request(`/players/${accountId}/matches?limit=${limit}&hydrate=${hydrate}`),
  heroStats: (accountId) => request(`/players/${accountId}/hero-stats`),
  rank: (accountId) => request(`/players/${accountId}/rank`),
  mmrHistory: (accountId) => request(`/players/${accountId}/mmr-history`),
  match: (matchId) => request(`/matches/${matchId}`),
  heroes: () => request("/assets/heroes"),
  items: () => request("/assets/items"),
  ranks: () => request("/assets/ranks"),
};

export function getField(source, keys, fallback = null) {
  if (!source || typeof source !== "object") return fallback;
  for (const key of keys) {
    if (source[key] !== undefined && source[key] !== null && source[key] !== "") {
      return source[key];
    }
  }
  return fallback;
}

export function toList(payload) {
  if (Array.isArray(payload)) return payload;
  if (!payload || typeof payload !== "object") return [];
  for (const key of ["items", "heroes", "ranks", "results", "data", "matches", "history"]) {
    if (Array.isArray(payload[key])) return payload[key];
  }
  return Object.values(payload).filter((value) => value && typeof value === "object");
}
