import { useEffect, useState } from "react";
import ComparisonTable from "../components/ComparisonTable.jsx";
import ProductCard from "../components/ProductCard.jsx";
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

  async function handleRefresh() {
    setRefreshing(true);
    setError("");
    try {
      const next = await refreshPrices(zipCode);
      setPrices(next);
    } catch (refreshError) {
      if (refreshError.payload?.retailers) setPrices(refreshError.payload);
      setError(friendlyError(refreshError.message));
    } finally {
      setRefreshing(false);
    }
  }

  const imageUrl = prices?.retailers?.find((retailer) => retailer.image)?.image;

  return (
    <div className="min-h-screen bg-[#f3efe6] text-[#1e1a16]">
      <header className="bg-[#17352b] text-[#f6f1e7]">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4 sm:px-5">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-md bg-[#c9852a] text-sm font-bold text-[#17352b]">
              VP
            </span>
            <div>
              <p className="font-display text-2xl leading-none">VendPrice</p>
              <p className="mt-1 text-sm text-[#d7cbb8]">Snack price demo</p>
            </div>
          </div>
          <p className="hidden text-right text-sm text-[#d7cbb8] sm:block">BJ&apos;s and Sam&apos;s Club</p>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-5 sm:py-8">
        <h1 className="font-display text-4xl leading-none text-[#17352b] sm:text-5xl">
          Which case costs less?
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-[#3d342c]">
          Compare the same Doritos bags at two club stores. The large number is the cost of one bag.
        </p>

        {loading && <p className="mt-6 text-sm text-[#6d6256]">Loading prices…</p>}

        {!loading && health && !health.brightDataConfigured && (
          <p className="mt-5 rounded-xl border border-[#e7c98a] bg-[#f8efe0] px-4 py-3 text-sm leading-6 text-[#6d4b12]">
            Live prices are not connected yet. Add the Bright Data token and restart the server.
          </p>
        )}

        {error && (
          <p className="mt-4 rounded-xl border border-[#efd0c2] bg-[#fff4ee] px-4 py-3 text-sm leading-6 text-[#8a4b2f]">
            {error}
          </p>
        )}

        <div className="mt-6">
          <ProductCard product={product} imageUrl={imageUrl} />

          <form
            className="mt-4 grid gap-3 rounded-2xl border border-[#e4dccf] bg-white p-4 sm:grid-cols-[10rem_auto_1fr] sm:items-end"
            onSubmit={(event) => {
              event.preventDefault();
              if (!refreshing && !loading) handleRefresh();
            }}
          >
            <label>
              <span className="text-sm font-medium text-[#3d342c]">ZIP code</span>
              <input
                value={zipCode}
                onChange={(event) => setZipCode(event.target.value.replace(/\D/g, "").slice(0, 5))}
                inputMode="numeric"
                autoComplete="postal-code"
                disabled={refreshing}
                placeholder="19103"
                aria-describedby="zip-help"
                className="mt-2 h-12 w-full rounded-xl border border-[#e4dccf] bg-white px-3 text-lg tracking-wide outline-none focus:border-[#17352b] disabled:opacity-60"
              />
            </label>
            <RefreshButton onClick={handleRefresh} loading={refreshing} disabled={loading} />
            <p id="zip-help" className="text-sm leading-6 text-[#6d6256] sm:pb-3">
              {prices?.fetchedAt ? `Last checked ${formatWhen(prices.fetchedAt)}` : "Not checked yet"}
              {refreshing ? ". Checking both stores. Sam's Club can take several minutes." : ""}
            </p>
          </form>

          <ComparisonTable
            catalogRetailers={product?.retailers}
            priceRetailers={prices?.retailers}
            bagCount={bagCount}
            onBagCountChange={setBagCount}
          />
        </div>
      </main>
    </div>
  );
}
