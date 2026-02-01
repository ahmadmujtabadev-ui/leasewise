/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useEffect, useMemo, useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/router";

import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import type { RootState } from "@/redux/store";

import LoiIcon from "@/icons/doc-icon.svg";
import leaseIcon from "@/icons/leases.svg";
import uploadLeaseIcon from "@/icons/upload-lease-icon.svg";
import eSignIcon from "@/icons/e-sign.svg";
import BillingIcon from "@/icons/billing.svg";
import StorageIcon from "@/icons/storage.svg";
import SettingIcon from "@/icons/setting.svg";
import LIcon from "@/icons/logout-icon.svg";
import DashboardIcon from "@/icons/dashboard-icon.svg";
import EvictionIcon from "@/icons/law-icon.svg";
import AssignmentIcon from "@/icons/assignment.svg";
import AmmendmentIcon from "@/icons/ammendment-icon.svg";
import LegalIcon from "@/icons/legal.svg";
import EstoppelIcon from "@/icons/estoppel.svg";

import { userLogout } from "../../redux/slices/userSlice";
import { ProtectedRoute } from "../layouts/protectedRoutes";
import { LogoutModal } from "../modals/logoutModel";
import { User, ChevronDown, CreditCard, CheckCircle, Clock, Calendar } from "lucide-react";
import { getLoggedInUserAsync } from "@/services/dashboard/asyncThunk";
import { LoggedInUser } from "@/types/user";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

type NavItem = { name: string; href: string; icon: unknown };

const NAV_TENANT: NavItem[] = [
  { name: "Dashboard", href: "/dashboard/pages/mainpage", icon: DashboardIcon },
  { name: "LOI", href: "/dashboard/pages/start", icon: LoiIcon },
  { name: "Draft Lease", href: "/dashboard/pages/uploadLeaseform", icon: uploadLeaseIcon },
  { name: "Lease Review", href: "/dashboard/pages/leaseReviews", icon: leaseIcon },
  { name: "Assignments", href: "/dashboard/pages/assignments", icon: AssignmentIcon },
  { name: "Ammendments", href: "/dashboard/pages/ammendments", icon: AmmendmentIcon },
  { name: "Legal Notices", href: "/dashboard/pages/legalNotice", icon: LegalIcon },
  { name: "E-Stoppel", href: "/dashboard/pages/estoppel/estoppelpage", icon: EstoppelIcon },
  { name: "Sub-leases", href: "/dashboard/pages/subLease", icon: EstoppelIcon },
  { name: "E-Signature", href: "/dashboard/pages/tenanteSignature", icon: eSignIcon },
  { name: "Billing & Plan", href: "/dashboard/pages/billings", icon: BillingIcon },
  { name: "Storage", href: "/dashboard/pages/tenantStorage", icon: StorageIcon },
];

const NAV_LANDLORD: NavItem[] = [
  { name: "Dashboard", href: "/dashboard/pages/mainpage", icon: DashboardIcon },
  { name: "Letter of Intents", href: "/landlordDashboard/pages/letterofIntent", icon: LoiIcon },
  { name: "Draft LOI", href: "/dashboard/pages/start", icon: LoiIcon },
  { name: "Draft Lease", href: "/dashboard/pages/uploadLeaseform", icon: uploadLeaseIcon },
  { name: "Lease Review", href: "/dashboard/pages/leaseReviews", icon: leaseIcon },
  { name: "Assignments", href: "/dashboard/pages/assignments", icon: AssignmentIcon },
  { name: "Ammendments", href: "/dashboard/pages/ammendments", icon: AmmendmentIcon },
  { name: "Eviction", href: "/dashboard/pages/eviction", icon: EvictionIcon },
  { name: "Sub-leases", href: "/dashboard/pages/subLease", icon: EstoppelIcon },
  { name: "Legal Notices", href: "/dashboard/pages/legalNotice", icon: LegalIcon },
  { name: "E-Stoppel", href: "/dashboard/pages/estoppel/estoppelpage", icon: EstoppelIcon },
  { name: "Billing & Plan", href: "/dashboard/pages/billings", icon: BillingIcon },
  { name: "Storage", href: "/dashboard/pages/tenantStorage", icon: StorageIcon },
];

