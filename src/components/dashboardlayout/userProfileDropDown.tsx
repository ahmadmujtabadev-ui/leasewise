/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import { Calendar, CheckCircle, ChevronDown, Clock, CreditCard } from "lucide-react";
import { LoggedInUser } from "@/types/user";
import { formatDateShort, getInitials } from "@/utils/dashboardlayout/utils";

export function UserProfileDropdown({ loggedInUser }: { loggedInUser: LoggedInUser | null }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) setIsOpen(false);
    };
    if (isOpen) document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [isOpen]);

  const totalSpent =
    loggedInUser?.purchased_plans?.reduce((sum, plan) => sum + (plan.total_spent || 0), 0) || 0;

  const activePlans = loggedInUser?.purchased_plans?.filter((p) => p.status === "active") || [];

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen((v) => !v)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors"
        aria-label="User menu"
      >
        <div className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-semibold text-sm">
          {getInitials(loggedInUser?.fullName)}
        </div>

        <div className="hidden lg:block text-left">
          <div className="text-sm font-semibold text-gray-800 truncate max-w-[120px]">
            {loggedInUser?.fullName || "User"}
          </div>
          <div className="text-xs text-gray-500 capitalize">{loggedInUser?.role || "tenant"}</div>
        </div>

        <ChevronDown className={`h-4 w-4 text-gray-600 transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-[380px] bg-white rounded-lg shadow-xl border border-gray-200 overflow-hidden z-50">
          {/* Header */}
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-4 border-b border-gray-200">
            <div className="flex items-start gap-3">
              <div className="h-12 w-12 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-bold text-lg shrink-0">
                {getInitials(loggedInUser?.fullName)}
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="text-base font-semibold text-gray-900 truncate">
                  {loggedInUser?.fullName || "User"}
                </h3>
                <p className="text-sm text-gray-600 truncate">{loggedInUser?.email || "No email"}</p>

                <div className="flex items-center gap-2 mt-1">
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800 capitalize">
                    {loggedInUser?.role || "tenant"}
                  </span>

                  {loggedInUser?.verified_email && (
                    <span className="inline-flex items-center gap-1 text-xs text-green-600">
                      <CheckCircle className="h-3 w-3" />
                      Verified
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-2 p-3 bg-gray-50 border-b border-gray-200">
            <div className="text-center">
              <div className="text-lg font-bold text-gray-900">{activePlans.length}</div>
              <div className="text-xs text-gray-600">Active Plans</div>
            </div>

            <div className="text-center border-l border-r border-gray-200">
              <div className="text-lg font-bold text-blue-600">${totalSpent.toFixed(2)}</div>
              <div className="text-xs text-gray-600">Total Spent</div>
            </div>

            <div className="text-center">
              <div className="text-lg font-bold text-gray-900">{loggedInUser?.purchases?.length || 0}</div>
              <div className="text-xs text-gray-600">Purchases</div>
            </div>
          </div>

          {/* Plans */}
          <div className="max-h-[280px] overflow-y-auto">
            <div className="p-3">
              <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                <CreditCard className="h-3 w-3" />
                Active Plans
              </h4>

              {activePlans.length ? (
                <div className="space-y-2">
                  {activePlans.map((plan, idx) => (
                    <div key={idx} className="bg-white border border-gray-200 rounded-lg p-3 hover:border-blue-300 transition-colors">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1 min-w-0">
                          <h5 className="text-sm font-semibold text-gray-900 truncate">{plan?.name}</h5>
                          <p className="text-xs text-gray-500 capitalize">{plan?.kind}</p>
                        </div>
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800 ml-2">
                          {plan?.status}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <span className="text-gray-500">Quantity:</span>
                          <span className="font-semibold text-gray-900 ml-1">{plan?.quantity}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Unit Price:</span>
                          <span className="font-semibold text-gray-900 ml-1">${plan?.unit_price}</span>
                        </div>
                      </div>

                      <div className="mt-2 pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-1 text-gray-600">
                          <Clock className="h-3 w-3" />
                          <span>{formatDateShort(plan?.last_purchased_at)}</span>
                        </div>
                        <div className="font-semibold text-blue-600">${plan?.total_spent?.toFixed(2)}</div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6">
                  <CreditCard className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                  <p className="text-sm text-gray-500">No active plans</p>
                  <button
                    onClick={() => {
                      setIsOpen(false);
                      router.push("/dashboard/pages/billings");
                    }}
                    className="mt-2 text-xs text-blue-600 hover:text-blue-700 font-medium"
                  >
                    View Billing
                  </button>
                </div>
              )}
            </div>

            {/* Account footer */}
            <div className="p-3 bg-gray-50 border-t border-gray-200">
              <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
                <span className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  Member since
                </span>
                <span className="font-medium text-gray-900">{formatDateShort(loggedInUser?.created_at)}</span>
              </div>
              <div className="flex items-center justify-between text-xs text-gray-600">
                <span>Last updated</span>
                <span className="font-medium text-gray-900">{formatDateShort(loggedInUser?.updated_at)}</span>
              </div>
            </div>
          </div>

          {/* CTA */}
          <div className="p-2 bg-gray-50 border-t border-gray-200">
            <button
              onClick={() => {
                setIsOpen(false);
                router.push("/dashboard/pages/billings");
              }}
              className="w-full px-3 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
            >
              Manage Plans & Billing
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
