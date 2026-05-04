import LoiIcon from "@/icons/doc-icon.svg";
// import leaseIcon from "@/icons/leases.svg";
// import uploadLeaseIcon from "@/icons/upload-lease-icon.svg";
import BillingIcon from "@/icons/billing.svg";
import StorageIcon from "@/icons/storage.svg";
import DashboardIcon from "@/icons/dashboard-icon.svg";
import EvictionIcon from "@/icons/law-icon.svg";
// import AssignmentIcon from "@/icons/assignment.svg";
// import AmmendmentIcon from "@/icons/ammendment-icon.svg";
import LegalIcon from "@/icons/legal.svg";
import { CircleUserRound } from "lucide-react";
// import EstoppelIcon from "@/icons/estoppel.svg";
// import SubleaseIcon from "@/icons/sublease.svg";
// import ReminderIcon from '@/icons/reminder.svg'

export type NavItem = { name: string; href: string; icon: unknown };

export const NAV_TENANT: NavItem[] = [
  { name: "Dashboard", href: "/dashboard/pages/mainpage", icon: DashboardIcon },
  { name: "LOI", href: "/dashboard/pages/start", icon: LoiIcon },
  // { name: "Draft Lease", href: "/dashboard/pages/uploadLeaseform", icon: uploadLeaseIcon },
  // { name: "Lease Review", href: "/dashboard/pages/leaseReviews", icon: leaseIcon },
  // { name: "Assignments", href: "/dashboard/pages/assignments", icon: AssignmentIcon },
  // { name: "Ammendments", href: "/dashboard/pages/ammendments", icon: AmmendmentIcon },
  { name: "Legal Notices", href: "/dashboard/pages/legalNotice", icon: LegalIcon },
  // { name: "E-Stoppel", href: "/dashboard/pages/estoppel/estoppelpage", icon: EstoppelIcon },
  // { name: "Sub-leases", href: "/dashboard/pages/subLease", icon: SubleaseIcon },
  // // { name: "Renewal Reminder", href: "/dashboard/pages/renewal/RenewalList", icon: ReminderIcon },
  { name: "Billing & Plan", href: "/dashboard/pages/billings", icon: BillingIcon },
  { name: "Storage", href: "/dashboard/pages/tenantStorage", icon: StorageIcon },
];

export const NAV_LANDLORD: NavItem[] = [
  { name: "Dashboard", href: "/dashboard/pages/mainpage", icon: DashboardIcon },
  { name: "Letter of Intents", href: "/landlordDashboard/pages/letterofIntent", icon: LoiIcon },
  { name: "Draft LOI", href: "/dashboard/pages/start", icon: LoiIcon },
  // { name: "Draft Lease", href: "/dashboard/pages/uploadLeaseform", icon: uploadLeaseIcon },
  // { name: "Lease Review", href: "/dashboard/pages/leaseReviews", icon: leaseIcon },
  // { name: "Assignments", href: "/dashboard/pages/assignments", icon: AssignmentIcon },
  // { name: "Ammendments", href: "/dashboard/pages/ammendments", icon: AmmendmentIcon },
  { name: "Eviction", href: "/dashboard/pages/eviction", icon: EvictionIcon },
  // { name: "Sub-leases", href: "/dashboard/pages/subLease", icon: EstoppelIcon },
  { name: "Legal Notices", href: "/dashboard/pages/legalNotice", icon: LegalIcon },
  // { name: "E-Stoppel", href: "/dashboard/pages/estoppel/estoppelpage", icon: EstoppelIcon },
  { name: "Billing & Plan", href: "/dashboard/pages/billings", icon: BillingIcon },
  { name: "Storage", href: "/dashboard/pages/tenantStorage", icon: StorageIcon },
];

export const NAV_ADMIN: NavItem[] = [
  { name: "Dashboard", href: "/dashboard/pages/mainpage", icon: DashboardIcon },
  { name: "Users", href: "/dashboard/pages/users", icon: CircleUserRound },
  { name: "Feedbacks", href: "/dashboard/pages/feedbacks", icon: LegalIcon },
];

export const USER_MENU = [{ name: "Settings", href: "/dashboard/pages/setting" }];
