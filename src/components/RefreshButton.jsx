export default function RefreshButton({ onClick, loading, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || loading}
      className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-[#d0d5dd] bg-white px-3.5 text-sm font-semibold text-[#344054] shadow-[0_1px_2px_rgba(16,24,40,0.06)] transition hover:bg-[#f9fafb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563eb] disabled:cursor-not-allowed disabled:opacity-60"
    >
      <span className="grid h-6 w-6 place-items-center rounded-full bg-[#dcfae6] text-[#079455]">
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M20 12a8 8 0 0 1-13.7 5.6" />
          <path d="M4 12a8 8 0 0 1 13.7-5.6" />
          <path d="M16.5 3v3.5H20" />
          <path d="M7.5 21v-3.5H4" />
        </svg>
      </span>
      {loading ? "Refreshing…" : "Refresh"}
    </button>
  );
}
