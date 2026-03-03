import type { BillingProduct } from "@/types/billing";

export const PRICING_CATALOG: BillingProduct[] = [
  // ✅ Core Plans (top cards)
  // {
  //   id: "review_lease",
  //   kind: "plan",
  //   name: "Review Lease",
  //   description: "AI-powered lease analysis and review",
  //   isPopular: true,
  //   price: { type: "one_time", amount: 99.99, currency: "USD" },
  //   included: [
  //     "Unlimited lease revisions",
  //     "Advanced AI analysis",
  //     "Issue highlighting",
  //     "Risk assessment",
  //     "Clause analysis",
  //   ],
  //   iconKey: "file_search",
  // },
  // {
  //   id: "draft_lease",
  //   kind: "plan",
  //   name: "Draft Lease",
  //   description: "Custom lease drafting with AI assistance",
  //   isPopular: true,
  //   price: { type: "one_time", amount: 99.99, currency: "USD" },
  //   included: [
  //     "AI-powered drafting",
  //     "Custom templates",
  //     "Clause suggestions",
  //     "Legal compliance",
  //     "Multiple revisions",
  //   ],
  //   iconKey: "edit",
  // },

  // ✅ NEW: Sub-Lease plan
  // {
  //   id: "sub_lease",
  //   kind: "plan",
  //   name: "Sub-Lease",
  //   description: "Create and manage sub-lease workflows",
  //   isPopular: true,
  //   price: { type: "one_time", amount: 99.99, currency: "USD" },
  //   included: [
  //     "Sub-lease wizard (Details → Draft → Signature → Executed)",
  //     "Upload master lease + AI drafting support",
  //     "Consent requirements tracking",
  //     "Export & download documents",
  //     "Manage sub-lease list & status tracking",
  //   ],
  //   iconKey: "shuffle",
  // },

  // ✅ Services (middle row)
  {
    id: "demand_letter",
    kind: "service",
    name: "Demand Letter",
    description: "Legal demand letter creation",
    price: { type: "one_time", amount: 99.99, currency: "USD" },
    included: ["Professional templates", "Legal language", "Custom formatting", "Export to PDF"],
    iconKey: "mail",
  },
  // {
  //   id: "assignment_amendment",
  //   kind: "service",
  //   name: "Assignment and Amendment",
  //   description: "Lease assignment and amendment services",
  //   price: { type: "one_time", amount: 74.99, currency: "USD" },
  //   included: ["Assignment documents", "Amendment drafting", "Tenant transfer", "Document review"],
  //   iconKey: "shuffle",
  // },
  {
    id: "eviction",
    kind: "service",
    name: "Eviction",
    description: "Eviction notice and legal support",
    price: { type: "one_time", amount: 199.99, currency: "USD" },
    included: ["Notice templates", "Guided flow", "Ready documents", "Support guidance"],
    iconKey: "gavel",
  },

  // ✅ Optional Add-ons (bottom section)
  // {
  //   id: "addon_loi",
  //   kind: "addon",
  //   name: "Letter of Intent (LOI)",
  //   description: "Professional LOI generation",
  //   price: { type: "one_time", amount: 9.99, currency: "USD" },
  //   included: ["LOI templates", "Editable sections", "Export-ready"],
  //   iconKey: "file_text",
  // },
  // {
  //   id: "addon_estoppel",
  //   kind: "addon",
  //   name: "Estoppel",
  //   description: "Estoppel certificate processing",
  //   price: { type: "one_time", amount: 9.99, currency: "USD", suffix: "per document" },
  //   included: ["Guided inputs", "Compliance checks", "Export-ready output"],
  //   iconKey: "badge_check",
  // },
  // {
  //   id: "addon_renewal_reminder",
  //   kind: "addon",
  //   name: "Renewal Reminder",
  //   description: "Automated lease renewal notifications",
  //   isPopular: true,
  //   price: { type: "one_time", amount: 4.99, currency: "USD", suffix: "per month (billed once in cart)" },
  //   included: ["Reminder scheduling", "Email notifications", "Dashboard alerts"],
  //   iconKey: "bell",
  // },
  // {
  //   id: "addon_storage",
  //   kind: "addon",
  //   name: "Storage",
  //   description: "Secure document storage and management",
  //   price: { type: "one_time", amount: 19.99, currency: "USD", suffix: "per month (billed once in cart)" },
  //   included: ["Secure storage", "Folder organization", "Easy downloads"],
  //   iconKey: "cloud",
  // },
];

export const getProductById = (id: string) => PRICING_CATALOG.find((p) => p.id === id);
