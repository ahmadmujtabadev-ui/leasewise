/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { getAssignmentDetailsAsync, updateUsersDetailsAsync, saveAssignmentAsync } from "@/services/assignment/asyncThunk";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import Toast from "@/components/Toast";
import { DashboardLayout } from "@/components/layouts";

const inputBase =
  "h-10 w-full rounded-md border border-gray-300 px-3 text-[14px] focus:outline-none focus:ring-2 focus:ring-blue-200";
const textAreaBase =
  "w-full min-h-[400px] rounded-md border border-gray-300 px-3 py-2 text-[14px] leading-6 focus:outline-none focus:ring-2 focus:ring-blue-200 font-mono";

const normalizeParty = (src: any) => {
  const s = src && typeof src === "object" ? src : {};
  return {
    name: s.name ?? "",
    legalName: s.legalName ?? s.legal_name ?? "",
    email: s.email ?? "",
    addressLine: s.addressLine ?? s.address_line ?? "",
    city: s.city ?? "",
    state: s.state ?? "",
    zipCode: s.zipCode ?? s.zip_code ?? "",
  };
};

const DraftStep: React.FC<{ assignmentId?: string }> = ({ assignmentId }) => {
  const router = useRouter();
  const dispatch = useAppDispatch();

  // ✅ Prefer prop, fallback to route param
  const id = useMemo(() => {
    return (
      assignmentId ||
      (router.query.id as string | undefined) ||
      (router.query.assignmentId as string | undefined) ||
      ""
    );
  }, [assignmentId, router.query.id, router.query.assignmentId]);

  const {  details, detailsLoading } = useAppSelector((s: any) => s.assignment);
  console.log("details", details)

  const [bootLoading, setBootLoading] = useState(false);
  const loading = Boolean(detailsLoading || bootLoading);

  // Local editable state (NOT Formik)
  const [draftText, setDraftText] = useState("");
  const [assignor, setAssignor] = useState<any>(null);
  const [assignee, setAssignee] = useState<any>(null);
  const [landlord, setLandlord] = useState<any>(null);
  const [tenant, setTenant] = useState<any>(null);

  const [isSaving, setIsSaving] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);

  // ---- fetch details from API ----
  useEffect(() => {
    if (!router.isReady || !id) return;

    setBootLoading(true);
    dispatch(getAssignmentDetailsAsync(id) as any)
      .unwrap()
      .catch((err: any) => {
        const msg =
          err?.response?.data?.message || err?.message || "Failed to load assignment details.";
        Toast.fire({ icon: "error", title: "Load Failed", text: msg });
      })
      .finally(() => setBootLoading(false));
  }, [dispatch, router.isReady, id]);

  // ---- derived clauses + draft generation (from API details) ----
  const clauses = useMemo(() => {
    const d: any = details || {};
    // support multiple shapes
    const c =
      d?.clauses ||
      d?.form?.clauses ||
      d?.data?.clauses ||
      d?.assignment?.clauses ||
      {};

    // Convert object format to array format
    if (c && typeof c === 'object' && !Array.isArray(c)) {
      return Object.entries(c).map(([title, clauseData]: [string, any]) => ({
        title,
        text: clauseData?.current_version || clauseData?.clause_details || clauseData?.text || '',
        status: clauseData?.status || 'Pending'
      }));
    }

    return Array.isArray(c) ? c : [];
  }, [details]);

  const generateDraftFromClauses = useCallback(() => {
    if (!Array.isArray(clauses)) return "Error: Clauses data is not in the correct format.";
    if (clauses.length === 0) return "No clauses available. Please complete the Start step first.";

    const sections = clauses.map((clause: any, idx: number) => {
      const title = clause?.title || `Clause ${idx + 1}`;
      const text = clause?.text || "";
      return `${String(title).toUpperCase()}\n\n${text}`;
    });

    return sections.join("\n\n\n\n");
  }, [clauses]);

  // ---- initialize local state from API details once it arrives ----
  useEffect(() => {
    if (!details) return;

    const d: any = details;

    // draftText: prefer server draftText if exists
    const serverDraft =
      d?.draftText ||
      d?.draft_text ||
      d?.form?.draftText ||
      d?.form?.draft_text ||
      "";

    // Parties (support signers_details, *_details, and direct)
    const signersDetails = d?.signers_details || {};
    const aAssignor = signersDetails?.assignor ?? d?.assignor_details ?? d?.assignor ?? null;
    const aAssignee = signersDetails?.assignee ?? d?.assignee_details ?? d?.assignee ?? null;
    const aLandlord = signersDetails?.landlord ?? d?.landlord_details ?? d?.landlord ?? null;
    const aTenant = signersDetails?.tenant ?? d?.tenant_details ?? d?.tenant ?? null;

    setAssignor(normalizeParty(aAssignor));
    setAssignee({
      ...normalizeParty(aAssignee),
      // UI uses legalName for assignee
      legalName:
        (aAssignee?.legalName ?? aAssignee?.legal_name ?? aAssignee?.name ?? "") || "",
    });
    setLandlord(normalizeParty(aLandlord));
    setTenant(aTenant ? normalizeParty(aTenant) : null);

    // Only set draftText if user hasn't typed yet
    setDraftText((prev) => {
      if (prev && prev.trim().length > 0) return prev;
      if (serverDraft && String(serverDraft).trim().length > 0) return String(serverDraft);
      return generateDraftFromClauses();
    });
  }, [details, generateDraftFromClauses]);

  const noClauses = clauses.length === 0 && !loading;

  const setPartyField = (setter: any, key: string, value: string) => {
    setter((prev: any) => ({ ...(prev || {}), [key]: value }));
  };

  const handleSaveUserDetails = useCallback(async () => {
    if (!id) {
      Toast.fire({ icon: "error", title: "Missing", text: "Assignment ID is missing." });
      return;
    }

    setIsSaving(true);
    try {
      const userDetails = {
        assignor,
        assignee,
        landlord,
        ...(tenant ? { tenant } : {}),
      };

      await dispatch(
        updateUsersDetailsAsync({
          id,
          userDetails,
          draftText,
        }) as any
      ).unwrap();

      Toast.fire({ icon: "success", title: "Saved", text: "User details updated successfully." });
    } catch (err: any) {
      const msg =
        err?.response?.data?.message || err?.message || "Failed to save user details.";
      Toast.fire({ icon: "error", title: "Save Failed", text: msg });
    } finally {
      setIsSaving(false);
    }
  }, [dispatch, id, assignor, assignee, landlord, tenant, draftText]);

  const handleSaveDraft = useCallback(async () => {
    if (!id) {
      Toast.fire({ icon: "error", title: "Missing", text: "Assignment ID is missing." });
      return;
    }

    setIsSavingDraft(true);
    try {
      // Prepare the body with updated user details and draft text
      const body = {
        doc_id: id,
        status: "Review",
        draftText,
        signers_details: {
          assignor: {
            name: assignor?.name || "",
            email: assignor?.email || "",
            address_line: assignor?.addressLine || "",
            city: assignor?.city || "",
            state: assignor?.state || "",
            zip_code: assignor?.zipCode || "",
          },
          assignee: {
            name: assignee?.legalName || assignee?.name || "",
            email: assignee?.email || "",
            address_line: assignee?.addressLine || "",
            city: assignee?.city || "",
            state: assignee?.state || "",
            zip_code: assignee?.zipCode || "",
          },
          landlord: {
            name: landlord?.name || "",
            email: landlord?.email || "",
            address_line: landlord?.addressLine || "",
            city: landlord?.city || "",
            state: landlord?.state || "",
            zip_code: landlord?.zipCode || "",
          },
          ...(tenant ? {
            tenant: {
              name: tenant?.name || "",
              email: tenant?.email || "",
            }
          } : {}),
        },
      };

      await dispatch(saveAssignmentAsync({ body }) as any).unwrap();

      Toast.fire({ icon: "success", title: "Saved", text: "Draft saved successfully." });

      // Navigate to next step (adjust route as needed)
      setTimeout(() => {
        router.push(`/dashboard/pages/assignments/review/${id}`);
      }, 350);
    } catch (err: any) {
      const msg =
        err?.response?.data?.message || err?.message || "Failed to save draft.";
      Toast.fire({ icon: "error", title: "Save Failed", text: msg });
    } finally {
      setIsSavingDraft(false);
    }
  }, [dispatch, router, id, assignor, assignee, landlord, tenant, draftText]);

  if (loading) {
    return (
      <div className="py-10">
        <LoadingOverlay visible />
      </div>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-4">
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 xl:col-span-9 space-y-4">
            <div>
              <h3 className="text-[16px] font-semibold text-gray-900">Assignment Draft</h3>
              <p className="text-[13px] text-gray-600 mt-1">
                Draft is generated from clauses returned by the API. You can edit it before saving.
              </p>
            </div>

            {noClauses && (
              <div className="bg-yellow-50 border border-yellow-200 rounded p-3 mt-2">
                <p className="text-[12px] text-yellow-800 font-medium">No clauses found!</p>
                <p className="text-[11px] text-yellow-700 mt-1">
                  Complete Start step first so clauses can be generated on backend.
                </p>
              </div>
            )}

            <textarea
              className={textAreaBase}
              value={draftText}
              onChange={(e) => setDraftText(e.target.value)}
              placeholder="Assignment clauses will appear here..."
            />
          </div>

          <aside className="col-span-12 xl:col-span-3 space-y-4">
            <div className="rounded-lg border border-gray-200 bg-white p-4">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-[14px] font-semibold text-gray-900">User Details</h4>
                <span className="text-[10px] text-gray-500 bg-blue-50 px-2 py-1 rounded">
                  From API
                </span>
              </div>
              <p className="text-[11px] text-gray-500 mb-4">Review and edit details before saving</p>

              <div className="max-h-[500px] overflow-y-auto pr-2 space-y-4">
                {/* Assignor */}
                {assignor && (
                  <div className="mb-4 pb-4 border-b border-gray-200">
                    <h5 className="text-[12px] font-semibold text-gray-700 mb-3">Assignor</h5>
                    <div className="space-y-2">
                      <div>
                        <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
                          Legal Name
                        </label>
                        <input
                          className={`${inputBase} text-[13px]`}
                          value={assignor.name || ""}
                          onChange={(e) => setPartyField(setAssignor, "name", e.target.value)}
                          placeholder="Enter assignor name"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
                          Email
                        </label>
                        <input
                          type="email"
                          className={`${inputBase} text-[13px]`}
                          value={assignor.email || ""}
                          onChange={(e) => setPartyField(setAssignor, "email", e.target.value)}
                          placeholder="assignor@example.com"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
                          Address Line
                        </label>
                        <input
                          className={`${inputBase} text-[13px]`}
                          value={assignor.addressLine || ""}
                          onChange={(e) => setPartyField(setAssignor, "addressLine", e.target.value)}
                          placeholder="123 Main Street"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
                          City
                        </label>
                        <input
                          className={`${inputBase} text-[13px]`}
                          value={assignor.city || ""}
                          onChange={(e) => setPartyField(setAssignor, "city", e.target.value)}
                          placeholder="New York"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
                          State
                        </label>
                        <input
                          className={`${inputBase} text-[13px]`}
                          value={assignor.state || ""}
                          onChange={(e) => setPartyField(setAssignor, "state", e.target.value)}
                          placeholder="NY"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
                          Zip Code
                        </label>
                        <input
                          className={`${inputBase} text-[13px]`}
                          value={assignor.zipCode || ""}
                          onChange={(e) => setPartyField(setAssignor, "zipCode", e.target.value)}
                          placeholder="10001"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Assignee */}
                {assignee && (
                  <div className="mb-4 pb-4 border-b border-gray-200">
                    <h5 className="text-[12px] font-semibold text-gray-700 mb-3">Assignee</h5>
                    <div className="space-y-2">
                      <div>
                        <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
                          Legal Name
                        </label>
                        <input
                          className={`${inputBase} text-[13px]`}
                          value={assignee.legalName || ""}
                          onChange={(e) => setPartyField(setAssignee, "legalName", e.target.value)}
                          placeholder="Enter assignee name"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
                          Email
                        </label>
                        <input
                          type="email"
                          className={`${inputBase} text-[13px]`}
                          value={assignee.email || ""}
                          onChange={(e) => setPartyField(setAssignee, "email", e.target.value)}
                          placeholder="assignee@example.com"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
                          Address Line
                        </label>
                        <input
                          className={`${inputBase} text-[13px]`}
                          value={assignee.addressLine || ""}
                          onChange={(e) => setPartyField(setAssignee, "addressLine", e.target.value)}
                          placeholder="456 Oak Avenue"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
                          City
                        </label>
                        <input
                          className={`${inputBase} text-[13px]`}
                          value={assignee.city || ""}
                          onChange={(e) => setPartyField(setAssignee, "city", e.target.value)}
                          placeholder="Los Angeles"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
                          State
                        </label>
                        <input
                          className={`${inputBase} text-[13px]`}
                          value={assignee.state || ""}
                          onChange={(e) => setPartyField(setAssignee, "state", e.target.value)}
                          placeholder="CA"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
                          Zip Code
                        </label>
                        <input
                          className={`${inputBase} text-[13px]`}
                          value={assignee.zipCode || ""}
                          onChange={(e) => setPartyField(setAssignee, "zipCode", e.target.value)}
                          placeholder="90001"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Landlord */}
                {landlord && (
                  <div className="mb-4 pb-4 border-b border-gray-200">
                    <h5 className="text-[12px] font-semibold text-gray-700 mb-3">Landlord</h5>
                    <div className="space-y-2">
                      <div>
                        <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
                          Name
                        </label>
                        <input
                          className={`${inputBase} text-[13px]`}
                          value={landlord.name || ""}
                          onChange={(e) => setPartyField(setLandlord, "name", e.target.value)}
                          placeholder="Landlord name"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
                          Email
                        </label>
                        <input
                          type="email"
                          className={`${inputBase} text-[13px]`}
                          value={landlord.email || ""}
                          onChange={(e) => setPartyField(setLandlord, "email", e.target.value)}
                          placeholder="landlord@example.com"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
                          Address Line
                        </label>
                        <input
                          className={`${inputBase} text-[13px]`}
                          value={landlord.addressLine || ""}
                          onChange={(e) => setPartyField(setLandlord, "addressLine", e.target.value)}
                          placeholder="2336 Madison Avenue"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
                          City
                        </label>
                        <input
                          className={`${inputBase} text-[13px]`}
                          value={landlord.city || ""}
                          onChange={(e) => setPartyField(setLandlord, "city", e.target.value)}
                          placeholder="Reynoldsburg"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
                          State
                        </label>
                        <input
                          className={`${inputBase} text-[13px]`}
                          value={landlord.state || ""}
                          onChange={(e) => setPartyField(setLandlord, "state", e.target.value)}
                          placeholder="OH"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
                          Zip Code
                        </label>
                        <input
                          className={`${inputBase} text-[13px]`}
                          value={landlord.zipCode || ""}
                          onChange={(e) => setPartyField(setLandlord, "zipCode", e.target.value)}
                          placeholder="43004"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Tenant */}
                {tenant && (
                  <div className="mb-4">
                    <h5 className="text-[12px] font-semibold text-gray-700 mb-3">Tenant</h5>
                    <div className="space-y-2">
                      <div>
                        <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
                          Name
                        </label>
                        <input
                          className={`${inputBase} text-[13px]`}
                          value={tenant.name || ""}
                          onChange={(e) => setPartyField(setTenant, "name", e.target.value)}
                          placeholder="Tenant name"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
                          Email
                        </label>
                        <input
                          type="email"
                          className={`${inputBase} text-[13px]`}
                          value={tenant.email || ""}
                          onChange={(e) => setPartyField(setTenant, "email", e.target.value)}
                          placeholder="tenant@example.com"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-4 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  className="w-full h-9 rounded-md bg-green-600 text-white text-[13px] font-medium hover:bg-green-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                  onClick={handleSaveUserDetails}
                  disabled={isSaving}
                >
                  {isSaving ? <LoadingOverlay visible /> : "Save User Details"}
                </button>
              </div>
            </div>
          </aside>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <button
            type="button"
            className="h-10 px-6 rounded-md bg-blue-600 text-white text-[14px] font-medium hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center min-w-[140px]"
            onClick={handleSaveDraft}
            disabled={isSavingDraft || isSaving}
          >
            {isSavingDraft ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Saving...
              </>
            ) : (
              "Save Draft & Next"
            )}
          </button>
        </div>
      </div>
    </DashboardLayout>
  );  
};

export default DraftStep