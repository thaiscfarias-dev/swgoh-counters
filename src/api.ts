import type { Character, Counter, Ship, Team } from "./types";

const API_BASE_URL = (
  (import.meta as unknown as { env: Record<string, string | undefined> }).env
    .VITE_API_BASE_URL ??
  "https://mjdk25so6mwyz65gftyzlp566e0twitx.lambda-url.us-east-1.on.aws"
).replace(/\/$/, "");

interface ApiOptions extends RequestInit {
  accessToken?: string;
}

async function apiRequest<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const { accessToken, headers: customHeaders, ...requestOptions } = options;
  const headers = new Headers(customHeaders);
  headers.set("Accept", "application/json");

  if (requestOptions.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (accessToken) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...requestOptions,
    headers,
  });

  if (!response.ok) {
    const body = await response.json().catch(() => null) as
      | { message?: string; error?: string }
      | null;
    throw new Error(body?.message ?? body?.error ?? `API request failed (${response.status}).`);
  }

  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export interface CatalogResponse {
  characters: Character[];
  ships: Ship[];
}

export interface TeamsResponse {
  teams: Team[];
}

export interface CountersResponse {
  counters: Counter[];
}

export function getCatalog(): Promise<CatalogResponse> {
  return apiRequest<CatalogResponse>("/api/catalog");
}

export function getTeams(): Promise<TeamsResponse> {
  return apiRequest<TeamsResponse>("/api/teams");
}

export function getCounters(filters: {
  defensiveTeamId?: string;
  mode?: "GAC" | "TW";
} = {}): Promise<CountersResponse> {
  const params = new URLSearchParams();
  if (filters.defensiveTeamId) params.set("defensiveTeamId", filters.defensiveTeamId);
  if (filters.mode) params.set("mode", filters.mode);
  const query = params.toString();
  return apiRequest<CountersResponse>(`/api/counters${query ? `?${query}` : ""}`);
}

/** Shared request helper for authenticated admin endpoints. */
export function adminApiRequest<T>(
  path: string,
  accessToken: string,
  options: Omit<ApiOptions, "accessToken"> = {},
): Promise<T> {
  return apiRequest<T>(path, { ...options, accessToken });
}
