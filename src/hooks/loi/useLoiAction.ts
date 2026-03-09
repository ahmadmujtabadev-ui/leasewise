/* eslint-disable @typescript-eslint/no-explicit-any */
import { useRef, useState } from "react";
import { useAppDispatch } from "@/hooks/hooks";
import { getLOIDetailsById, llCommentClauseAsync } from "@/services/loi/asyncThunk";
import { approveLoiClauseApi, rejectLoiClauseApi, updateClauseCurrentVersionAsync } from "@/services/lease/asyncThunk";
// import { exportLoiToDocx } from "@/utils/exportDocx";
import { extractErrorMessage } from "@/utils/error";
import Toast from "@/components/Toast";
import axios from "axios";
import Config from "@/config/index";
import ls from "localstorage-slim";
import { parseClauseMeta } from "@/utils/mappers/loi";

export function useLOIActions(
  loiId: string | undefined,
  clauseDocId: string | undefined
): any {
  const dispatch = useAppDispatch();
  const [isDownloading, setIsDownloading] = useState(false);
  const downloadingRef = useRef(false);

  const authHeaders = () => {
    const token = ls.get("access_token", { decrypt: true });
    if (!token) throw new Error("Authentication token not found");
    return { "Content-Type": "application/json", Authorization: `Bearer ${token}` };
  };

  const withGuard = async (fn: () => Promise<void>) => {
    if (downloadingRef.current) return;
    downloadingRef.current = true;
    setIsDownloading(true);
    try {
      await fn();
    } catch (err) {
      Toast.fire({ icon: "warning", title: extractErrorMessage(err, "Operation failed") });
    } finally {
      downloadingRef.current = false;
      setIsDownloading(false);
    }
  };

  const requireClauseDoc = () => {
    if (!clauseDocId) {
      Toast.fire({ icon: "warning", title: "Missing clauseDocId" });
      return false;
    }
    return true;
  };

  const refreshLoi = async () => {
    if (loiId) await dispatch(getLOIDetailsById(loiId));
  };

  const handleSubmitLOI = () =>
    withGuard(async () => {
      const resp = await axios.post(
        `${Config.API_ENDPOINT}/dashboard/submit_clauses`,
        { doc_id: loiId },
        { headers: authHeaders() }
      );
      const msg = (resp as any)?.data?.message;
      if (msg) Toast.fire({ icon: "success", title: msg });
    });

  const handleDownload = (currentLOI: any) =>
    withGuard(async () => {
      try {
        const resp = await axios.post(
          `${Config.API_ENDPOINT}/dashboard/download_template_data`,
          { ...currentLOI, doc_id: loiId },
          { headers: authHeaders() }
        );

        const pdfUrl = resp?.data?.data?.pdf_url;
        const message = resp?.data?.message;
        console.log(pdfUrl)

        if (pdfUrl) {
          window.open(pdfUrl, "_blank");
          Toast.fire({ icon: "success", title: message || "LOI exported successfully" });
        } else {
          Toast.fire({ icon: "error", title: message || "Download URL not found" });
        }
      } catch (error: any) {
        const message = error?.response?.data?.message || error?.message || "Something went wrong";
        Toast.fire({ icon: "error", title: message });
      }
    });

  const acceptAI = async (clauseName: string, text?: string) => {
    if (!requireClauseDoc()) return;
    const { clause_key_override, ...meta } = parseClauseMeta(clauseName);

    await dispatch(
      approveLoiClauseApi({
        clauseId: clauseDocId!,
        clause_key: clause_key_override ?? clauseName,
        details: text ?? "",
        ...meta,
      })
    ).unwrap();
    await refreshLoi();
    Toast.fire({ icon: "success", title: "Clause approved" });
  };

  const rejectAI = async (clauseName: string, text?: string) => {
    if (!requireClauseDoc()) return;
    const { clause_key_override, ...meta } = parseClauseMeta(clauseName);

    await dispatch(
      rejectLoiClauseApi({
        clauseId: clauseDocId!,
        clause_key: clause_key_override ?? clauseName,
        details: text ?? "",
        ...meta,
      })
    ).unwrap();
    await refreshLoi();
    Toast.fire({ icon: "success", title: "Clause rejected" });
  };

  const saveCurrentVersion = async (clauseName: string, newText: string) => {
    if (!requireClauseDoc()) return;
    const { clause_key_override, ...meta } = parseClauseMeta(clauseName);

    await dispatch(
      updateClauseCurrentVersionAsync({
        clauseId: clauseDocId!,
        clause_key: clause_key_override ?? clauseName, // ✅ clean key
        details: newText,
        ...meta, // type + section
      })
    ).unwrap();
    await refreshLoi();
    Toast.fire({ icon: "success", title: "Clause updated" });
  };

  const addComment = async (clauseName: string, text: string) => {
    if (!loiId) {
      Toast.fire({ icon: "warning", title: "Missing loiId" });
      return;
    }
    await dispatch(llCommentClauseAsync({ loiId, clause_key: clauseName, text })).unwrap();
    await refreshLoi();
    Toast.fire({ icon: "success", title: "Comment added" });
  };

  return {
    isDownloading,
    refreshLoi,
    handleSubmitLOI,
    handleDownload,
    acceptAI,
    rejectAI,
    saveCurrentVersion,
    addComment,
  };
}