import React from "react";
import { useRouter } from "next/router";

export default function EstoppelsHeader() {
  const router = useRouter();

  return (
    <div className="flex items-start justify-between border rounded-lg p-4 bg-white">
      <div>
        <h1 className="text-xl font-semibold">Estoppels</h1>
        <p className="text-sm text-muted-foreground">
          Create, track, and execute estoppel certificates.
        </p>
      </div>

      <div className="flex items-center gap-2">
        <button onClick={() => router.push("/leases")}>
          Upload Lease
        </button>

        <button onClick={() => router.push("/dashboard/pages/estoppel/new/newEstoppelWizard")}>
          + New Estoppel
        </button>
      </div>
    </div>
  );
}
