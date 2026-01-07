import React from "react";

type Props = {
  value: {
    search: string;
    status: string;
    from: string;
    to: string;
  };
  onChange: (next: Props["value"]) => void;
  statusOptions: string[];
};

export default function EstoppelsFilters({ value, onChange, statusOptions }: Props) {
  return (
    <div className="border rounded-lg p-4 bg-white">
      <div className="grid grid-cols-12 gap-3 items-center">
       
        <div className="col-span-12 md:col-span-5">
          <input
            className="w-full h-10 rounded-md border px-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Search title, property, or sub..."
            value={value.search}
            onChange={(e) => onChange({ ...value, search: e.target.value })}
          />
        </div>

        <div className="col-span-12 md:col-span-2">
          <select
            className="w-full h-10 rounded-md border px-3 text-sm bg-white outline-none focus:ring-2 focus:ring-blue-500"
            value={value.status}
            onChange={(e) => onChange({ ...value, status: e.target.value })}
          >
            <option value="All Status">All Status</option>
            {statusOptions
              .filter((s) => s !== "All Status")
              .map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
          </select>
        </div>

        <div className="col-span-5 md:col-span-2">
          <input
            className="w-full h-10 rounded-md border px-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="dd-mm-yyyy"
            value={value.from}
            onChange={(e) => onChange({ ...value, from: e.target.value })}
          />
        </div>

        <div className="col-span-2 md:col-span-1 text-center text-gray-500 text-sm">
          to
        </div>

        <div className="col-span-5 md:col-span-2">
          <input
            className="w-full h-10 rounded-md border px-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="dd-mm-yyyy"
            value={value.to}
            onChange={(e) => onChange({ ...value, to: e.target.value })}
          />
        </div>

        <div className="col-span-12 md:hidden">
          <button
            type="button"
            className="w-full h-10 rounded-md border text-sm hover:bg-gray-50"
            onClick={() =>
              onChange({ search: "", status: "All Status", from: "", to: "" })
            }
          >
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}
