/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import ls from "localstorage-slim";
import { useRouter } from "next/router";
import Config from "@/config/index";
import { useAppDispatch } from "@/hooks/hooks";
import { deleteLeaseAsync } from "@/services/lease/asyncThunk";
import Toast from "@/components/Toast";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import { DeleteLoiModal } from "@/components/modals/LOIModals.tsx/loiDeleteModel";
import { norm, truncateWords } from "@/utils/uiText";
import { getAxiosErrorMessage } from "@/utils/http";
import { ViewIcon, DownloadIcon, DeleteIcon } from "lucide-react";
import { useRowActionMenu } from "@/hooks/useRowActionMenu";
import { RowActionButton } from "@/components/rowAction/RowActionButton";
import { RowActionMenu } from "@/components/rowAction/RowActionMenu";
import { MenuAction } from "@/types/row_actions";
import { Lease, LeaseTableProps } from "@/types/lease";
import { formatDateTimeCompact } from "@/utils/dateTime";
import { getStatusPill } from "@/utils/globalStatusPill";
import { getDashboardStatsAsync } from "@/services/dashboard/asyncThunk";

const getRowId = (row: Lease) => row._id || row.id;

export const LeaseTable: React.FC<LeaseTableProps> = ({ leases, isLoading, onViewAll }) => {
  const dispatch = useAppDispatch();
  const router = useRouter();

  const { menuState, toggleMenu, closeMenu } = useRowActionMenu();

  const [deleteModal, setDeleteModal] = React.useState<{ open: boolean; id: string | null }>({
    open: false,
    id: null,
  });

  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const downloadingRef = useRef(false);

  const view = React.useCallback(
    (row: Lease) => {
      const id = getRowId(row);
      if (!id) return;

      const st = norm(row.submit_status);

      if (st.includes("signature") || st.includes("sign")) {
        router.push(`/dashboard/pages/lease/signature/${encodeURIComponent(id)}`);
        return;
      }

      router.push(`/dashboard/pages/lease/view/${encodeURIComponent(id)}`);
    },
    [router]
  );

  const handleDownload = async (row: Lease) => {
    const id = getRowId(row);
    if (!id || downloadingRef.current) return;

    downloadingRef.current = true;
    setDownloadingId(id);

    try {
      const token = ls.get("access_token", { decrypt: true });
      if (!token) throw new Error("Authentication token not found");

      const resp = await axios.post(
        `${Config.API_ENDPOINT}/leases/download`,
        { doc_id: id },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const body = resp.data as {
        success?: boolean;
        message?: string;
        data?: { link?: { pdf_url?: string } };
      };

      if (body?.success === false) throw new Error(body.message || "Failed to download lease");

      const pdfUrl = body?.data?.link?.pdf_url;
      if (!pdfUrl) throw new Error("PDF URL not found in response");

      const link = document.createElement("a");
      link.href = pdfUrl;
      link.target = "_blank";
      link.download = `Lease_${id}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      Toast.fire({ icon: "success", title: body?.message || "Lease downloaded successfully" });
    } catch (err: unknown) {
      Toast.fire({ icon: "error", title: getAxiosErrorMessage(err, "Failed to download lease") });
    } finally {
      downloadingRef.current = false;
      setDownloadingId(null);
    }
  };

  const openDelete = (row: Lease) => {
    const rowId = getRowId(row);
    if (!rowId) return;
    setDeleteModal({ open: true, id: rowId });
  };

  const lastKeyRef = useRef<string>("");

  // ── Fetch ──────────────────────────────────────────────────────────────────

  const fetchList = React.useCallback(() => {
    dispatch(getDashboardStatsAsync());
  }, []);


  const handleDeleteConfirm = async () => {
    if (!deleteModal.id) return;
    try {
      await dispatch(deleteLeaseAsync(deleteModal.id)).unwrap();
      Toast.fire({ icon: "success", title: "Lease deleted successfully" });
      lastKeyRef.current = "";
      fetchList();
    } catch (err: unknown) {
      const msg =
        typeof err === "string" ? err
          : err instanceof Error ? err.message
            : "Failed to delete lease";
      Toast.fire({ icon: "error", title: msg });
    } finally {
      setDeleteModal({ open: false, id: null });
      closeMenu();
    }
  };

  const getRowActions = (row: Lease): MenuAction[] => {
    const rowId = getRowId(row);

    return [
      {
        label: "View",
        icon: ViewIcon,
        onClick: () => view(row),
        show: !!rowId,
      },
      {
        label: "Download",
        icon: DownloadIcon,
        onClick: () => handleDownload(row),
        show: !!rowId,
      },
      {
        label: "Delete",
        icon: DeleteIcon,
        onClick: () => openDelete(row),
        variant: "danger",
        show: !!rowId,
      },
    ];
  };

  const showLoading = isLoading || leases == null;

  const getTitle = (row: Lease) => row.BASIC_INFORMATION?.title || row.lease_title || row.title;
  const getAddress = (row: Lease) => row.PREMISES_PROPERTY_DETAILS?.property_address_line2 || row.property_address || row.propertyAddress;
  const getUpdated = (row: Lease) => row.updated_at || row.updatedAt || row.lastUpdate;

  return (
    <div className="bg-white rounded-xl border border-[#E5E7EB]">
      <div className="px-6 py-5 border-gray-100 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">My Leases</h2>
        <div className="flex items-center gap-2">
          {onViewAll && (
            <button
              onClick={onViewAll}
              className="flex items-center gap-1 text-sm px-3 py-1.5 rounded-md border border-gray-300 shadow-sm bg-white hover:bg-gray-50 transition"
            >
              View All
            </button>
          )}
        </div>
      </div>

      {(isLoading || downloadingId) && <LoadingOverlay visible />}

      <div className="p-6">
        <div className="w-full">
          <table className="w-full">
            <thead className="hidden lg:table-header-group">
              <tr className="border-b border-gray-100">
                <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide w-1/4">
                  Lease Title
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
                    {["Lease Title", "Property Address", "Status", "Upload By", "Last Updated", "Action"].map((label) => (
                      <td
                        key={label}
                        data-label={label}
                        className="block lg:table-cell px-4 py-3 lg:px-5 lg:py-4 border-b border-gray-100 last:border-b-0 lg:border-b-0 lg:align-middle
                          before:content-[attr(data-label)] before:block lg:before:hidden
                          before:text-xs before:font-semibold before:text-gray-500 before:uppercase before:tracking-wide"
                      >
                        <div className="mt-2 lg:mt-0 h-4 bg-gray-100 rounded animate-pulse" />
                      </td>
                    ))}
                  </tr>
                ))}

              {!showLoading && Array.isArray(leases) && leases.length === 0 && (
                <tr className="block lg:table-row">
                  <td className="block lg:table-cell px-4 py-6 text-center text-sm text-gray-500" colSpan={6}>
                    No records found
                  </td>
                </tr>
              )}

              {!showLoading &&
                leases?.map((row) => {
                  const stableKey = row._id || row.id || `${getTitle(row)}-${getAddress(row)}`;
                  const title = getTitle(row);
                  const addr = getAddress(row);
                  const updated = getUpdated(row);
                  const rowId = getRowId(row);
                  const pill = getStatusPill(row.submit_status);

                  const dt = updated ? formatDateTimeCompact(updated) : { date: "—", time: "" };

                  return (
                    <tr
                      key={stableKey}
                      className="block lg:table-row mb-3 lg:mb-0 rounded-xl lg:rounded-none border border-gray-200 lg:border-0 lg:border-b lg:border-gray-100 bg-white hover:bg-gray-50 transition-colors"
                    >
                      <td
                        data-label="Lease Title"
                        className="block lg:table-cell px-4 py-3 lg:px-5 lg:py-4 border-b border-gray-100 lg:border-b-0
                          before:content-[attr(data-label)] before:block lg:before:hidden
                          before:text-xs before:font-semibold before:text-gray-500 before:uppercase before:tracking-wide"
                      >
                        <div className="mt-1 lg:mt-0 text-sm font-medium text-gray-900">
                          {truncateWords(title, 3)}
                        </div>
                      </td>

                      <td
                        data-label="Property Address"
                        className="block lg:table-cell px-4 py-3 lg:px-2 lg:py-4 border-b border-gray-100 lg:border-b-0
                          before:content-[attr(data-label)] before:block lg:before:hidden
                          before:text-xs before:font-semibold before:text-gray-500 before:uppercase before:tracking-wide"
                      >
                        <div className="mt-1 lg:mt-0 text-sm text-gray-500">{truncateWords(addr, 3)}</div>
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
                          before:text-xs before:font-semibold before:text-gray-500 before:uppercase before:tracking-wide"
                      >
                        <div className="mt-1 lg:mt-0 text-sm text-gray-700">
                          {truncateWords(row?.relatedUser, 3)}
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
                                anchorRight={menuState.anchorRight}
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
          onConfirm={handleDeleteConfirm}
          title="Delete this Lease?"
          message="This will permanently remove the Lease and cannot be undone."
        />
      </div>
    </div>
  );
};