const USER_MENU = [{ name: "Settings", href: "/dashboard/pages/setting" }];

const REACT_FORWARD_REF = Symbol.for("react.forward_ref");
const REACT_MEMO = Symbol.for("react.memo");

function isReactComponentType(x: unknown): x is React.ElementType {
  if (!x) return false;
  if (typeof x === "function") return true;
  if (typeof x === "object" && (x as any).$$typeof) {
    const t = (x as any).$$typeof;
    return t === REACT_FORWARD_REF || t === REACT_MEMO;
  }
  return false;
}

function SidebarIcon({
  icon,
  active,
  size = 24,
  className,
}: {
  icon: unknown;
  active: boolean;
  size?: number;
  className?: string;
}) {
  if (isReactComponentType(icon)) {
    const Comp = icon as React.ElementType;
    return (
      <span className={className ?? "shrink-0"} style={{ width: size, height: size }}>
        <Comp
          aria-hidden="true"
          className={`w-full h-full overflow-visible ${active ? "text-white" : "text-[#6B7280]"}`}
        />
      </span>
    );
  }

  let src: string | null = null;

  if (typeof icon === "string") src = icon;
  else if (icon && typeof icon === "object") {
    const anyIcon = icon as any;
    if (typeof anyIcon?.default === "string") src = anyIcon.default;
    if (!src && typeof anyIcon?.src === "string") src = anyIcon.src;
    if (!src && typeof anyIcon?.default?.src === "string") src = anyIcon.default.src;
  }

  if (src) {
    return (
      <img
        src={src}
        alt=""
        width={size}
        height={size}
        className={className ?? "h-6 w-6 shrink-0"}
        style={{ filter: active ? "brightness(0) invert(1)" : "none" }}
        draggable={false}
      />
    );
  }

  return <span className={className ?? "h-6 w-6 shrink-0"} aria-hidden="true" />;
}

