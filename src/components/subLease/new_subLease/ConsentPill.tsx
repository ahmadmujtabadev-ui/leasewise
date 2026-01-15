type ConsentPillProps = {
  value?: boolean | null;
  label?: string;
};

export function ConsentPill({ value, label = "Landlord Consent" }: ConsentPillProps) {
  const isTrue = value === true;
console.log(value)
  return (
    <div
      className={[
        "mt-3 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold",
        isTrue
          ? "bg-green-50 text-green-700 ring-1 ring-green-200"
          : "bg-red-50 text-red-700 ring-1 ring-red-200",
      ].join(" ")}
      aria-label={`${label}: ${isTrue ? "Yes" : "No"}`}
    >
      {/* small indicator */}
      <span
        className={[
          "h-2 w-2 rounded-full",
          isTrue ? "bg-green-500" : "bg-red-500",
        ].join(" ")}
      />
      <span>{label}:</span>
      <span className="font-bold">{isTrue ? "Yes" : "No"}</span>
    </div>
  );
}
