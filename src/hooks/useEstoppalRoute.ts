import { useMemo } from "react";
import { usePathname } from "next/navigation";

export function useEstoppelStepFromRoute() {
  const pathname = usePathname();

  return useMemo(() => {
    const p = (pathname || "").toLowerCase();

    // Adjust these to your actual routes
    if (p.includes("/estoppel/create") || p.includes("/estoppel/setup")) return 1;
    if (p.includes("/estoppel/draft")) return 2;
    if (p.includes("/estoppel/signature") || p.includes("/estoppel/finalize")) return 3;
    if (p.includes("/estoppel/execute") || p.includes("/estoppel/done")) return 4;

    return 1;
  }, [pathname]);
}
