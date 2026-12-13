import { useEffect, useState } from "react";
import ComparisonTable from "../components/ComparisonTable.jsx";
import RefreshButton from "../components/RefreshButton.jsx";
import { getHealth, getPrices, getProduct, refreshPrices } from "../services/priceApi.js";

function formatWhen(value) {
  if (!value) return "Not checked yet";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function friendlyError(message) {
  if (!message) return "";
  if (/token is missing/i.test(message)) return "Add the Bright Data token, then refresh.";
  if (/5 digits/i.test(message)) return "Enter a 5-digit ZIP code.";
  if (/not running|failed to fetch/i.test(message)) return "The price server is not running.";
  if (/already running/i.test(message)) return "A price check is already in progress.";
  return "The price check did not finish. Try again.";
}

export default function Dashboard() {
  const [product, setProduct] = useState(null);
  const [prices, setPrices] = useState(null);
  const [health, setHealth] = useState(null);
  const [zipCode, setZipCode] = useState("19103");
  const [bagCount, setBagCount] = useState("100");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const [healthData, productData, priceData] = await Promise.all([
          getHealth(),
          getProduct(),
          getPrices(),
        ]);
        if (cancelled) return;
        setHealth(healthData);
        setProduct(productData);
        setPrices(priceData);
        setZipCode(productData.defaultZip || "19103");
        if (priceData.refreshing) setRefreshing(true);
      } catch (loadError) {
        if (!cancelled) setError(friendlyError(loadError.message));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!refreshing) return undefined;
    let cancelled = false;

    async function poll() {
      try {
        const next = await getPrices();
        if (cancelled) return;
        setPrices(next);
        if (!next.refreshing) setRefreshing(false);
      } catch {
        // The server check can still be running. The next poll tries again.
      }
    }

    const timer = setInterval(poll, 4000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [refreshing]);

  async function handleRefresh() {
    setRefreshing(true);
    setError("");
    try {
      const next = await refreshPrices(zipCode);
      setPrices(next);
      if (!next.refreshing) setRefreshing(false);
    } catch (refreshError) {
      setRefreshing(false);
      if (refreshError.payload?.products || refreshError.payload?.retailers) setPrices(refreshError.payload);
      setError(friendlyError(refreshError.message));
    }
  }

  const catalogProducts = product?.products?.length ? product.products : product?.id ? [product] : [];
  const priceProducts = prices?.products?.length
    ? prices.products
    : prices
      ? [{ id: catalogProducts[0]?.id, retailers: prices.retailers || [] }]
      : [];

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-[#101828]">
      <main className="mx-auto max-w-6xl px-4 py-7 sm:px-6 sm:py-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-[2rem] leading-none font-semibold tracking-[-0.03em] text-[#101828]">
              My Product List
            </h1>
            <p className="mt-2 text-[15px] text-[#667085]">Real-time prices from your selected vendors.</p>
          </div>

          <div className="flex flex-col items-start gap-2 sm:items-end">
            <form
              className="flex flex-wrap items-center gap-2.5"
              onSubmit={(event) => {
                event.preventDefault();
                if (!refreshing && !loading) handleRefresh();
              }}
            >
              <label className="flex items-center gap-2 text-sm font-medium text-[#667085]">
                ZIP
                <input
                  value={zipCode}
                  onChange={(event) => setZipCode(event.target.value.replace(/\D/g, "").slice(0, 5))}
                  inputMode="numeric"
                  autoComplete="postal-code"
                  disabled={refreshing}
                  placeholder="19103"
                  aria-label="ZIP code"
                  className="h-10 w-[5.5rem] rounded-lg border border-[#d0d5dd] bg-white px-3 text-sm font-medium text-[#101828] shadow-[0_1px_2px_rgba(16,24,40,0.04)] outline-none focus:border-[#2563eb] disabled:opacity-60"
                />
              </label>
              <RefreshButton onClick={handleRefresh} loading={refreshing} disabled={loading} />
            </form>
            <p className="flex items-center gap-1.5 text-sm text-[#667085]">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#12b76a]" aria-hidden="true" />
              {refreshing
                ? "Checking the stores. Each price appears as soon as that store answers."
                : prices?.fetchedAt
                  ? `Updated ${formatWhen(prices.fetchedAt)}`
                  : "Not checked yet. Press Refresh to load prices."}
            </p>
          </div>
        </div>

        {loading && <p className="mt-4 text-sm text-[#667085]">Loading prices…</p>}

        {!loading && health && !health.brightDataConfigured && (
          <p className="mt-4 rounded-xl border border-[#e7c98a] bg-[#f8efe0] px-4 py-3 text-sm leading-6 text-[#6d4b12]">
            Live prices are not connected yet. Add the Bright Data token and restart the server.
          </p>
        )}

        {error && (
          <p className="mt-4 rounded-xl border border-[#efd0c2] bg-[#fff4ee] px-4 py-3 text-sm leading-6 text-[#8a4b2f]">
            {error}
          </p>
        )}

        <ComparisonTable
          products={catalogProducts}
          priceProducts={priceProducts}
          bagCount={bagCount}
          onBagCountChange={setBagCount}
          refreshing={refreshing}
        />
      </main>
    </div>
  );
}
