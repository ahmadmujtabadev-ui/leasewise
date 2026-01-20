/* eslint-disable @typescript-eslint/no-explicit-any */
import { createSlice } from "@reduxjs/toolkit";
import {
  addBulletCommentAsync,
  changeBulletTextAsync,
  approveRejectBulletAsync,
  sendToLandlordAsync,
  addNewClauseAsync,
} from "@/services/clause/asyncThunk";

import { addLeaseSignAsync } from "@/services/clause/asyncThunk";
import Toast from "@/components/Toast";

const patchBullet = (
  state: any,
  key: { section: string; bullet_number: string | number },
  updater: (b: any) => void
) => {
  const secIdx = state.clauseList.findIndex(
    (s: any) => s.section?.toLowerCase() === key.section.toLowerCase()
  );
  if (secIdx < 0) return;

  const section = state.clauseList[secIdx];
  const bIdx = section.bullets?.findIndex?.(
    (b: any) => `${b.bullet_number}` === `${key.bullet_number}`
  );
  if (bIdx < 0) return;

  updater(section.bullets[bIdx]);
};

const nextBulletNumber = (bullets: any[]) => {
  const nums = (bullets ?? [])
    .map((b) => Number(b?.bullet_number))
    .filter((n) => Number.isFinite(n));
  const max = nums.length ? Math.max(...nums) : 0;
  return max + 1;
};

export const clauseSlice = createSlice({
  name: "clause",
  initialState: {
    isLoading: false,
    clauseError: "",
    clauseList: [] as any[],
    isSending: false,
    error: undefined,
    lastResponse: null,

    // ✅ optional: store latest signature response if you want
    lastSignResponse: null as any,
  },
  reducers: {
    setClauseLoading: (state, action) => {
      state.isLoading = action.payload;
    },
    setClauseError: (state, action) => {
      state.clauseError = action.payload;
    },
    resetClauseState: (state) => {
      state.isLoading = false;
      state.clauseError = "";
      state.lastSignResponse = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // ----------------------------
      // ✅ Add Sign
      // ----------------------------
      .addCase(addLeaseSignAsync.pending, (state) => {
        state.isLoading = true;
        state.clauseError = "";
      })
      .addCase(addLeaseSignAsync.fulfilled, (state, { payload }) => {
        state.isLoading = false;
        state.lastSignResponse = payload ?? null;

        Toast.fire({ icon: "success", title: "Signature added" });
      })
      .addCase(addLeaseSignAsync.rejected, (state, { payload }) => {
        state.isLoading = false;
        state.clauseError = (payload as string) || "Failed to add signature";

        Toast.fire({
          icon: "error",
          title: (payload as string) || "Failed to add signature",
        });
      })

      // ----------------------------
      // Existing: Add Comment
      // ----------------------------
      .addCase(addBulletCommentAsync.fulfilled, (state, { payload }) => {
        patchBullet(state, payload, (b) => {
          b.comments = Array.isArray(b.comments) ? b.comments : [];
          b.comments.push({
            text: payload.text,
            author: "You",
            created_at: new Date().toISOString(),
          });
          b.commentsUnresolved = (b.commentsUnresolved ?? 0) + 1;
        });
        Toast.fire({ icon: "success", title: "Comment added" });
      })
      .addCase(addBulletCommentAsync.rejected, (state, { payload }) => {
        state.clauseError = payload as string;
        Toast.fire({ icon: "error", title: payload as string });
      })

      // ----------------------------
      // Existing: Change Text
      // ----------------------------
      .addCase(changeBulletTextAsync.fulfilled, (state, { payload }) => {
        patchBullet(state, payload, (b) => {
          b.text = payload.text;
        });
        Toast.fire({ icon: "success", title: "Clause text updated" });
      })
      .addCase(changeBulletTextAsync.rejected, (state, { payload }) => {
        state.clauseError = payload as string;
        Toast.fire({ icon: "error", title: payload as string });
      })

      // ----------------------------
      // Existing: Approve/Reject
      // ----------------------------
      .addCase(approveRejectBulletAsync.fulfilled, (state, { payload }) => {
        patchBullet(state, payload, (b) => {
          b.status = payload.action;
        });
        Toast.fire({
          icon: "success",
          title: payload.action === "approved" ? "Approved" : "Rejected",
        });
      })
      .addCase(approveRejectBulletAsync.rejected, (state, { payload }) => {
        state.clauseError = payload as string;
        Toast.fire({ icon: "error", title: payload as string });
      })

      .addCase(sendToLandlordAsync.pending, (state) => {
        state.isSending = true;
        state.error = undefined;
      })
      .addCase(sendToLandlordAsync.fulfilled, (state, { payload }) => {
        state.isSending = false;
        state.lastResponse = payload ?? null;

        Toast.fire({ icon: "success", title: "Email sent successfully" });
      })
      .addCase(sendToLandlordAsync.rejected, (state) => {
        state.isSending = false;

        Toast.fire({ icon: "error", title: state.error });
      })

      .addCase(addNewClauseAsync.pending, (state) => {
        state.isLoading = true;
        state.clauseError = "";
      })
      .addCase(addNewClauseAsync.fulfilled, (state, { payload }) => {
        state.isLoading = false;

        const { section, clause_key, text } = payload.payload;

        // find section
        let secIdx = state.clauseList.findIndex(
          (s: any) => String(s?.section ?? "").toLowerCase() === section.toLowerCase()
        );

        // create section if missing
        if (secIdx < 0) {
          state.clauseList.push({ section, bullets: [] });
          secIdx = state.clauseList.length - 1;
        }

        const sec = state.clauseList[secIdx];
        sec.bullets = Array.isArray(sec.bullets) ? sec.bullets : [];

        // if backend returned a clause object, prefer it
        const serverClause =
          payload.server?.data?.clause ||
          payload.server?.data?.bullet ||
          payload.server?.data?.data ||
          null;

        if (serverClause && typeof serverClause === "object") {
          sec.bullets.push(serverClause);
        } else {
          // optimistic fallback (because your API returns data: {} in screenshot)
          sec.bullets.push({
            bullet_number: nextBulletNumber(sec.bullets),
            clause_key,
            text,
            status: "pending",
            comments: [],
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          });
        }

        Toast.fire({ icon: "success", title: "Clause added successfully" });
      })
      .addCase(addNewClauseAsync.rejected, (state, { payload }) => {
        state.isLoading = false;
        state.clauseError = (payload as string) || "Failed to add clause";
        Toast.fire({ icon: "error", title: (payload as string) || "Failed to add clause" });
      })

  },
});

export const { setClauseLoading, setClauseError, resetClauseState } =
  clauseSlice.actions;

export const selectClause = (state: any) => state.clause;
export default clauseSlice.reducer;
