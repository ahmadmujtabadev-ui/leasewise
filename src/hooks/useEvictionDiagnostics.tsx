import { useEffect, useMemo, useRef, useState } from "react";

type LoadingState = {
  getEvictionById?: boolean;
  cure?: boolean;
  submitStep3?: boolean;
};

type ErrorState = {
  getEvictionById?: string | null;
  cure?: string | null;
  submitStep3?: string | null;
};

type LogEntry = {
  ts: string;          // e.g. "19:42:10"
  level: "info" | "success" | "warn" | "error";
  label: string;
  detail?: string;
};

const timeStamp = () => {
  const d = new Date();
  return d.toLocaleTimeString("en-US", { hour12: false });
};

const normalizeErr = (v: unknown) => (typeof v === "string" ? v : v ? String(v) : "");

export function useEvictionDiagnostics(opts: {
  evictionId?: string;
  loading?: LoadingState;
  error?: ErrorState;
  status?: string | null;
  petitionUpdated?: boolean;
  petitionUrl?: string | null;
}) {
  const { evictionId, loading, error, status, petitionUpdated, petitionUrl } = opts;

  const [entries, setEntries] = useState<LogEntry[]>([]);
  const prev = useRef({
    evictionId: "",
    get: false,
    cure: false,
    step3: false,
    errGet: "",
    errCure: "",
    errStep3: "",
    status: "",
    petitionUpdated: undefined as undefined | boolean,
    petitionUrl: "",
  });

  const push = (e: Omit<LogEntry, "ts">) => {
    setEntries((curr) => {
      const next = [{ ts: timeStamp(), ...e }, ...curr];
      return next.slice(0, 30); // keep last 30
    });
  };

  // Reset on evictionId change
  useEffect(() => {
    if (!evictionId) return;
    if (prev.current.evictionId !== evictionId) {
      prev.current.evictionId = evictionId;
      setEntries([]);
      push({ level: "info", label: "Eviction selected", detail: `eviction_id=${evictionId}` });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [evictionId]);

  // getEvictionById transitions
  useEffect(() => {
    const curr = !!loading?.getEvictionById;
    const was = prev.current.get;

    if (!was && curr) push({ level: "info", label: "Fetch started" });
    if (was && !curr) {
      const err = normalizeErr(error?.getEvictionById);
      if (err) push({ level: "error", label: "Fetch failed", detail: err });
      else push({ level: "success", label: "Fetch completed" });
    }

    prev.current.get = curr;
  }, [loading?.getEvictionById, error?.getEvictionById]);

  // cure transitions
  useEffect(() => {
    const curr = !!loading?.cure;
    const was = prev.current.cure;

    if (!was && curr) push({ level: "info", label: "Cure generation started" });
    if (was && !curr) {
      const err = normalizeErr(error?.cure);
      if (err) push({ level: "error", label: "Cure generation failed", detail: err });
      else push({ level: "success", label: "Cure generation completed" });
    }

    prev.current.cure = curr;
  }, [loading?.cure, error?.cure]);

  // submit step3 transitions (optional)
  useEffect(() => {
    const curr = !!loading?.submitStep3;
    const was = prev.current.step3;

    if (!was && curr) push({ level: "info", label: "Proceed (Step 3) started" });
    if (was && !curr) {
      const err = normalizeErr(error?.submitStep3);
      if (err) push({ level: "error", label: "Proceed (Step 3) failed", detail: err });
      else push({ level: "success", label: "Proceed (Step 3) completed" });
    }

    prev.current.step3 = curr;
  }, [loading?.submitStep3, error?.submitStep3]);

  // status changes
  useEffect(() => {
    const s = (status || "").toLowerCase();
    if (!s) return;
    if (prev.current.status !== s) {
      prev.current.status = s;
      push({ level: "info", label: "Status updated", detail: status || "" });
    }
  }, [status]);

  // petition flags
  useEffect(() => {
    if (typeof petitionUpdated === "boolean" && prev.current.petitionUpdated !== petitionUpdated) {
      prev.current.petitionUpdated = petitionUpdated;
      push({
        level: petitionUpdated ? "success" : "warn",
        label: "Petition updated flag",
        detail: petitionUpdated ? "true" : "false",
      });
    }
  }, [petitionUpdated]);

  useEffect(() => {
    const url = petitionUrl || "";
    if (prev.current.petitionUrl !== url) {
      prev.current.petitionUrl = url;
      if (url) push({ level: "success", label: "Petition URL available" });
    }
  }, [petitionUrl]);

  return useMemo(() => ({ entries }), [entries]);
}
