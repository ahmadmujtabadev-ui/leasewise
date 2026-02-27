/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import ls from "localstorage-slim";
import { useRouter } from "next/router";
import Config from "@/config/index";
import Toast from "@/components/Toast";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import { DeleteLoiModal } from "@/components/modals/LOIModals.tsx/loiDeleteModel";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import type { RootState } from "@/redux/store";
import { getDashboardStatsAsync } from "@/services/dashboard/asyncThunk";
import { deleteLOIAsync } from "@/services/loi/asyncThunk";
import { exportLoiToDocx } from "@/utils/exportDocx";
import { normalizeLoiResponse } from "@/pages/dashboard/pages/loi/view/[id]";
import type { LoggedInUser, LoiServerData } from "@/types/user";
import { norm, truncateWords } from "@/utils/uiText";
import { getAxiosErrorMessage } from "@/utils/http";
import DownloadIcon from "@/icons/download.svg"
import DeleteIcon from "@/icons/delete.svg";
import { ClauseBlock, LoiItem, LOITableProps, SanitizableKeys, UserRole } from "@/types/loi";
import { useRowActionMenu } from "@/hooks/useRowActionMenu";
import { MenuAction } from "@/types/row_actions";
import { RowActionButton } from "@/components/rowAction/RowActionButton";
import { RowActionMenu } from "@/components/rowAction/RowActionMenu";
import { formatDateTimeCompact } from "@/utils/dateTime";
import { getStatusPill } from "@/utils/globalStatusPill";
import { ViewIcon } from "lucide-react";

const sanitizeLoiPayload = <T extends object>(row: T): Omit<T, SanitizableKeys> => {
  const safe = { ...(row as Record<string, unknown>) };
  const keys: readonly SanitizableKeys[] = [
    "file_url",
    "file_size",
    "template_url",
    "created_at",
    "updated_at",
    "clauses",
  ];

  keys.forEach((k) => {
    if (k in safe) delete safe[k];
  });

  return safe as Omit<T, SanitizableKeys>;
};

const deriveStatusFromClauses = (row: LoiItem) => {
  let blocks: ClauseBlock[] = [];

  if (row?.clauses && typeof row.clauses === "object" && !Array.isArray(row.clauses)) {
    blocks = Object.values(row.clauses as Record<string, ClauseBlock>);
  } else if (row?.Clauses && typeof row.Clauses === "object" && !Array.isArray(row.Clauses)) {
    blocks = Object.values(row.Clauses as Record<string, ClauseBlock>);
  }

  const statuses = blocks.map((b) => norm(b?.status)).filter(Boolean);
  if (!statuses.length) return norm(row?.status) || "pending";

  const allApproved = statuses.every((s) => s === "approved");
  const anyInProgress = statuses.some((s) => s === "in progress");
  const allPending = statuses.every((s) => s === "pending");

  if (allApproved) return "approved";
  if (anyInProgress) return "in progress";
  if (allPending) return "pending";
  return "pending";
};

