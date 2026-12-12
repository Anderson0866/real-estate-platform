import { useEffect, useRef, useState } from "react";
import type { Property, Sponsor } from "../../shared/types";
import { PropertyCard } from "./components/PropertyCard";
import { PropertyDetails } from "./components/PropertyDetails";
import { propertyTypes, SearchFilters } from "./components/SearchFilters";
import type { Filters } from "./components/SearchFilters";
import { SponsorBanner } from "./components/SponsorBanner";
import "./styles.css";

const favoritesKey = "real-estate-platform.favorites";

function readFilters(): Filters {
  const params = new URLSearchParams(window.location.search);
  const type = propertyTypes.find((value) => value === params.get("propertyType"));
  return { minPrice: params.get("minPrice") ?? "", propertyType: type ?? "all" };
}

function readFavorites(): Set<string> {
  try {
    const saved: unknown = JSON.parse(window.localStorage.getItem(favoritesKey) ?? "[]");
    if (Array.isArray(saved)) return new Set(saved.filter((id): id is string => typeof id === "string"));
  } catch {
    // The session can still track favorites if storage is blocked.
  }
  return new Set();
}

async function readApi<T>(path: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(path, { signal });
  if (!response.ok) throw new Error(`API response ${response.status}`);
  return response.json() as Promise<T>;
}

type Result =
  | { state: "loading" }
  | { state: "error" }
  | { state: "loaded"; properties: Property[] };

export default function App() {
  const [filters, setFilters] = useState(readFilters);
  const [favorites, setFavorites] = useState(readFavorites);
  const [results, setResults] = useState<Result>({ state: "loading" });
  const [sponsor, setSponsor] = useState<Sponsor | null>(null);
  const [details, setDetails] = useState<Property | null>(null);
  const [retry, setRetry] = useState(0);
  const detailsTrigger = useRef<HTMLAnchorElement | null>(null);

  const minPrice = filters.minPrice.trim();
  const priceError = minPrice && (!/^\d+$/.test(minPrice) || Number(minPrice) > 2147483647)
    ? "Enter a whole number from 0 to 2,147,483,647."
    : "";

  useEffect(() => {
    const onNavigate = () => setFilters(readFilters());
    window.addEventListener("popstate", onNavigate);
    return () => window.removeEventListener("popstate", onNavigate);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    readApi<Sponsor>("/api/sponsors", controller.signal)
      .then((value) => { if (!controller.signal.aborted) setSponsor(value); })
      .catch(() => { if (!controller.signal.aborted) setSponsor(null); });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (priceError) return;

    setResults({ state: "loading" });
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      const query = new URLSearchParams();
      if (minPrice) query.set("minPrice", minPrice);
      if (filters.propertyType !== "all") query.set("propertyType", filters.propertyType);

      const url = new URL(window.location.href);
      for (const key of ["minPrice", "propertyType"]) {
        const value = query.get(key);
        if (value === null) url.searchParams.delete(key);
        else url.searchParams.set(key, value);
      }
      window.history.replaceState(null, "", url);

      const search = query.toString();
      readApi<Property[]>(search ? `/api/properties?${search}` : "/api/properties", controller.signal)
        .then((properties) => {
          if (!controller.signal.aborted) setResults({ state: "loaded", properties });
        })
        .catch(() => {
          if (!controller.signal.aborted) setResults({ state: "error" });
        });
    }, 300);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [minPrice, filters.propertyType, priceError, retry]);

  useEffect(() => {
    try {
      window.localStorage.setItem(favoritesKey, JSON.stringify([...favorites]));
    } catch {
      // Favorites remain usable for this session.
    }
  }, [favorites]);

  function toggleFavorite(id: string) {
    setFavorites((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const count = results.state === "loaded" ? results.properties.length : 0;
  let status = `Showing ${count} ${count === 1 ? "property" : "properties"} matching your filters.`;
  if (priceError) status = "Correct the minimum price to search.";
  else if (results.state === "loading") status = "Loading properties.";
  else if (results.state === "error") status = "Could not load properties. Check the connection and try again.";
  else if (count === 0) status = "No properties match your filters.";

  return (
    <>
      <a href="#main-content" className="skip-link">Skip to listings</a>
      <header className="site-header">
        <div className="mx-auto max-w-6xl px-5 py-9 sm:py-14">
          <h1>Real Estate Platform</h1>
          <p>Find homes and condos in the Los Angeles area.</p>
        </div>
      </header>
      <main id="main-content" className="mx-auto max-w-6xl px-5 py-8" tabIndex={-1}>
        <section aria-labelledby="listings-heading">
          <h2 id="listings-heading">Property listings</h2>
          <SearchFilters filters={filters} onChange={setFilters} priceError={priceError} />
          <p className="results-status" role="status" aria-live="polite" aria-atomic="true">{status}</p>
          {!priceError && results.state === "error" && (
            <button type="button" className="button primary mb-5" onClick={() => setRetry((value) => value + 1)}>
              Try again
            </button>
          )}
          {!priceError && results.state === "loaded" && (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {results.properties.map((property) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  saved={favorites.has(property.id)}
                  onFavorite={() => toggleFavorite(property.id)}
                  onDetails={(trigger) => {
                    detailsTrigger.current = trigger;
                    setDetails(property);
                  }}
                />
              ))}
            </div>
          )}
        </section>
        {sponsor && <SponsorBanner sponsor={sponsor} />}
      </main>
      <PropertyDetails property={details} onClose={() => {
        setDetails(null);
        detailsTrigger.current?.focus();
        detailsTrigger.current = null;
      }} />
    </>
  );
}
