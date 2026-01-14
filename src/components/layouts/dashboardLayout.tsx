/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useEffect, useMemo, useState } from "react";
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
import { User } from "lucide-react";
import { getLoggedInUserAsync, LoggedInUser } from "@/services/dashboard/asyncThunk";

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
  { name: "E-Signature", href: "/dashboard/pages/tenanteSignature", icon: eSignIcon },
  { name: "Billing & Plan", href: "/dashboard/pages/billings", icon: BillingIcon },
  { name: "Storage", href: "/dashboard/pages/tenantStorage", icon: StorageIcon },
];

const NAV_LANDLORD: NavItem[] = [
  { name: "Dashboard", href: "/dashboard/pages/mainpage", icon: DashboardIcon },
  { name: "Letter of Intents", href: "/landlordDashboard/pages/letterofIntent", icon: LoiIcon },
  { name: "Draft LOI", href: "/dashboard/pages/start", icon: LoiIcon },
  { name: "Draft Lease", href: "/dashboard/pages/uploadLeaseform", icon: uploadLeaseIcon },
  { name: "Lease Review", href: "/dashboard/pages/clauseManagement", icon: leaseIcon },
  { name: "Assignments", href: "/dashboard/pages/assignments", icon: AssignmentIcon },
  { name: "Ammendments", href: "/dashboard/pages/ammendments", icon: AmmendmentIcon },
  { name: "Eviction", href: "/dashboard/pages/eviction", icon: EvictionIcon },
  { name: "Legal Notices", href: "/dashboard/pages/legalNotice", icon: LegalIcon },
  { name: "E-Stoppel", href: "/dashboard/pages/estoppel/estoppelpage", icon: EstoppelIcon },
  { name: "Billing & Plan", href: "/dashboard/pfages/tenantStorage", icon: BillingIcon },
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
  // ✅ SVGR forwardRef/memo/function component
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

  // ✅ URL/string svg fallback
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
                <Image src="/logo.png" alt="Fair" width={220} height={80} priority className="h-[98px] w-auto object-contain" />
              </div>
            </Link>
          </div>

          {/* Scrollable menu */}
          <nav className="flex-1 overflow-y-auto px-4 py-3 no-scrollbar overscroll-contain">
            <div className="space-y-2">
              {nav.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`flex items-center gap-8 px-3  py-1 rounded-md text-[14px] transition-colors font-semibold
                      ${active ? "bg-[#2D8EEF] text-white" : "text-[#555555] hover:bg-gray-50"}`}
                  >
                    <SidebarIcon icon={item.icon} active={active} size={22} className="shrink-0 mb-5"  />
                    <span className="text-[14px] ">{item.name}</span>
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

              <div className="text-sm font-semibold text-gray-800 truncate max-w-[42%]">{pageTitle}</div>
            </div>
          </div>

          {/* DESKTOP HEADER */}
          <header className="sticky top-0 z-30 bg-white/90 backdrop-blur shadow-sm hidden md:block">
            <div className="flex items-center justify-between px-5 h-[60px]">
              <h1 className="text-xl font-semibold text-gray-800">{pageTitle}</h1>

              <div className="flex items-center gap-4">
                <span className="rounded-full text-xs px-2 py-1 bg-gray-100 text-gray-700 capitalize">{loggedInUser?.role}</span>

                <button className="relative rounded p-2 text-gray-600 hover:bg-gray-100" aria-label="Notifications">
                  <SidebarIcon icon={SettingIcon} active={false} size={20} className="shrink-0" />
                  <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
                </button>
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
              <div className="h-20 px-4 border-b flex items-center justify-between">
                <Link href="/dashboard/pages/mainpage" className="flex items-center" onClick={() => setSidebarOpen(false)}>
                  <Image src="/logo.png" alt="Fair" width={200} height={70} priority className="h-16 w-auto object-contain" />
                </Link>

                <button onClick={() => setSidebarOpen(false)} className="rounded p-2 hover:bg-gray-100" aria-label="Close">
                  ✕
                </button>
              </div>

              <nav className="flex-1 overflow-y-auto p-4 no-scrollbar overscroll-contain">
                <div className="space-y-1">
                  {nav.map((item) => {
                    const active = isActive(item.href);
                    return (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={() => setSidebarOpen(false)}
                        className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors ${
                          active ? "bg-[#2D8EEF] text-white font-medium" : "text-gray-600 hover:bg-gray-50"
                        }`}
                      >
                        <SidebarIcon icon={item.icon} active={active} size={22} className="shrink-0" />
                        <span>{item.name}</span>
                      </Link>
                    );
                  })}
                </div>

                <div className="mt-6 pt-6 border-t">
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
    </ProtectedRoute>
  );
};

export default DashboardLayout;




// import React, { ComponentType, useEffect, useMemo, useState } from "react";
// import Image from "next/image";
// import Link from "next/link";
// import { useRouter } from "next/router";
// import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
// import LoiIcon from "@/icons/doc-icon.svg";
// import leaseIcon from "@/icons/leases.svg";
// import uploadLeaseIcon from "@/icons/upload-lease-icon.svg";
// import eSignIcon from "@/icons/e-sign.svg";
// import BillingIcon from "@/icons/billing.svg";
// import StorageIcon from "@/icons/storage.svg";
// import SettingIcon from "@/icons/setting.svg";
// import LIcon from "@/icons/logout-icon.svg";
// import DashboardIcon from "@/icons/dashboard-icon.svg";
// import EvictionIcon from "@/icons/law-icon.svg";
// import AssignmentIcon from "@/icons/assignment.svg";
// import AmmendmentIcon from "@/icons/ammendment-icon.svg";
// import LegalIcon from "@/icons/legal.svg";
// import EstoppelIcon from '@/icons/estoppel.svg'

// import { userLogout } from "../../redux/slices/userSlice";
// import { ProtectedRoute } from "../layouts/protectedRoutes";
// import { LogoutModal } from "../modals/logoutModel";
// import { User } from "lucide-react";
// import { getLoggedInUserAsync, LoggedInUser } from "@/services/dashboard/asyncThunk";
// import { RootState } from "@/redux/store";

// interface DashboardLayoutProps {
//   children: React.ReactNode;
// }

// type IconType = ComponentType<{ className?: string }>;
// type NavItem = { name: string; href: string; icon: unknown };

// const NAV_TENANT: NavItem[] = [
//   { name: "Dashboard", href: "/dashboard/pages/mainpage", icon: DashboardIcon },
//   { name: "LOI", href: "/dashboard/pages/start", icon: LoiIcon },
//   { name: "Draft Lease", href: "/dashboard/pages/uploadLeaseform", icon: uploadLeaseIcon },
//   { name: "Lease Review", href: "/dashboard/pages/leaseReviews", icon: leaseIcon },
//   { name: "Assignments", href: "/dashboard/pages/assignments", icon: AssignmentIcon },
//   { name: "Ammendments", href: "/dashboard/pages/ammendments", icon: AmmendmentIcon },
//   { name: "Legal Notices", href: "/dashboard/pages/legalNotice", icon: LegalIcon },
//   { name: "E-Stoppel", href: "/dashboard/pages/estoppel/estoppelpage", icon: EstoppelIcon },
//   { name: "E-Signature", href: "/dashboard/pages/tenanteSignature", icon: eSignIcon },
//   // { name: "Terminate Lease", href: "/dashboard/pages/terminateLease", icon: terminateLeaseIcon },
//   { name: "Billing & Plan", href: "/dashboard/pages/billings", icon: BillingIcon },
//   // { name: "Eviction", href: "/dashboard/pages/eviction", icon: EvictionIcon },
//   { name: "Storage", href: "/dashboard/pages/tenantStorage", icon: StorageIcon },
// ];

// const NAV_LANDLORD: NavItem[] = [
//   { name: "Dashboard", href: "/dashboard/pages/mainpage", icon: DashboardIcon },
//   { name: "Letter of Intents", href: "/landlordDashboard/pages/letterofIntent", icon: LoiIcon },
//   { name: "Draft LOI", href: "/dashboard/pages/start", icon: LoiIcon },
//   { name: "Draft Lease", href: "/dashboard/pages/uploadLeaseform", icon: uploadLeaseIcon },
//   { name: "Lease Review", href: "/dashboard/pages/clauseManagement", icon: leaseIcon },
//   { name: "Assignments", href: "/dashboard/pages/assignments", icon: AssignmentIcon },
//   { name: "Ammendments", href: "/dashboard/pages/ammendments", icon: AmmendmentIcon },
//   { name: "Eviction", href: "/dashboard/pages/eviction", icon: EvictionIcon },
//   { name: "Legal Notices", href: "/dashboard/pages/legalNotice", icon: LegalIcon },
//   { name: "E-Stoppel", href: "/dashboard/pages/estoppel/estoppelpage", icon: EstoppelIcon },
//   { name: "Billing & Plan", href: "/dashboard/pfages/tenantStorage", icon: BillingIcon },
//   { name: "Storage", href: "/dashboard/pages/tenantStorage", icon: StorageIcon },
// ];

// const USER_MENU = [{ name: "Settings", href: "/dashboard/pages/setting" }];

// function SidebarIcon({
//   icon,
//   active,
//   size = 10,
//   className,
// }: {
//   icon: unknown;
//   active: boolean;
//   size?: number;
//   className?: string;
// }) {
//   if (typeof icon === "string") {
//     return (
//       <Image
//         src={icon}
//         alt=""
//         width={size}
//         height={size}
//         className={className ?? ""}
//         style={{ filter: active ? "brightness(0) invert(1)" : "none" }}
//       />
//     );
//   }
//   const Comp = icon as IconType;
//   return <Comp className={className ?? ""} />;
// }

// export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
//   const router = useRouter();
//   const dispatch = useAppDispatch();

//   const [sidebarOpen, setSidebarOpen] = useState(false);
//   const [showLogoutModal, setShowLogoutModal] = useState(false);

//   const loggedInUser = useAppSelector((s: RootState) => s.dashboard.loggedInUser) as LoggedInUser | null;

//   useEffect(() => {
//     dispatch(getLoggedInUserAsync());
//   }, [dispatch, loggedInUser?.role]);

//   const asPath = router.asPath;
//   const isActive = (href: string) => asPath === href || asPath.startsWith(href + "/");

//   const nav = useMemo<NavItem[]>(() => {
//     return loggedInUser?.role === "landlord" ? NAV_LANDLORD : NAV_TENANT;
//   }, [loggedInUser?.role]);

//   const pageTitle = useMemo(() => {
//     const m = nav.find((n) => isActive(n.href));
//     return m?.name ?? "Dashboard";
//   }, [asPath, nav]);

//   const handleLogout = () => setShowLogoutModal(true);
//   const confirmLogout = () => {
//     dispatch(userLogout());
//     setShowLogoutModal(false);
//   };

//   return (
//     <ProtectedRoute>
//       <div className="min-h-screen bg-gray-50 flex">
//         <LogoutModal isOpen={showLogoutModal} onConfirm={confirmLogout} onCancel={() => setShowLogoutModal(false)} />

//         {/* DESKTOP SIDEBAR */}
//         <aside className="hidden md:flex fixed md:inset-y-0 md:left-0 md:w-64 md:flex-col bg-[#FAFAFA] border-r border-gray-200">
//           <div className="flex items-center justify-center pt-4">
//             <Link href="/dashboard/pages/mainpage" className="flex items-center gap-2">
//               <div className="px-5 flex justify-center">
//                 <Image src="/logo.png" alt="Fair" width={220} height={80} priority className="h-[98px] w-auto object-contain" />
//               </div>
//             </Link>
//           </div>

//           <nav className="flex-1 overflow-y-auto px-4 py-2 border-b">
//             <div className="space-y-2">
//               {nav.map((item) => {
//                 const active = isActive(item.href);
//                 return (
//                   <Link
//                     key={item.name}
//                     href={item.href}
//                     className={`flex items-center gap-3 px-3 py-2 rounded-md text-[14px] transition-colors font-semibold
//                       ${active ? "bg-[#2D8EEF] text-white" : "text-[#555555] hover:bg-gray-50"}`}
//                   >
//                     <SidebarIcon icon={item.icon} active={active} size={34} className="h-9 w-9" />
//                     <span className="text-[14px]">{item.name}</span>
//                   </Link>
//                 );
//               })}
//             </div>

//             <div className="border-t border-[#989898] h-1 mt-6 pt-6">
//               <div className="space-y-1">
//                 {USER_MENU.map((item) => (
//                   <Link
//                     key={item.name}
//                     href={item.href}
//                     className="flex items-center gap-3 text-[#555555] font-semibold px-3 py-2 rounded-md text-[14px] hover:bg-gray-50 transition-colors"
//                   >
//                     <SidebarIcon icon={SettingIcon} active={false} size={34} className="h-9 w-9" />
//                     <span>{item.name}</span>
//                   </Link>
//                 ))}

//                 <button
//                   onClick={handleLogout}
//                   className="flex w-full items-center gap-3 px-3 py-2 rounded-md font-semibold text-[14px] text-gray-600 hover:bg-gray-50 transition-colors"
//                 >
//                   <SidebarIcon icon={LIcon} active={false} size={34} className="h-9 w-9" />
//                   <span>Logout</span>
//                 </button>
//               </div>
//             </div>
//           </nav>
//         </aside>

//         {/* MAIN */}
//         <div className="flex-1 flex flex-col w-full md:ml-64">
//           {/* MOBILE TOP BAR (bigger logo) */}
//           <div className="sticky top-0 z-40 bg-white border-b px-3 py-2 md:hidden">
//             <div className="flex items-center justify-between">
//               <div className="flex items-center gap-3 min-w-0">
//                 <button
//                   className="h-10 w-10 inline-flex items-center justify-center text-gray-600 hover:bg-gray-100 rounded"
//                   onClick={() => setSidebarOpen(true)}
//                   aria-label="Open sidebar"
//                 >
//                   ☰
//                 </button>

//                 <Link href="/dashboard/pages/mainpage" className="flex items-center">
//                   <Image
//                     src="/logo.png"
//                     alt="Fair"
//                     width={160}
//                     height={56}
//                     priority
//                     className="h-12 w-auto object-contain"
//                   />
//                 </Link>
//               </div>

//               <div className="text-sm font-semibold text-gray-800 truncate max-w-[42%]">{pageTitle}</div>
//             </div>
//           </div>

//           {/* DESKTOP HEADER */}
//           <header className="sticky top-0 z-30 bg-white/90 backdrop-blur shadow-sm hidden md:block">
//             <div className="flex items-center justify-between px-5 h-[60px]">
//               <h1 className="text-xl font-semibold text-gray-800">{pageTitle}</h1>

//               <div className="flex items-center gap-4">
//                 <span className="rounded-full text-xs px-2 py-1 bg-gray-100 text-gray-700 capitalize">{loggedInUser?.role}</span>
//                 <button className="relative rounded p-2 text-gray-600 hover:bg-gray-100" aria-label="Notifications">
//                   <SidebarIcon icon={SettingIcon} active={false} size={20} className="h-5 w-5" />
//                   <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
//                 </button>
//               </div>
//             </div>
//           </header>

//           <main className="flex-1 overflow-y-auto bg-[#FAFAFA] p-3">{children}</main>
//         </div>

//         {/* MOBILE SIDEBAR */}
//         {sidebarOpen && (
//           <div className="md:hidden fixed inset-0 z-50">
//             {/* Backdrop */}
//             <div className="absolute inset-0 bg-black/40" onClick={() => setSidebarOpen(false)} />

//             {/* Drawer */}
//             <aside className="absolute left-0 top-0 h-screen w-80 max-w-[85vw] bg-white border-r border-gray-200 flex flex-col">
//               {/* Header (fixed height) */}
//               <div className="h-20 px-4 border-b flex items-center justify-between">
//                 <Link href="/dashboard/pages/mainpage" className="flex items-center" onClick={() => setSidebarOpen(false)}>
//                   <Image
//                     src="/logo.png"
//                     alt="Fair"
//                     width={200}
//                     height={70}
//                     priority
//                     className="h-16 w-auto object-contain"
//                   />
//                 </Link>

//                 <button onClick={() => setSidebarOpen(false)} className="rounded p-2 hover:bg-gray-100" aria-label="Close">
//                   ✕
//                 </button>
//               </div>

//               {/* Scrollable content */}
//               <nav className="flex-1 overflow-y-auto p-4">
//                 <div className="space-y-1">
//                   {nav.map((item) => {
//                     const active = isActive(item.href);
//                     return (
//                       <Link
//                         key={item.name}
//                         href={item.href}
//                         onClick={() => setSidebarOpen(false)}
//                         className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors ${active ? "bg-[#4F7EF7] text-white font-medium" : "text-gray-600 hover:bg-gray-50"
//                           }`}
//                       >
//                         {/* bigger icons on mobile drawer */}
//                         <SidebarIcon icon={item.icon} active={active} size={22} />
//                         <span>{item.name}</span>
//                       </Link>
//                     );
//                   })}
//                 </div>

//                 <div className="mt-6 pt-6 border-t">
//                   <div className="space-y-1">
//                     {USER_MENU.map((item) => (
//                       <Link
//                         key={item.name}
//                         href={item.href}
//                         onClick={() => setSidebarOpen(false)}
//                         className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm text-gray-600 hover:bg-gray-50 transition-colors"
//                       >
//                         <User className="h-4 w-4 text-gray-500" />
//                         <span>{item.name}</span>
//                       </Link>
//                     ))}

//                     <button
//                       onClick={() => {
//                         setSidebarOpen(false);
//                         handleLogout();
//                       }}
//                       className="w-full flex items-center gap-3 rounded-md px-3 py-2.5 text-sm text-gray-600 hover:bg-gray-50 transition-colors"
//                     >
//                       <SidebarIcon icon={LIcon} active={false} size={20} className="h-5 w-5" />
//                       <span>Logout</span>
//                     </button>
//                   </div>
//                 </div>
//               </nav>
//             </aside>
//           </div>
//         )}
//       </div>
//     </ProtectedRoute>
//   );
// };

// export default DashboardLayout;
