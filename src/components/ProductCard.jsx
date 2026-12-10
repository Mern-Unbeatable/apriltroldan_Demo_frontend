export default function ProductCard({ product, imageUrl }) {
  return (
    <section className="flex gap-4 rounded-2xl border border-[#e4dccf] bg-white p-4 sm:p-5">
      <div className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-xl bg-[#f6f1e7] sm:h-24 sm:w-24">
        {imageUrl ? (
          <img src={imageUrl} alt="" className="h-full w-full object-contain" />
        ) : (
          <span className="px-2 text-center text-xs font-semibold tracking-wide text-[#8a7352] uppercase">
            1 oz bag
          </span>
        )}
      </div>
      <div className="min-w-0">
        <p className="text-xs font-semibold tracking-[0.14em] text-[#8a7352] uppercase">Product</p>
        <h2 className="mt-1 font-display text-3xl leading-none text-[#17352b] sm:text-4xl">
          {product?.name || "Doritos Nacho Cheese"}
        </h2>
        <p className="mt-2 text-sm text-[#5c5146] sm:text-base">
          {product?.size || "1 oz"} bags
          {product?.flavor ? ` · ${product.flavor}` : ""}
          {product?.productType ? ` · ${product.productType}` : ""}
        </p>
      </div>
    </section>
  );
}
