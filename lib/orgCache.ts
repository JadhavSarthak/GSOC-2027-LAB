import type { Organization } from "@/types";

const CACHE_KEY = "gsoc_orgs_cache_v1";
const CACHE_TTL_MS = 1000 * 60 * 60 * 24; // 24h

let memoryCache: Organization[] | null = null;

export function getCachedOrganizations(): Organization[] | null {
  if (memoryCache) return memoryCache;
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { ts: number; data: Organization[] };
    if (Array.isArray(parsed.data)) {
      memoryCache = parsed.data;
      return parsed.data;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

export async function fetchOrganizationsWithCache(
  forceRefresh = false
): Promise<Organization[]> {
  const cached = getCachedOrganizations();
  if (cached && !forceRefresh && typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { ts: number };
        if (Date.now() - parsed.ts < CACHE_TTL_MS) {
          return cached;
        }
      }
    } catch {
      // continue to background refresh
    }
  }

  const res = await fetch("/data/organizations.json");
  if (!res.ok) {
    if (cached) return cached;
    throw new Error("Could not load organizations dataset.");
  }
  const data = (await res.json()) as Organization[];
  memoryCache = data;
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data }));
    } catch {
      // ignore quota errors
    }
  }
  return data;
}
