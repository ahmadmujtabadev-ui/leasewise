import React from "react";
import { Search, Calendar, ChevronDown } from "lucide-react";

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
    <div className="flex flex-col gap-3 md:flex-row md:items-center">
      {/* Search */}
      <div className="relative w-full md:flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
        <input
          className="h-10 w-full rounded-md border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
          placeholder="Search title, property, or sub..."
          value={value.search}
          onChange={(e) => onChange({ ...value, search: e.target.value })}
        />
      </div>

      {/* Status */}
      <div className="relative w-full md:w-[180px]">
        <select
          className="h-10 w-full appearance-none rounded-md border border-slate-200 bg-white px-3 pr-10 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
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
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
      </div>

      {/* From */}
      <div className="relative w-full md:w-[170px]">
        <input
          className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 pr-10 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
          placeholder="dd-mm-yyyy"
          value={value.from}
          onChange={(e) => onChange({ ...value, from: e.target.value })}
        />
        <Calendar className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
      </div>

      {/* to */}
      <div className="hidden text-sm text-slate-500 md:block">to</div>

      {/* To */}
      <div className="relative w-full md:w-[170px]">
        <input
          className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 pr-10 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
          placeholder="dd-mm-yyyy"
          value={value.to}
          onChange={(e) => onChange({ ...value, to: e.target.value })}
        />
        <Calendar className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
      </div>
    </div>
  );
}
