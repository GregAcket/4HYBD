const BASE_URL = "https://nominatim.openstreetmap.org";

export interface OpenStreetMapAddress {
  city?: string;
  town?: string;
  village?: string;
  municipality?: string;
  hamlet?: string;
  county?: string;
  state?: string;
  region?: string;
  country?: string;
}

export interface OpenStreetMapResult {
  lat: string;
  lon: string;
  display_name: string;
  type?: string;
  class?: string;
  address?: OpenStreetMapAddress;
}

export const openStreetMapFetch = async <T>(
  endpoint: "search" | "reverse",
  params: Record<string, string>,
  acceptLanguage = "en",
): Promise<T | null> => {
  const url = new URL(`${BASE_URL}/${endpoint}`);
  url.searchParams.set("format", "json");
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const res = await fetch(url.toString(), {
    headers: {
      "Accept-Language": acceptLanguage,
      "User-Agent": "Snapshoot/1.0",
    },
  });
  if (!res.ok) return null;
  return (await res.json()) as T;
};

export const pickCity = (address: OpenStreetMapAddress = {}): string =>
  address.city ||
  address.town ||
  address.village ||
  address.municipality ||
  address.hamlet ||
  address.county ||
  "";

export const formatPlace = (
  address: OpenStreetMapAddress = {},
  fallback = "",
): { city: string; country: string; label: string } => {
  const city = pickCity(address);
  const country = address.country ?? "";
  const label = [city, country].filter(Boolean).join(", ") || fallback;
  return { city, country, label };
};
