"use client";

import ConfirmDeductionDialog from "@/components/modals/deductionModal/confirmationDeductionModel";
import React, { useCallback, useState } from "react";

type ConfirmOptions = {
  title?: string;
  description?: React.ReactNode;
  bullets?: React.ReactNode[];
  checkboxLabel?: React.ReactNode;
  requireTypeText?: string;
  cancelText?: string;
  confirmText?: string;
  variant?: "primary" | "danger";
  lockBackdrop?: boolean;
};

export function useConfirmDeduction() {
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [opts, setOpts] = useState<ConfirmOptions>({});
  const [resolver, setResolver] = useState<((v: boolean) => void) | null>(null);

  const confirm = useCallback((options: ConfirmOptions) => {
    setOpts(options);
    setOpen(true);
    setConfirming(false);

    return new Promise<boolean>((resolve) => {
      setResolver(() => resolve);   
    });
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    setConfirming(false);
    resolver?.(false);
    setResolver(null);
  }, [resolver]);

  const onConfirm = useCallback(async () => {
    setConfirming(true);
    try {
      setOpen(false);
      resolver?.(true);
    } finally {
      setConfirming(false);
      setResolver(null);
    }
  }, [resolver]);

  const ConfirmModal = (
    <ConfirmDeductionDialog
      open={open}
      confirming={confirming}
      onCancel={close}
      onConfirm={onConfirm}
      title={opts.title}
      description={opts.description}
      bullets={opts.bullets}
      checkboxLabel={opts.checkboxLabel}
      requireTypeText={opts.requireTypeText}
      cancelText={opts.cancelText}
      confirmText={opts.confirmText}
      variant={opts.variant}
      lockBackdrop={opts.lockBackdrop}
    />
  );

  return { confirm, ConfirmModal };
}