const UserProfileDropdown: React.FC<{ loggedInUser: LoggedInUser | null }> = ({ loggedInUser }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const formatDate = (dateString?: string) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getInitials = (name?: string) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const totalSpent = loggedInUser?.purchased_plans?.reduce((sum, plan) => sum + (plan.total_spent || 0), 0) || 0;
  const activePlans = loggedInUser?.purchased_plans?.filter((plan) => plan.status === "active") || [];

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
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

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-[380px] bg-white rounded-lg shadow-xl border border-gray-200 overflow-hidden z-50">
          {/* User Info Section */}
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-4 border-b border-gray-200">
            <div className="flex items-start gap-3">
              <div className="h-12 w-12 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-bold text-lg shrink-0">
                {getInitials(loggedInUser?.fullName)}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-base font-semibold text-gray-900 truncate">{loggedInUser?.fullName || "User"}</h3>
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

          {/* Stats Section */}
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

          {/* Plans Section */}
          <div className="max-h-[280px] overflow-y-auto">
            <div className="p-3">
              <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                <CreditCard className="h-3 w-3" />
                Active Plans
              </h4>

              {activePlans.length > 0 ? (
                <div className="space-y-2">
                  {activePlans.map((plan, index) => (
                    <div
                      key={index}
                      className="bg-white border border-gray-200 rounded-lg p-3 hover:border-blue-300 transition-colors"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1 min-w-0">
                          <h5 className="text-sm font-semibold text-gray-900 truncate">{plan.name}</h5>
                          <p className="text-xs text-gray-500 capitalize">{plan.kind}</p>
                        </div>
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800 ml-2">
                          {plan.status}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <span className="text-gray-500">Quantity:</span>
                          <span className="font-semibold text-gray-900 ml-1">{plan.quantity}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Unit Price:</span>
                          <span className="font-semibold text-gray-900 ml-1">${plan.unit_price}</span>
                        </div>
                      </div>

                      <div className="mt-2 pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-1 text-gray-600">
                          <Clock className="h-3 w-3" />
                          <span>{formatDate(plan.last_purchased_at)}</span>
                        </div>
                        <div className="font-semibold text-blue-600">${plan.total_spent.toFixed(2)}</div>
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

            {/* Account Info */}
            <div className="p-3 bg-gray-50 border-t border-gray-200">
              <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
                <span className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  Member since
                </span>
                <span className="font-medium text-gray-900">{formatDate(loggedInUser?.created_at)}</span>
              </div>
              <div className="flex items-center justify-between text-xs text-gray-600">
                <span>Last updated</span>
                <span className="font-medium text-gray-900">{formatDate(loggedInUser?.updated_at)}</span>
              </div>
            </div>
          </div>

          {/* Actions */}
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
};

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const loggedInUser = useAppSelector((s: RootState) => s.dashboard.loggedInUser) as LoggedInUser | null;

  useEffect(() => {
    dispatch(getLoggedInUserAsync());
  }, [dispatch, loggedInUser?.role]);

  const asPath = router.asPath;
  const isActive = (href: string) => asPath === href || asPath.startsWith(href + "/");

  const nav = useMemo<NavItem[]>(() => {
    return loggedInUser?.role === "landlord" ? NAV_LANDLORD : NAV_TENANT;
  }, [loggedInUser?.role]);

  const pageTitle = useMemo(() => {
    const m = nav.find((n) => isActive(n.href));
    return m?.name ?? "Dashboard";
  }, [asPath, nav]);

  const handleLogout = () => setShowLogoutModal(true);
  const confirmLogout = () => {
    dispatch(userLogout());
    setShowLogoutModal(false);
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50 flex">
        <LogoutModal isOpen={showLogoutModal} onConfirm={confirmLogout} onCancel={() => setShowLogoutModal(false)} />

        {/* DESKTOP SIDEBAR */}
        <aside className="hidden md:fixed md:inset-y-0 md:left-0 md:flex md:w-64 md:flex-col bg-[#FAFAFA] border-r border-gray-200">
          {/* Logo */}
          <div className="shrink-0 flex items-center justify-center pt-4 pb-2">
            <Link href="/dashboard/pages/mainpage" className="flex items-center gap-2">
              <div className="px-5 flex justify-center">
                <Image
                  src="/logo.png"
                  alt="Fair"
                  width={220}
                  height={80}
                  priority
                  className="h-[98px] w-auto object-contain"
                />
              </div>
            </Link>
          </div>

          {/* Scrollable menu */}
          <nav className="flex-1 overflow-y-auto px-4 py-3 overscroll-contain sidebar-scroll">
            <div className="space-y-2 pr-1">
              {nav.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`flex items-center gap-8 px-3 py-1 rounded-md text-[14px] transition-colors font-semibold
                      ${active ? "bg-[#2D8EEF] text-white" : "text-[#555555] hover:bg-gray-50"}`}
                  >
                    <SidebarIcon icon={item.icon} active={active} size={22} className="shrink-0 mb-5" />
                    <span className="text-[14px]">{item.name}</span>
                  </Link>
                );
              })}
            </div>
          </nav>

          {/* Bottom sticky actions */}
          <div className="shrink-0 border-t border-gray-200 p-4 bg-[#FAFAFA]">
            <div className="space-y-1">
              {USER_MENU.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className="flex items-center gap-8 text-[#555555] font-semibold px-3 py-2 rounded-md text-[14px] hover:bg-gray-50 transition-colors"
                >
                  <SidebarIcon icon={SettingIcon} active={false} size={22} className="shrink-0 mb-5" />
                  <span>{item.name}</span>
                </Link>
              ))}

              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-8 px-3 py-2 rounded-md font-semibold text-[14px] text-gray-600 hover:bg-gray-50 transition-colors"
              >
                <SidebarIcon icon={LIcon} active={false} size={22} className="shrink-0 mb-5" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </aside>

        {/* MAIN */}
        <div className="flex-1 flex flex-col w-full md:ml-64">
          {/* MOBILE TOP BAR */}
          <div className="sticky top-0 z-40 bg-white border-b px-3 py-2 md:hidden">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  className="h-10 w-10 inline-flex items-center justify-center text-gray-600 hover:bg-gray-100 rounded"
                  onClick={() => setSidebarOpen(true)}
                  aria-label="Open sidebar"
                >
                  ☰
                </button>

                <Link href="/dashboard/pages/mainpage" className="flex items-center">
                  <Image src="/logo.png" alt="Fair" width={160} height={56} priority className="h-12 w-auto object-contain" />
                </Link>
              </div>

              <UserProfileDropdown loggedInUser={loggedInUser} />
            </div>
          </div>

          {/* DESKTOP HEADER */}
          <header className="sticky top-0 z-30 bg-white/90 backdrop-blur shadow-sm hidden md:block">
            <div className="flex items-center justify-between px-5 h-[60px]">
              <h1 className="text-xl font-semibold text-gray-800">{pageTitle}</h1>

              <div className="flex items-center gap-3">
                {/* <button className="relative rounded p-2 text-gray-600 hover:bg-gray-100" aria-label="Notifications">
                  <SidebarIcon icon={SettingIcon} active={false} size={20} className="shrink-0" />
                  <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
                </button> */}

                <UserProfileDropdown loggedInUser={loggedInUser} />
              </div>
            </div>
          </header>

          <main className="flex-1 overflow-y-auto bg-[#FAFAFA] p-3">{children}</main>
        </div>

        {/* MOBILE SIDEBAR */}
        {sidebarOpen && (
          <div className="md:hidden fixed inset-0 z-50">
            <div className="absolute inset-0 bg-black/40" onClick={() => setSidebarOpen(false)} />

            <aside className="absolute left-0 top-0 h-screen w-80 max-w-[85vw] bg-white border-r border-gray-200 flex flex-col">
              <div className="h-20 px-4 border-b border-gray-200 flex items-center justify-between">
                <Link href="/dashboard/pages/mainpage" className="flex items-center" onClick={() => setSidebarOpen(false)}>
                  <Image src="/logo.png" alt="Fair" width={200} height={70} priority className="h-16 w-auto object-contain" />
                </Link>

                <button onClick={() => setSidebarOpen(false)} className="rounded p-2 hover:bg-gray-100" aria-label="Close">
                  ✕
                </button>
              </div>

              <nav className="flex-1 overflow-y-auto p-4 overscroll-contain sidebar-scroll">
                <div className="space-y-3 pr-1">
                  {nav.map((item) => {
                    const active = isActive(item.href);
                    return (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={() => setSidebarOpen(false)}
                        className={`flex items-center gap-3 rounded-md px-3 py-1 text-sm transition-colors ${
                          active ? "bg-[#2D8EEF] text-white font-medium" : "text-gray-600 hover:bg-gray-50"
                        }`}
                      >
                        <SidebarIcon icon={item.icon} active={active} size={22} className="shrink-0 mb-5" />
                        <span>{item.name}</span>
                      </Link>
                    );
                  })}
                </div>

                <div className="mt-6 pt-6 border-t border-gray-200">
                  <div className="space-y-1">
                    {USER_MENU.map((item) => (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={() => setSidebarOpen(false)}
                        className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm text-gray-600 hover:bg-gray-50 transition-colors"
                      >
                        <User className="h-4 w-4 text-gray-500" />
                        <span>{item.name}</span>
                      </Link>
                    ))}

                    <button
                      onClick={() => {
                        setSidebarOpen(false);
                        handleLogout();
                      }}
                      className="w-full flex items-center gap-3 rounded-md px-3 py-2.5 text-sm text-gray-600 hover:bg-gray-50 transition-colors"
                    >
                      <SidebarIcon icon={LIcon} active={false} size={20} className="shrink-0" />
                      <span>Logout</span>
                    </button>
                  </div>
                </div>
              </nav>
            </aside>
          </div>
        )}
      </div>

      <style jsx global>{`
        .sidebar-scroll::-webkit-scrollbar {
          width: 4px;
        }
        .sidebar-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .sidebar-scroll::-webkit-scrollbar-thumb {
          background: #d1d5db;
          border-radius: 2px;
        }
        .sidebar-scroll::-webkit-scrollbar-thumb:hover {
          background: #9ca3af;
        }
      `}</style>
    </ProtectedRoute>
  );
};

export default DashboardLayout;