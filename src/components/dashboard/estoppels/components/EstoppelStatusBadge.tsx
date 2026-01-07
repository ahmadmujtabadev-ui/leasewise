import React from "react";

export default function EstoppelStatusBadge({ status }: { status?: string }) {
  const s = (status || "Draft").toLowerCase();

  let label = "Draft";
  let cls = "bg-green-100 text-green-800 border-green-200";

  if (s.includes("review")) {
    label = "In Review";
    cls = "bg-green-100 text-green-800 border-green-200";
  } else if (s.includes("final")) {
    label = "Final";
    cls = "bg-blue-100 text-blue-800 border-blue-200";
  } else if (s.includes("draft")) {
    label = "Draft";
    cls = "bg-green-100 text-green-800 border-green-200";
  }

  return (
    <span
      className={[
        "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium",
        cls,
      ].join(" ")}
    >
      {label}
    </span>
  );
}
