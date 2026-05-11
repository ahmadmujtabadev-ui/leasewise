/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { RefreshCw, Search, ShieldCheck, Users, X } from "lucide-react";
import { DashboardLayout } from "@/components/layouts";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import type { RootState } from "@/redux/store";
import {
  getAllUsersForAdminAsync,
  type AdminUser,
  type AdminUsersParams,
} from "@/services/auth/asyncThunk";

const money = new Intl.NumberFormat(undefined, {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

function formatDate(value?: string) {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

function boolLabel(value?: boolean) {
  return value ? "Yes" : "No";
}

function getPaidTotal(user: AdminUser) {
  return (user.purchases ?? [])
    .filter((purchase) => purchase.status === "paid")
    .reduce((sum, purchase) => sum + Number(purchase.total_amount ?? 0), 0);
}

function RoleBadge({ role }: { role?: string }) {
  const isAdmin = role === "admin";
  const isLandlord = role === "landlord";
  const classes = isAdmin
    ? "bg-slate-900 text-white border-slate-900"
    : isLandlord
      ? "bg-blue-50 text-blue-700 border-blue-200"
      : "bg-emerald-50 text-emerald-700 border-emerald-200";

  return (
    <span className={`inline-flex items-center rounded px-2 py-0.5 text-xs font-semibold capitalize border ${classes}`}>
      {role || "user"}
    </span>
  );
}

function StatusBadge({ active, label }: { active?: boolean; label: string }) {
  return (
    <span
      className={[
        "inline-flex items-center rounded px-2 py-0.5 text-xs font-semibold border",
        active
          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
          : "bg-gray-100 text-gray-600 border-gray-200",
      ].join(" ")}
    >
      {label}
    </span>
  );
}

function UsersTable({
  users,
  loading,
  onUserClick,
}: {
  users: AdminUser[];
  loading: boolean;
  onUserClick: (user: AdminUser) => void;
}) {
  if (loading) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="p-4 sm:p-6 space-y-3">
          {Array.from({ length: 7 }).map((_, idx) => (
            <div key={idx} className="h-12 rounded-md bg-gray-100 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      <div className="hidden lg:block overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50 text-gray-600 text-xs uppercase tracking-wide">
              <th className="text-left px-4 py-3 font-semibold">User</th>
              <th className="text-left px-4 py-3 font-semibold">Role</th>
              <th className="text-left px-4 py-3 font-semibold">Verified</th>
              <th className="text-left px-4 py-3 font-semibold">Social</th>
              <th className="text-left px-4 py-3 font-semibold">Blocked</th>
              <th className="text-left px-4 py-3 font-semibold">Purchases</th>
              <th className="text-left px-4 py-3 font-semibold">Active Plans</th>
              <th className="text-left px-4 py-3 font-semibold">Paid Total</th>
              <th className="text-left px-4 py-3 font-semibold">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {users.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-10 text-center text-sm text-gray-500">
                  No users found.
                </td>
              </tr>
            ) : (
              users.map((user) => (
                <tr
                  key={user.user_id}
                  onClick={() => onUserClick(user)}
                  className="hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  <td className="px-4 py-3">
                    <div className="font-semibold text-gray-900 max-w-[220px] truncate">{user.email}</div>
                    <div className="text-xs text-gray-400 max-w-[220px] truncate">{user.user_id}</div>
                  </td>
                  <td className="px-4 py-3">
                    <RoleBadge role={user.role} />
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge active={user.verified_email} label={boolLabel(user.verified_email)} />
                  </td>
                  <td className="px-4 py-3 text-gray-600">{boolLabel(user.social)}</td>
                  <td className="px-4 py-3">
                    <StatusBadge active={!user.blocked} label={user.blocked ? "Blocked" : "Active"} />
                  </td>
                  <td className="px-4 py-3 text-gray-700">{user.purchases?.length ?? 0}</td>
                  <td className="px-4 py-3 text-gray-700">{user.purchased_plans?.plans?.length ?? 0}</td>
                  <td className="px-4 py-3 font-semibold text-gray-900">{money.format(getPaidTotal(user))}</td>
                  <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{formatDate(user.created_time)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="lg:hidden p-3 space-y-3">
        {users.length === 0 ? (
          <div className="py-8 text-center text-sm text-gray-500">No users found.</div>
        ) : (
          users.map((user) => (
            <button
              key={user.user_id}
              type="button"
              onClick={() => onUserClick(user)}
              className="w-full text-left border border-gray-200 rounded-lg p-4 bg-white hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-semibold text-gray-900 truncate">{user.email}</div>
                  <div className="text-xs text-gray-400 truncate">{user.user_id}</div>
                </div>
                <RoleBadge role={user.role} />
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                <div>
                  <div className="text-gray-400">Verified</div>
                  <div className="mt-1 text-gray-700">{boolLabel(user.verified_email)}</div>
                </div>
                <div>
                  <div className="text-gray-400">Status</div>
                  <div className="mt-1 text-gray-700">{user.blocked ? "Blocked" : "Active"}</div>
                </div>
                <div>
                  <div className="text-gray-400">Purchases</div>
                  <div className="mt-1 font-semibold text-gray-900">{user.purchases?.length ?? 0}</div>
                </div>
                <div>
                  <div className="text-gray-400">Paid Total</div>
                  <div className="mt-1 font-semibold text-gray-900">{money.format(getPaidTotal(user))}</div>
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-gray-100 text-xs text-gray-500">
                Joined {formatDate(user.created_time)}
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2">
      <div className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">{label}</div>
      <div className="mt-1 text-sm font-medium text-gray-900 break-words">{value || "-"}</div>
    </div>
  );
}

function UserDetailsModal({
  user,
  onClose,
}: {
  user: AdminUser | null;
  onClose: () => void;
}) {
  if (!user) return null;

  const plans = user.purchased_plans?.plans ?? [];
  const purchases = user.purchases ?? [];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center px-3 py-6">
      <button
        type="button"
        aria-label="Close user details"
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/40"
      />

      <div className="relative z-[101] w-full max-w-4xl max-h-[90vh] overflow-hidden rounded-lg bg-white shadow-2xl border border-gray-200">
        <div className="flex items-start justify-between gap-4 border-b border-gray-200 px-5 py-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-gray-900 truncate">{user.email}</h2>
              <RoleBadge role={user.role} />
            </div>
            <p className="mt-1 text-xs text-gray-500 truncate">{user.user_id}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-800"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <div className="overflow-y-auto max-h-[calc(90vh-74px)] p-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <DetailRow label="Role" value={<RoleBadge role={user.role} />} />
            <DetailRow label="Verified Email" value={boolLabel(user.verified_email)} />
            <DetailRow label="Social Login" value={boolLabel(user.social)} />
            <DetailRow label="Status" value={user.blocked ? "Blocked" : "Active"} />
            <DetailRow label="Joined" value={formatDate(user.created_time)} />
            <DetailRow label="Purchases" value={purchases.length} />
            <DetailRow label="Active Plans" value={plans.length} />
            <DetailRow label="Paid Total" value={money.format(getPaidTotal(user))} />
          </div>

          <div className="mt-5 grid grid-cols-1 xl:grid-cols-2 gap-4">
            <div className="rounded-lg border border-gray-200 bg-white overflow-hidden">
              <div className="border-b border-gray-200 px-4 py-3">
                <h3 className="text-sm font-bold text-gray-900">Active Plans</h3>
              </div>
              <div className="max-h-72 overflow-y-auto">
                {plans.length === 0 ? (
                  <div className="px-4 py-8 text-center text-sm text-gray-500">No purchased plans.</div>
                ) : (
                  <div className="divide-y divide-gray-100">
                    {plans.map((plan) => (
                      <div key={`${plan.item_id}-${plan.last_purchased_at}`} className="px-4 py-3">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="text-sm font-semibold text-gray-900">{plan.name || plan.item_id}</div>
                            <div className="mt-1 text-xs text-gray-500 capitalize">
                              {plan.kind || "item"} - {plan.status || "unknown"}
                            </div>
                          </div>
                          <div className="text-right text-sm font-bold text-gray-900">
                            {money.format(Number(plan.total_spent ?? 0))}
                          </div>
                        </div>
                        <div className="mt-2 grid grid-cols-3 gap-2 text-xs text-gray-500">
                          <span>Qty {plan.quantity ?? 0}</span>
                          <span>Count {plan.purchase_count ?? 0}</span>
                          <span>{formatDate(plan.last_purchased_at)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-lg border border-gray-200 bg-white overflow-hidden">
              <div className="border-b border-gray-200 px-4 py-3">
                <h3 className="text-sm font-bold text-gray-900">Purchase History</h3>
              </div>
              <div className="max-h-72 overflow-y-auto">
                {purchases.length === 0 ? (
                  <div className="px-4 py-8 text-center text-sm text-gray-500">No purchases.</div>
                ) : (
                  <div className="divide-y divide-gray-100">
                    {purchases.map((purchase) => (
                      <div key={purchase.purchase_id} className="px-4 py-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-gray-900 truncate">
                              {purchase.items?.map((item) => item.name).filter(Boolean).join(", ") || purchase.purchase_id}
                            </div>
                            <div className="mt-1 text-xs text-gray-500">
                              {formatDate(purchase.created_at)} - {purchase.status || "unknown"}
                            </div>
                          </div>
                          <div className="text-sm font-bold text-gray-900">
                            {money.format(Number(purchase.total_amount ?? 0))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function UsersAdminContent() {
  const dispatch = useAppDispatch();
  const {
    adminUsers,
    adminUsersError,
    adminUsersPagination,
    adminUsersLoading,
  } = useAppSelector((state: RootState) => state.user as any);
  const loggedInUser = useAppSelector((state: RootState) => state.dashboard.loggedInUser) as any | null;
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [blockedFilter, setBlockedFilter] = useState("all");
  const [socialFilter, setSocialFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);

  const users = useMemo<AdminUser[]>(() => (Array.isArray(adminUsers) ? adminUsers : []), [adminUsers]);
  const isAdmin = loggedInUser?.role === "admin";

  const requestParams = useMemo<AdminUsersParams>(() => {
    const params: AdminUsersParams = {
      page,
      page_size: pageSize,
      sort_by: "created_at",
      sort_order: sortOrder,
    };

    if (roleFilter !== "all") params.role = roleFilter;
    if (blockedFilter !== "all") params.blocked = blockedFilter === "true";
    if (socialFilter !== "all") params.social = socialFilter === "true";
    if (dateFrom) params.date_from = dateFrom;
    if (dateTo) params.date_to = dateTo;

    return params;
  }, [blockedFilter, dateFrom, dateTo, page, pageSize, roleFilter, socialFilter, sortOrder]);

  const fetchUsers = useCallback(
    (params: AdminUsersParams = requestParams) => {
      return dispatch(getAllUsersForAdminAsync(params));
    },
    [dispatch, requestParams]
  );

  const filteredUsers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((user) => {
      const matchesQuery =
        !q ||
        user.email?.toLowerCase().includes(q) ||
        user.user_id?.toLowerCase().includes(q) ||
        user.role?.toLowerCase().includes(q);
      const matchesRole = roleFilter === "all" || user.role === roleFilter;
      return matchesQuery && matchesRole;
    });
  }, [query, roleFilter, users]);

  const stats = useMemo(() => {
    const totalPaid = users.reduce((sum, user) => sum + getPaidTotal(user), 0);
    return {
      total: Number(adminUsersPagination?.total ?? users.length),
      tenants: users.filter((user) => user.role === "tenant").length,
      landlords: users.filter((user) => user.role === "landlord").length,
      paid: totalPaid,
    };
  }, [adminUsersPagination?.total, users]);

  useEffect(() => {
    if (isAdmin) {
      fetchUsers(requestParams);
    }
  }, [fetchUsers, isAdmin, requestParams]);

  const handleFilterChange = (setter: (value: any) => void) => (value: any) => {
    setPage(1);
    setter(value);
  };

  const totalItems = Number(adminUsersPagination?.total ?? 0);
  const totalPages = Math.max(1, Number(adminUsersPagination?.total_pages ?? 1));
  const currentPage = Math.min(Number(adminUsersPagination?.page ?? page), totalPages);
  const effectivePageSize = Number(adminUsersPagination?.page_size ?? pageSize);
  const startItem = totalItems === 0 ? 0 : (currentPage - 1) * effectivePageSize + 1;
  const endItem = Math.min(currentPage * effectivePageSize, totalItems);

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-gray-50 p-3 sm:p-6">
        <div className="rounded-lg border border-gray-200 bg-white p-6 text-sm text-gray-600">
          Users are available for admin accounts only.
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-3 sm:p-6">
      <div className="w-full mx-auto">
        <div className="mb-4 sm:mb-6">
          <div className="flex flex-col xl:flex-row xl:items-end xl:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="h-9 w-9 rounded-lg bg-[#2D8EEF] text-white flex items-center justify-center">
                  <Users size={18} />
                </div>
                <div>
                  <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Users</h1>
                  <p className="text-xs sm:text-sm text-gray-500">
                    Admin view of all registered tenants and landlords.
                  </p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => fetchUsers(requestParams)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-white disabled:opacity-60 whitespace-nowrap"
              disabled={adminUsersLoading}
            >
              <RefreshCw size={15} className={adminUsersLoading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
          {[
            { label: "Total Users", value: stats.total },
            { label: "Tenants Visible", value: stats.tenants },
            { label: "Landlords Visible", value: stats.landlords },
            { label: "Visible Paid Total", value: money.format(stats.paid) },
          ].map((item) => (
            <div key={item.label} className="rounded-lg border border-gray-200 bg-white p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-gray-500">
                <ShieldCheck size={14} className="text-[#2D8EEF]" />
                {item.label}
              </div>
              <div className="mt-2 text-xl font-bold text-gray-900">{item.value}</div>
            </div>
          ))}
        </div>

        <div className="mb-4 flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white pl-9 pr-3 py-2 text-sm text-gray-900 outline-none focus:border-[#2D8EEF] focus:ring-2 focus:ring-blue-100"
              placeholder="Search email, role, or user id"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(event) => handleFilterChange(setRoleFilter)(event.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 outline-none focus:border-[#2D8EEF] focus:ring-2 focus:ring-blue-100"
          >
            <option value="all">All roles</option>
            <option value="tenant">Tenants</option>
            <option value="landlord">Landlords</option>
            <option value="admin">Admins</option>
          </select>
        </div>

        <div className="mb-4 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-6 gap-3">
          <select
            value={blockedFilter}
            onChange={(event) => handleFilterChange(setBlockedFilter)(event.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 outline-none focus:border-[#2D8EEF] focus:ring-2 focus:ring-blue-100"
          >
            <option value="all">All statuses</option>
            <option value="false">Active only</option>
            <option value="true">Blocked only</option>
          </select>

          <select
            value={socialFilter}
            onChange={(event) => handleFilterChange(setSocialFilter)(event.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 outline-none focus:border-[#2D8EEF] focus:ring-2 focus:ring-blue-100"
          >
            <option value="all">All signups</option>
            <option value="true">Social only</option>
            <option value="false">Email only</option>
          </select>

          <input
            type="date"
            value={dateFrom}
            onChange={(event) => handleFilterChange(setDateFrom)(event.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 outline-none focus:border-[#2D8EEF] focus:ring-2 focus:ring-blue-100"
          />

          <input
            type="date"
            value={dateTo}
            onChange={(event) => handleFilterChange(setDateTo)(event.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 outline-none focus:border-[#2D8EEF] focus:ring-2 focus:ring-blue-100"
          />

          <select
            value={sortOrder}
            onChange={(event) => handleFilterChange(setSortOrder)(event.target.value as "asc" | "desc")}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 outline-none focus:border-[#2D8EEF] focus:ring-2 focus:ring-blue-100"
          >
            <option value="desc">Newest first</option>
            <option value="asc">Oldest first</option>
          </select>

          <select
            value={pageSize}
            onChange={(event) => {
              setPage(1);
              setPageSize(Number(event.target.value));
            }}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 outline-none focus:border-[#2D8EEF] focus:ring-2 focus:ring-blue-100"
          >
            <option value={5}>5 per page</option>
            <option value={10}>10 per page</option>
            <option value={20}>20 per page</option>
            <option value={50}>50 per page</option>
          </select>
        </div>

        {adminUsersError && (
          <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-4 py-3">
            {adminUsersError}
          </div>
        )}

        <UsersTable
          users={filteredUsers}
          loading={adminUsersLoading && users.length === 0}
          onUserClick={setSelectedUser}
        />

        <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-gray-600">
          <span>
            Showing {startItem}-{endItem} of {totalItems} users
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={adminUsersLoading || !adminUsersPagination?.has_prev}
              className="px-3 py-1.5 border border-gray-300 rounded-md hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <span className="px-2">
              Page {currentPage} of {totalPages}
            </span>
            <button
              type="button"
              onClick={() => setPage((p) => p + 1)}
              disabled={adminUsersLoading || !adminUsersPagination?.has_next}
              className="px-3 py-1.5 border border-gray-300 rounded-md hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      <UserDetailsModal user={selectedUser} onClose={() => setSelectedUser(null)} />
    </div>
  );
}

export const UsersAdminPage = () => (
  <DashboardLayout>
    <UsersAdminContent />
  </DashboardLayout>
);
