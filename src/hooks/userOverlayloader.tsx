// hooks/useOverlayLoader.ts
import { useState } from "react";

export type LoaderStatus = "idle" | "loading" | "success" | "error";

export function useOverlayLoader() {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<LoaderStatus>("idle");
  const [title, setTitle] = useState<string>("Processing");
  const [msg, setMsg] = useState<string | undefined>(undefined);

  const openOverlay = (overlayTitle: string, overlayMsg?: string) => {
    setTitle(overlayTitle);
    setMsg(overlayMsg);
    setStatus("loading");
    setOpen(true);
  };

  const closeOverlay = () => {
    setOpen(false);
    setStatus("idle");
    setMsg(undefined);
  };

  const succeedOverlay = () => {
    setMsg(undefined);
    setStatus("success");
  };

  const failOverlay = (errorMsg?: string) => {
    setMsg(errorMsg || "Request failed");
    setStatus("error");
  };

  return {
    open,
    status,
    title,
    msg,
    openOverlay,
    succeedOverlay,
    failOverlay,
    closeOverlay,
  };
}