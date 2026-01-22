import React from "react";
import { useRouter } from "next/router";
import { Plus } from "lucide-react";

export default function EstoppelsHeader() {
  const router = useRouter();

  return (
    <div className="flex items-start justify-between gap-4 border-b border-slate-200/70 px-6 py-5">
      <div className="min-w-0">
        <h1 className="text-xl font-semibold text-slate-900">Estoppels</h1>
        <p className="mt-1 text-sm text-slate-500">
          Create, track, and execute estoppel certificates.
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {/* <button
          type="button"
          onClick={() => router.push("/leases")}
          className="h-10 rounded-md border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Upload Lease
        </button> */}

        <button
          type="button"
          onClick={() => router.push("/dashboard/pages/estoppel/add/addestoppelform")}
          className="inline-flex h-10 items-center gap-2 rounded-md bg-[#2D8EEF] px-4 text-sm font-medium text-white hover:bg-blue-700"
        >
          <Plus size={18} />
          New Estoppel
        </button>
      </div>
    </div>
  );
}