export const LOITable: React.FC<LOITableProps> = ({ lois, isLoading, onViewAll }) => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const loggedInUser = useAppSelector((s: RootState) => s.dashboard.loggedInUser) as LoggedInUser | null;
  const { menuState, toggleMenu, closeMenu } = useRowActionMenu();
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const downloadingRef = useRef(false);
  const isMountedRef = useRef(true);
  const [deleteModal, setDeleteModal] = useState<{ open: boolean; id: string | null }>({
    open: false,
    id: null,
  });

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      downloadingRef.current = false;
    };
  }, []);

  const routeFor = (id: string, userRole: string | undefined, relatedUser?: UserRole) => {
    const me = (userRole ?? "tenant") as UserRole;
    const other = (relatedUser ?? "tenant") as UserRole;

    if (me === "tenant" && other === "tenant") return `/dashboard/pages/loi/view/${id}`;
    if (me === "landlord" && other === "tenant") return `/landlordDashboard/view/${id}`;
    if (me === "landlord" && other === "landlord") return `/dashboard/pages/loi/view/${id}`;
    return `/dashboard/pages/loi/view/${id}`;
  };

  const view = (row: LoiItem) => {
    const id = row._id ?? row.id;
    if (!id) return;

    const related = (row.relatedUser ?? "").toLowerCase() as UserRole | undefined;
    const url = routeFor(id, loggedInUser?.role, related);
    router.push(url);
  };

  const handleDownload = async (row: LoiItem) => {
    if (downloadingRef.current) return;

    const rowId = row?._id || row?.id || "";
    if (!rowId) {
      Toast.fire({ icon: "error", title: "Missing LOI ID" });
      return;
    }

    downloadingRef.current = true;
    setDownloadingId(rowId);

    try {
      const token = ls.get("access_token", { decrypt: true });
      if (!token) throw new Error("Authentication token not found");

      const payload = sanitizeLoiPayload(row);

      const resp = await axios.post(
        `${Config.API_ENDPOINT}/dashboard/download_template_data`,
        { ...(payload as Record<string, unknown>), doc_id: rowId },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const body = resp.data as { success?: boolean; message?: string; data?: unknown };

      if (body?.success === false) throw new Error(body?.message || "Failed to fetch LOI");
      if (body?.message) Toast.fire({ icon: "success", title: body.message });

      const data: LoiServerData = normalizeLoiResponse(body as any);
      const isTemp = !!(body as any)?.data?.temp;

      await exportLoiToDocx(data, undefined, isTemp);

      if (isMountedRef.current) Toast.fire({ icon: "success", title: "LOI exported successfully" });
    } catch (err) {
      Toast.fire({ icon: "error", title: getAxiosErrorMessage(err, "Failed to export LOI") });
    } finally {
      downloadingRef.current = false;
      setDownloadingId(null);
    }
  };

  const openDelete = (row: LoiItem) => {
    const rowId = row._id || row.id;
    if (!rowId) return;
    setDeleteModal({ open: true, id: rowId });
  };

  const getRowActions = (row: LoiItem): MenuAction[] => {
    const rowId = row._id || row.id;

    return [
      { label: "View", icon: ViewIcon, onClick: () => view(row), show: !!rowId },
      { label: "Download", icon: DownloadIcon, onClick: () => handleDownload(row), show: !!rowId },
      { label: "Delete", icon: DeleteIcon, onClick: () => openDelete(row), variant: "danger", show: !!rowId },
    ];
  };

  const showLoading = isLoading || lois == null;

  return (
    <div className="bg-white rounded-xl border border-[#E5E7EB]">
      <div className="px-6 py-5 border-gray-100 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">My LOIs</h2>

        {onViewAll ? (
          <button
            onClick={onViewAll}
            className="flex items-center gap-1 text-sm px-3 py-1.5 rounded-md border border-gray-300 shadow-sm bg-white hover:bg-gray-50 transition"
          >
            View All
          </button>
        ) : null}
      </div>

      {(isLoading || downloadingId) && <LoadingOverlay visible />}

      <div className="p-6">
        <div className="w-full">
          <table className="w-full">
            <thead className="hidden lg:table-header-group">
              <tr className="border-b border-gray-100">
                <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide w-1/4">
                  LOI Title
                </th>
                <th className="px-2 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide w-1/3">
                  Property Address
                </th>
                <th className="px-2 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide w-1/6">
                  Status
                </th>
                <th className="px-2 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide w-1/6">
                  Upload By
                </th>
                <th className="px-2 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide w-[160px]">
                  Last Updated
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide w-1/6">
                  Action
                </th>
              </tr>
            </thead>

            <tbody className="block lg:table-row-group">
              {showLoading &&
                Array.from({ length: 3 }).map((_, i) => (
                  <tr
                    key={`sk-${i}`}
                    className="block lg:table-row mb-3 lg:mb-0 rounded-xl lg:rounded-none border border-gray-200 lg:border-0 lg:border-b lg:border-gray-100 bg-white"
                  >
                    {["LOI Title", "Property Address", "Status", "Upload By", "Last Updated", "Action"].map((label) => (
                      <td
                        key={label}
                        data-label={label}
                        className="block lg:table-cell px-4 py-3 lg:px-5 lg:py-4 border-b border-gray-100 last:border-b-0 lg:border-b-0
                          lg:align-middle before:content-[attr(data-label)] before:block lg:before:hidden
                          before:text-xs before:font-semibold before:text-gray-500 before:uppercase before:tracking-wide"
                      >
                        <div className="mt-2 lg:mt-0 h-4 bg-gray-100 rounded animate-pulse" />
                      </td>
                    ))}
                  </tr>
                ))}

              {!showLoading && Array.isArray(lois) && lois.length === 0 && (
                <tr className="block lg:table-row">
                  <td className="block lg:table-cell px-4 py-6 text-center text-sm text-gray-500" colSpan={6}>
                    No records found
                  </td>
                </tr>
              )}

              {!showLoading &&
                Array.isArray(lois) &&
                lois.map((row) => {
                  const derived = deriveStatusFromClauses(row);
                  const rowId = row._id || row.id;
                  const dt = row.updated_at ? formatDateTimeCompact(row.updated_at) : { date: "—", time: "" };
                  const pill = getStatusPill(derived);

                  return (
                    <tr
                      key={rowId}
                      className="block lg:table-row mb-3 lg:mb-0 rounded-xl lg:rounded-none border border-gray-200 lg:border-0 lg:border-b lg:border-gray-100 bg-white hover:bg-gray-50 transition-colors"
                    >
                      <td
                        data-label="LOI Title"
                        className="block lg:table-cell px-4 py-3 lg:px-5 lg:py-4 border-b border-gray-100 lg:border-b-0
                          before:content-[attr(data-label)] before:block lg:before:hidden
                          before:text-xs before:font-semibold before:text-gray-500 before:uppercase before:tracking-wide"
                      >
                        <div className="mt-1 lg:mt-0 text-sm font-medium text-gray-900">
                          {truncateWords(row.title, 3)}
                        </div>
                      </td>

                      <td
                        data-label="Property Address"
                        className="block lg:table-cell px-4 py-3 lg:px-2 lg:py-4 border-b border-gray-100 lg:border-b-0
                          before:content-[attr(data-label)] before:block lg:before:hidden
                          before:text-xs before:font-semibold before:text-gray-500 before:uppercase before:tracking-wide"
                      >
                        <div className="mt-1 lg:mt-0 text-sm text-gray-500">
                          {truncateWords(row.property_address_S1, 3)}
                        </div>
                      </td>

                      <td
                        data-label="Status"
                        className="block lg:table-cell px-4 py-3 lg:px-2 lg:py-4 border-b border-gray-100 lg:border-b-0
    before:content-[attr(data-label)] before:block lg:before:hidden
    before:text-xs before:font-semibold before:text-gray-500 before:uppercase before:tracking-wide"
                      >
                        <div className="mt-1 lg:mt-0">
                          <span className={pill.className}>{pill.label}</span>
                        </div>
                      </td>

                      <td
                        data-label="Upload By"
                        className="block lg:table-cell px-4 py-3 lg:px-2 lg:py-4 border-b border-gray-100 lg:border-b-0
                          before:content-[attr(data-label)] before:block lg:before:hidden
                          before:text-xs before:font-semibold beforep:text-gray-500 before:uppercase before:tracking-wide"
                      >
                        <div className="mt-1 lg:mt-0 text-sm text-gray-700">
                          {truncateWords(row.relatedUser, 3)}
                        </div>
                      </td>

                      <td
                        data-label="Last Updated"
                        className="block lg:table-cell px-4 py-3 lg:px-2 lg:py-4 border-b border-gray-100 lg:border-b-0
                          before:content-[attr(data-label)] before:block lg:before:hidden
                          before:text-xs before:font-semibold before:text-gray-500 before:uppercase before:tracking-wide
                          w-full sm:w-[140px] md:w-[160px] lg:w-[180px]"
                      >
                        <div className="mt-1 lg:mt-0 leading-tight tabular-nums">
                          <div className="font-medium text-gray-900 text-[13px] sm:text-sm">{dt.date}</div>
                          {dt.time ? (
                            <div className="text-[11px] sm:text-xs text-gray-500 mt-0.5">{dt.time}</div>
                          ) : null}
                        </div>
                      </td>

                      <td
                        data-label="Action"
                        className="block lg:table-cell px-4 py-3 lg:px-4 lg:py-4
                          before:content-[attr(data-label)] before:block lg:before:hidden
                          before:text-xs before:font-semibold before:text-gray-500 before:uppercase before:tracking-wide"
                      >
                        <div className="mt-2 lg:mt-0 flex justify-end lg:justify-start">
                          {rowId ? (
                            <>
                              <RowActionButton
                                rowId={rowId}
                                isMenuOpen={menuState.id === rowId}
                                onToggleMenu={(e) => toggleMenu(rowId, e)}
                              />

                              <RowActionMenu
                                open={menuState.id === rowId}
                                x={menuState.x}
                                y={menuState.y}
                                anchorRight={menuState.anchorRight} // ✅ add this
                                onClose={closeMenu}
                                actions={getRowActions(row)}
                                id={`row-actions-${rowId}`}
                              />
                            </>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>

        <DeleteLoiModal
          isOpen={deleteModal.open}
          onCancel={() => setDeleteModal({ open: false, id: null })}
          onConfirm={async () => {
            if (!deleteModal.id) return;
            console.log(deleteModal.id)
            try {
              await dispatch(deleteLOIAsync(deleteModal.id)).unwrap();
              await dispatch(getDashboardStatsAsync());
              Toast.fire({ icon: "success", title: "LOI deleted successfully" });
            } catch (err) {
              console.log(err)
              Toast.fire({ icon: "error", title: getAxiosErrorMessage(err, "Failed to delete LOI") });
            } finally {
              setDeleteModal({ open: false, id: null });
              closeMenu();
            }
          }}
          title="Delete this LOI?"
          message="This will permanently remove the LOI and cannot be undone."
        />
      </div>
    </div>
  );
};

export default LOITable;