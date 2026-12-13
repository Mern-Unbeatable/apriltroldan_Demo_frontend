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

function shownPrice(row) {
  if (typeof row.packPrice === "number") return { value: row.packPrice, digits: 2 };
  if (typeof row.unitPrice === "number") return { value: row.unitPrice, digits: 4 };
  return null;
}

function statusCopy(row, refreshing) {
  if (!row.collected) {
    return refreshing ? "Checking this store." : "Press Refresh to check this store.";
  }
  if (row.status === "ok" || row.stale || shownPrice(row)) return null;
  if (/did not finish|took too long/i.test(row.message || "")) {
    return "This store took too long to answer.";
  }
  if (row.missing?.includes("price")) return "No price on the product page.";
  return "A price could not be collected.";
}

function StoreMark({ id }) {
  if (id === "walmart") {
    return (
      <span
        aria-hidden="true"
        className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-[#0071ce] text-[12px] font-bold text-[#ffc220]"
      >
        W
      </span>
    );
  }

  if (id === "sams") {
    return (
      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-[#e8f3fc]" aria-hidden="true">
        <svg viewBox="0 0 20 20" className="h-3.5 w-3.5 fill-[#0071ce]">
          <path d="M10 1.2 18.8 10 10 18.8 1.2 10Z" />
        </svg>
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-[#e31837] text-[9px] font-bold tracking-tight text-white"
    >
      BJ
    </span>
  );
}

function unitLabel(product) {
  return product?.productType === "Potato chips" || product?.productType === "Tortilla chips" ? "per bag" : "per bottle";
}

function storeRows(catalogRetailers, priceRetailers) {
  return (catalogRetailers || []).map((catalog) => {
    const live = (priceRetailers || []).find((item) => item.id === catalog.id);
    return {
      ...catalog,
      ...live,
      name: live?.name || catalog.name,
      url: live?.url || catalog.url,
      collected: Boolean(live),
    };
  });
}

function comparePrice(row) {
  if (typeof row.unitPrice === "number") return row.unitPrice;
  return shownPrice(row)?.value ?? null;
}

function sortByPrice(rows) {
  return [...rows].sort((left, right) => {
    const leftPrice = comparePrice(left);
    const rightPrice = comparePrice(right);
    if (leftPrice == null && rightPrice == null) return 0;
    if (leftPrice == null) return 1;
    if (rightPrice == null) return -1;
    return leftPrice - rightPrice;
  });
}

function ProductRow({ product, priceRetailers, refreshing }) {
  const sorted = sortByPrice(storeRows(product.retailers, priceRetailers));
  const best = sorted.find((row) => shownPrice(row)) || null;
  const imageUrl = sorted.find((row) => row.image)?.image;

  return (
    <div className="grid gap-4 border-t border-[#eaecf0] px-4 py-4 first:border-t-0 md:grid-cols-[minmax(12.5rem,15rem)_minmax(0,1fr)_10.5rem] md:items-center md:px-5 md:py-5">
      <div className="flex items-center gap-3">
        <div className="grid h-[4.5rem] w-[4.5rem] shrink-0 place-items-center overflow-hidden rounded-xl border border-[#eaecf0] bg-white">
          {imageUrl ? (
            <img src={imageUrl} alt="" className="h-full w-full object-contain p-1" />
          ) : (
            <span className="px-1 text-center text-[10px] font-semibold tracking-wide text-[#98a2b3] uppercase">
              {product.size || "Item"}
            </span>
          )}
        </div>
        <div className="min-w-0">
          <h2 className="text-[15px] leading-5 font-semibold text-[#101828]">{product.name}</h2>
          <p className="mt-1 text-sm text-[#667085]">{product.size}</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {sorted.map((row) => {
          const price = shownPrice(row);
          const problem = statusCopy(row, refreshing);
          return (
            <article key={`${product.id}-${row.id}`} className="min-w-0 rounded-xl border border-[#e4e7ec] bg-white px-2.5 py-3 sm:px-3.5">
              <a
                href={row.url || undefined}
                target="_blank"
                rel="noreferrer"
                className={`flex min-w-0 flex-col items-start gap-1.5 text-[11px] font-semibold text-[#1d2939] sm:flex-row sm:items-center sm:gap-2 sm:text-sm ${row.url ? "hover:text-[#0071ce]" : "pointer-events-none"}`}
              >
                <StoreMark id={row.id} />
                <span className="max-w-full truncate">{row.name.replace(" Wholesale Club", "")}</span>
              </a>
              <p className="mt-3 text-xl leading-none font-bold tracking-tight text-[#101828] sm:text-[1.65rem]">
                {price ? formatMoney(price.value, row.currency, price.digits) : "—"}
              </p>
              {row.packQuantity ? (
                <p className="mt-1.5 text-xs text-[#98a2b3]">{row.packQuantity} pack</p>
              ) : null}
              {typeof row.unitPrice === "number" && typeof row.packPrice === "number" && (
                <p className="mt-1 text-xs text-[#98a2b3]">
                  {formatMoney(row.unitPrice, row.currency, 4)} {unitLabel(product)}
                </p>
              )}
              {row.stale && <p className="mt-2 text-xs font-medium text-[#b54708]">Previous price</p>}
              {problem && <p className="mt-2 text-xs leading-5 text-[#b42318]">{problem}</p>}
            </article>
          );
        })}
      </div>

      <div className="rounded-xl bg-[#e7f8ee] px-4 py-3.5 md:text-right">
        <p className="text-[1.7rem] leading-none font-bold tracking-tight text-[#079455]">
          {best ? formatMoney(shownPrice(best).value, best.currency, shownPrice(best).digits) : "—"}
        </p>
        {best ? (
          <>
            <span className="mt-2.5 inline-flex rounded-md bg-[#d1fadf] px-2 py-0.5 text-[11px] font-semibold text-[#067647]">
              Best Price
            </span>
            <p className="mt-1.5 text-sm text-[#667085]">at {best.name.replace(" Wholesale Club", "")}</p>
          </>
        ) : (
          <p className="mt-2 text-sm text-[#667085]">Shown when a store has a price.</p>
        )}
      </div>
    </div>
  );
}

export default function ComparisonTable({ products, priceProducts, bagCount, onBagCountChange, refreshing }) {
  const list = products || [];
  const summaries = list.map((product) => {
    const live = (priceProducts || []).find((item) => item.id === product.id);
    const totals = sortByPrice(storeRows(product.retailers, live?.retailers))
      .filter((row) => typeof row.unitPrice === "number")
      .map((row) => ({
        id: row.id,
        name: row.name.replace(" Wholesale Club", ""),
        currency: row.currency,
        total: totalCost(row.unitPrice, bagCount),
      }))
      .filter((row) => row.total != null);
    const savings =
      totals.length > 1
        ? Math.round(
            (Math.max(...totals.map((row) => row.total)) - Math.min(...totals.map((row) => row.total))) * 100,
          ) / 100
        : null;
    return { product, totals, savings };
  });

  return (
    <section className="mt-6 overflow-hidden rounded-2xl border border-[#e4e7ec] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.05)]">
      <div className="hidden grid-cols-[minmax(12.5rem,15rem)_minmax(0,1fr)_10.5rem] items-center gap-4 bg-[#f2f4f7] px-5 py-3 text-[13px] font-semibold text-[#667085] md:grid">
        <div>Product</div>
        <div>My Vendors (Real-Time Price)</div>
        <div className="text-right">Best Price</div>
      </div>

      {list.map((product) => {
        const live = (priceProducts || []).find((item) => item.id === product.id);
        return (
          <ProductRow key={product.id} product={product} priceRetailers={live?.retailers} refreshing={refreshing} />
        );
      })}

      <div className="flex flex-col gap-3 border-t border-[#eaecf0] bg-[#fcfcfd] px-4 py-3.5 md:px-5">
        <label className="flex items-center gap-2 text-sm text-[#667085]">
          Units you need
          <input
            type="number"
            min="1"
            max="10000"
            value={bagCount}
            onChange={(event) => onBagCountChange(event.target.value)}
            className="h-9 w-24 rounded-lg border border-[#d0d5dd] bg-white px-3 text-sm font-medium text-[#101828] outline-none focus:border-[#2563eb]"
          />
        </label>
        <div className="grid gap-2">
          {summaries.map(({ product, totals, savings }) => (
            <p key={product.id} className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-[#667085]">
              <span className="font-medium text-[#344054]">{product.name}</span>
              {totals.map((row) => (
                <span key={row.id}>
                  {row.name}{" "}
                  <span className="font-semibold text-[#101828]">{formatMoney(row.total, row.currency)}</span>
                </span>
              ))}
              <span>
                You save{" "}
                <span className="font-semibold text-[#079455]">{savings == null ? "—" : formatMoney(savings)}</span>
              </span>
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
