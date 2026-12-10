function totalCost(unitPrice, bagCount) {
  const unit = Number(unitPrice);
  const bags = Number(bagCount);
  if (!Number.isFinite(unit) || !Number.isFinite(bags) || bags < 0) return null;
  const unitTimes10000 = Math.round(unit * 10000);
  const totalCents = Math.round((unitTimes10000 * bags) / 100);
  return totalCents / 100;
}

function formatMoney(amount, currency = "USD", digits = 2) {
  if (typeof amount !== "number" || !Number.isFinite(amount)) return "—";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(amount);
}

function formatWhen(value) {
  if (!value) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split("-").map(Number);
    return new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(
      new Date(year, month - 1, day),
    );
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function formatStock(value) {
  if (!value) return null;
  const text = String(value).replaceAll("_", " ").toLowerCase();
  if (text === "in stock") return "In stock";
  if (text === "out of stock") return "Out of stock";
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function statusCopy(row) {
  if (!row.collected) return "Press Refresh prices to check this store.";
  if (row.status === "ok") return null;
  if (/did not finish|took too long/i.test(row.message || "")) {
    return "This store took too long to answer. Refresh to try again.";
  }
  if (row.missing?.includes("price")) return "The product page did not include a price.";
  return "A price could not be collected from this store.";
}

export default function ComparisonTable({
  catalogRetailers,
  priceRetailers,
  bagCount,
  onBagCountChange,
}) {
  const rows = (catalogRetailers || []).map((catalog) => {
    const live = (priceRetailers || []).find((item) => item.id === catalog.id);
    return {
      ...catalog,
      ...live,
      name: live?.name || catalog.name,
      url: live?.url || catalog.url,
      collected: Boolean(live),
    };
  });

  const priced = rows.filter((row) => typeof row.unitPrice === "number");
  const lowest =
    priced.length > 1
      ? priced.reduce((best, row) => (row.unitPrice < best ? row.unitPrice : best), priced[0].unitPrice)
      : null;
  const totals = rows.map((row) => ({
    ...row,
    total: typeof row.unitPrice === "number" ? totalCost(row.unitPrice, bagCount) : null,
  }));
  const comparableTotals = totals.filter((row) => row.total != null);
  const savings =
    comparableTotals.length > 1
      ? Math.round(
          (Math.max(...comparableTotals.map((row) => row.total)) -
            Math.min(...comparableTotals.map((row) => row.total))) *
            100,
        ) / 100
      : null;

  return (
    <section className="mt-5">
      <div className="grid gap-4 md:grid-cols-2">
        {rows.map((row) => {
          const isLowest = lowest != null && row.unitPrice === lowest;
          const stock = formatStock(row.availability);
          const problem = statusCopy(row);
          return (
            <article
              key={row.id}
              className={`rounded-2xl border bg-white p-5 ${
                isLowest ? "border-[#0f7a4a] ring-1 ring-[#0f7a4a]" : "border-[#e4dccf]"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold text-[#17352b]">{row.name}</h3>
                  <p className="mt-1 text-sm text-[#6d6256]">
                    {row.packQuantity ? `${row.packQuantity} bags in the case` : "Case size unknown"}
                  </p>
                </div>
                {isLowest && (
                  <span className="rounded-full bg-[#e7f6ee] px-2.5 py-1 text-xs font-semibold text-[#0f7a4a]">
                    Lower price
                  </span>
                )}
                {row.stale && (
                  <span className="rounded-full bg-[#f8efe0] px-2.5 py-1 text-xs font-semibold text-[#8a5a12]">
                    Previous price
                  </span>
                )}
              </div>

              <p className="mt-6 font-display text-5xl leading-none text-[#1e1a16]">
                {formatMoney(row.unitPrice, row.currency, 4)}
              </p>
              <p className="mt-2 text-sm text-[#6d6256]">per bag</p>

              <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-[#efe7db] pt-4 text-sm">
                <div>
                  <dt className="text-[#8a7352]">Case price</dt>
                  <dd className="mt-1 font-semibold text-[#1e1a16]">
                    {formatMoney(row.packPrice, row.currency)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#8a7352]">Stock</dt>
                  <dd className="mt-1 font-semibold text-[#1e1a16]">{stock || "—"}</dd>
                </div>
              </dl>

              {row.title && <p className="mt-4 text-sm leading-6 text-[#5c5146]">{row.title}</p>}
              {row.collectedAt && (
                <p className="mt-2 text-sm text-[#6d6256]">Checked {formatWhen(row.collectedAt)}</p>
              )}
              {problem && <p className="mt-3 text-sm leading-6 text-[#8a4b2f]">{problem}</p>}
              {row.url && (
                <a
                  href={row.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex text-sm font-semibold text-[#17352b] underline decoration-[#c9852a] underline-offset-4"
                >
                  View on {row.name}
                </a>
              )}
            </article>
          );
        })}
      </div>

      <div className="mt-4 rounded-2xl bg-[#17352b] p-5 text-[#f6f1e7]">
        <label className="block max-w-xs">
          <span className="text-sm text-[#d7cbb8]">Bags you need</span>
          <input
            type="number"
            min="1"
            max="10000"
            value={bagCount}
            onChange={(event) => onBagCountChange(event.target.value)}
            className="mt-2 h-12 w-full rounded-xl border border-[#2d5448] bg-[#102820] px-3 text-lg outline-none focus:border-[#c9852a]"
          />
        </label>

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {totals.map((row) => (
            <div key={row.id}>
              <p className="text-sm text-[#d7cbb8]">{row.name} total</p>
              <p className="mt-1 text-2xl font-semibold">{formatMoney(row.total, row.currency)}</p>
            </div>
          ))}
          <div>
            <p className="text-sm text-[#d7cbb8]">You save</p>
            <p className="mt-1 text-2xl font-semibold text-[#f0c36a]">
              {savings == null ? "—" : formatMoney(savings)}
            </p>
            {savings == null && (
              <p className="mt-1 text-sm text-[#d7cbb8]">Shown when both stores have a price.</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
