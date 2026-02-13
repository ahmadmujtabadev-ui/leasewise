/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useMemo, useState } from "react";
import { useRouter } from "next/router";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import type { RootState } from "@/redux/store";
import { ProtectedRoute } from "../layouts/protectedRoutes";
import { LogoutModal } from "../modals/logoutModel";
import { userLogout } from "../../redux/slices/userSlice";
import { LoggedInUser } from "@/types/user";
import { useDashboardBoot } from "@/hooks/useDashboradBoot";
import { NAV_LANDLORD, NAV_TENANT, NavItem } from "../dashboardlayout/nav";
import { DesktopSidebar } from "../dashboardlayout/desktopSidebar";
import { DesktopHeader, MobileTopBar } from "../dashboardlayout/topBars";
import { MobileSidebar } from "../dashboardlayout/mobileSidebar";

export const DashboardLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const loggedInUser = useAppSelector((s: RootState) => s.dashboard.loggedInUser) as LoggedInUser | null;

  useDashboardBoot(dispatch);

  const asPath = router.asPath;
  const isActive = (href: string) => asPath === href || asPath.startsWith(href + "/");

  const nav = useMemo<NavItem[]>(() => {
    return loggedInUser?.role === "landlord" ? NAV_LANDLORD : NAV_TENANT;
  }, [loggedInUser?.role]);

  const pageTitle = useMemo(() => {
    const m = nav.find((n) => isActive(n.href));
    return m?.name ?? "Dashboard";
  }, [asPath, nav]);

  const confirmLogout = () => {
    dispatch(userLogout());
    setShowLogoutModal(false);
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50 flex">
        <LogoutModal
          isOpen={showLogoutModal}
          onConfirm={confirmLogout}
          onCancel={() => setShowLogoutModal(false)}
        />

        <DesktopSidebar nav={nav} isActive={isActive} onLogout={() => setShowLogoutModal(true)} />

        <div className="flex-1 flex flex-col w-full md:ml-64">
          <MobileTopBar onOpenSidebar={() => setSidebarOpen(true)} loggedInUser={loggedInUser} />
          <DesktopHeader title={pageTitle} loggedInUser={loggedInUser} />

          <main className="flex-1 overflow-y-auto bg-[#FAFAFA] p-3">{children}</main>
        </div>

        <MobileSidebar
          open={sidebarOpen}
          nav={nav}
          isActive={isActive}
          onClose={() => setSidebarOpen(false)}
          onLogout={() => setShowLogoutModal(true)}
        />
      </div>

      <style jsx global>{`
  /* Firefox */
  .sidebar-scroll {
    scrollbar-width: thin;
    scrollbar-color: #2D8EEF transparent; /* blue thumb */
  }

  /* Chrome / Edge / Safari */
  .sidebar-scroll::-webkit-scrollbar {
    width: 0.5px;      /* super slim */
    height: 1px;
  }

  .sidebar-scroll::-webkit-scrollbar-track {
    background: transparent;
  }

  .sidebar-scroll::-webkit-scrollbar-thumb {
    background-color: #2D8EEF; /* same blue */
    border-radius: 999px;

    /* makes it look like a thin line (not a fat pill) */
    border: 2px solid transparent;
    background-clip: padding-box;
  }

  .sidebar-scroll::-webkit-scrollbar-thumb:hover {
    background-color: #1d4ed8;
  }
`}</style>


    </ProtectedRoute>
  );
};

export default DashboardLayout;
