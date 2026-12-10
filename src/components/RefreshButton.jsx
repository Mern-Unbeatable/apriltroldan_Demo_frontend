export default function RefreshButton({ onClick, loading, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || loading}
      className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-[#c9852a] px-5 text-sm font-semibold text-[#1e1a16] transition hover:bg-[#d89a3d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17352b] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
    >
      {loading ? "Checking stores…" : "Refresh prices"}
    </button>
  );
}
