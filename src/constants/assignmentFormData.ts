/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  AssignmentFormValues,
  AssignmentRow,
  AssignmentStatus,
  DepositHandlingOption,
  TimelineEvent,
} from '@/types/assignments';
import { Step } from '@/types/loi';
import * as Yup from 'yup';

const normalize = (v: unknown) => String(v ?? "").toLowerCase().trim();

export const BASE_LEASE_OPTIONS = [
  {
    id: 'lease-1',
    title: 'Acme Retail LLC at 123 Main Street Suite 400',
    meta: {
      property: '123 Main Street Suite 400 Downtown',
      term: '2022-03-01 → 2027-02-27',
      rent: '$8,500',
      deposit: '$15,000',
      assignmentClause: 'Assignment permitted with landlord consent.',
      reminders: ['Consent clause requires landlord response within 15 business days.'],
      requiresLandlordConsent: true,
      riskFlags: ['Verify guarantor standing.'],
    },
  },
];

export const DEPOSIT_HANDLING_OPTIONS = [
  { value: "", label: "Select option..." }, // ✅ selectable (not disabled)
  { value: "transfer", label: "Transfer existing deposit" },
  { value: "topup", label: "Top-up required" },
  { value: "return", label: "Return to assignor" },
] as const;


const DEPOSIT_HANDLING_MAP: Record<DepositHandlingOption, string> = {
  transfer: 'Transfer existing deposit',
  topup: 'Top-up required',
  return: 'Return to assignor',
};

export const ASSIGNMENT_INITIAL_VALUES: AssignmentFormValues = {
  baseLease: { leaseId: '', uploadFile: null },
  assignor: {
    name: '',
    email: '',
    addressLine: '',
    city: '',
    state: '',
    zipCode: '',
  },
  assignee: {
    legalName: '',
    primaryContact: '',
    email: '',
    phone: '',
    addressLine: '',
    city: '',
    state: '',
    zipCode: '',
  },
  landlord: {
    name: '',
    email: '',
    addressLine: '',
    city: '',
    state: '',
    zipCode: '',
  },
  tenant: {
    name: '',
    email: '',
    addressLine: '',
    city: '',
    state: '',
    zipCode: '',
  },
  assignmentStructure: { effectiveDate: "", depositHandling: "" as DepositHandlingOption as any },

  requiresLandlordConsent: true,
  landlordConsentRequired: true,

  attachments: { list: '', files: [] },

  draftText: '',
  variables: { noticesAddress: '' },

  context: {
    property: '',
    term: '',
    rent: '',
    deposit: '',
    assignmentClause: '',
    reminders: [],
    riskFlags: [],
  },

  clauses: [],
  internalReview: {
    status: 'in_internal_review',
    clauses: [],
  },

  signature: {
    state: 'waiting_on_landlord',
    documentUrl: '#',
    signers: [],
  },

  executed: {
    pdfUrl: '#',
    certificateUrl: '#',
    responsibilityTransferDate: '',
    noticesUpdated: false,
    timeline: [] as TimelineEvent[],
  },

  amendmentIncluded: false,
  amendmentDetails: {
    amendmentReason: "",
    other_reason: "",
    effectiveDate: "",
    description: "",
  },

  meta: {
    userRole: '',
  },

  status: 'Draft',
};

export const startStepSchema = Yup.object({
  meta: Yup.object({
    userRole: Yup.mixed<"assignor" | "assignee">()
      .oneOf(["assignor", "assignee"], "Select a role")
      .required("Select a role"),
  }),

  baseLease: Yup.object({
    leaseId: Yup.string().nullable(),
    uploadFile: Yup.mixed<any>().nullable(),
  }).test("leaseOrUpload", "Select a base lease or upload a lease", (val) =>
    Boolean(val?.leaseId || val?.uploadFile)
  ),

  assignor: Yup.object({
    name: Yup.string().trim().required("Assignor name is required"),
    // email: Yup.string().trim().email("Invalid email").required("Assignor email is required"),
  }),

  assignee: Yup.object({
    legalName: Yup.string().trim().required("Assignee legal name is required"),
    // email: Yup.string().trim().email("Invalid email").required("Assignee email is required"),
  }),

  landlord: Yup.object({
    name: Yup.string().trim().when("$requireLandlord", {
      is: true,
      then: (s) => s.required("Landlord name is required"),
      otherwise: (s) => s.notRequired(),
    }),
    email: Yup.string().trim().when("$requireLandlord", {
      is: true,
      // then: (s) => s.email("Invalid email").required("Landlord email is required"),
      otherwise: (s) => s.notRequired(),
    }),
  }),

  tenant: Yup.object({
    name: Yup.string().trim().when("$requireTenant", {
      is: true,
      then: (s) => s.required("Tenant name is required"),
      otherwise: (s) => s.notRequired(),
    }),
    // email: Yup.string().trim().when("$requireTenant", {
    //   is: true,
    //   then: (s) => s.email("Invalid email").required("Tenant email is required"),
    //   otherwise: (s) => s.notRequired(),
    // }),
  }),

  assignmentStructure: Yup.object({
    effectiveDate: Yup.string().required("Effective date is required"),
    depositHandling: Yup.mixed<DepositHandlingOption>()
      .oneOf(["transfer", "topup", "return"], "Select deposit handling")
      .required("Deposit handling is required"),
  }),

  requiresLandlordConsent: Yup.boolean().required(),
  landlordConsentRequired: Yup.boolean().required(),

  amendmentIncluded: Yup.boolean().required(),

  amendmentDetails: Yup.object({
    amendmentReason: Yup.string().when("$amendmentIncluded", {
      is: true,
      then: (s) => s.required("Amendment reason is required"),
      otherwise: (s) => s.notRequired(),
    }),

    effectiveDate: Yup.string().when("$amendmentIncluded", {
      is: true,
      then: (s) => s.required("Amendment effective date is required"),
      otherwise: (s) => s.notRequired(),
    }),

    // other_reason: Yup.string().when(["$amendmentIncluded", "amendmentReason"], {
    //   is: (included: boolean, reason: string) =>
    //     included === true && (reason === "Other" || reason === "Miscellaneous"),
    //   then: (s) => s.required("Other reason is required"),
    //   otherwise: (s) => s.notRequired(),
    // }),

    description: Yup.string().nullable(),
  }),
});

const passthrough = Yup.object({});

export const internalReviewStepSchema = Yup.object({
  internalReview: Yup.object({
    clauses: Yup.array()
      .of(
        Yup.object({
          id: Yup.string().required(),
          title: Yup.string().nullable(),
          status: Yup.string().nullable(),
        })
      )
      .min(1, "Clauses are required for internal review")
      .test(
        "all-clauses-approved",
        "Please approve all clauses before proceeding.",
        (clauses) => {
          if (!clauses || clauses.length === 0) return false;
          return clauses.every((c) => normalize(c?.status) === "approved");
        }
      ),
  }),
});

export const signatureStepSchema = Yup.object({
  signature: Yup.object({
    signers: Yup.array()
      .of(
        Yup.object({
          id: Yup.string().required(),
          email: Yup.string().nullable(),
          status: Yup.string().nullable(),
          signed: Yup.boolean().nullable(),
        })
      )
      .min(1, "At least one signer is required.")
      .test(
        "all-signers-signed",
        "All signers must sign before proceeding.",
        (signers) => {
          if (!signers || signers.length === 0) return false;
          return signers.every(
            (s) => s?.signed === true || normalize(s?.status) === "signed"
          );
        }
      ),
  }),
});

export const ASSIGNMENT_VALIDATION_SCHEMAS = {
  1: startStepSchema,
  2: passthrough,
  3: internalReviewStepSchema,
  4: signatureStepSchema,
  5: passthrough,
};

export const toAssignmentApiPayload = (lastCreatedId: any, values: AssignmentFormValues, id?: string) => {
  const toNumberOrNull = (val: string | number | undefined | null): number | null => {
    if (val === undefined || val === null || val === '') return null;
    const num = typeof val === 'number' ? val : Number(String(val).trim());
    return Number.isNaN(num) ? null : num;
  };

  const attachmentsList = values.attachments.list
    ? values.attachments.list
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    : [];

  const isAssignor = (values.meta?.userRole ?? '') === 'assignor';
 console.log("295 assignmentid at start step",lastCreatedId)
  const payload: any = {
    doc_id: id,
    assignment_id: lastCreatedId,

    status: values.status || 'Draft',

    base_lease_id: values.baseLease.leaseId || null,

    assignee_details: {
      name: values.assignee.legalName || '',
      email: values.assignee.email || '',
      address_line: values.assignee.addressLine || '',
      city: values.assignee.city || '',
      zip_code: toNumberOrNull(values.assignee.zipCode),
      state: values.assignee.state || '',
    },

    assignor_details: {
      name: values.assignor.name || '',
      email: values.assignor.email || '',
      address_line: values.assignor.addressLine || '',
      city: values.assignor.city || '',
      zip_code: toNumberOrNull(values.assignor.zipCode),
      state: values.assignor.state || '',
    },

    landlord_details: values.landlord
      ? {
        name: values.landlord.name || '',
        email: values.landlord.email || '',
        address_line: values.landlord.addressLine || '',
        city: values.landlord.city || '',
        zip_code: toNumberOrNull(values.landlord.zipCode),
        state: values.landlord.state || '',
      }
      : null,

    tenant_details: isAssignor
      ? {
        name: values.assignor.name || '',
        email: values.assignor.email || '',
        address_line: values.assignor.addressLine || '',
        city: values.assignor.city || '',
        zip_code: toNumberOrNull(values.assignor.zipCode),
        state: values.assignor.state || '',
      }
      : {
        name: values.assignee.legalName || '',
        email: values.assignee.email || '',
        address_line: values.assignee.addressLine || '',
        city: values.assignee.city || '',
        zip_code: toNumberOrNull(values.assignee.zipCode),
        state: values.assignee.state || '',
      },


    assignment_structure: {
      effective_date: values.assignmentStructure.effectiveDate,
      security_deposit_handling: DEPOSIT_HANDLING_MAP[values.assignmentStructure.depositHandling],
    },
    "amendment_included": values.amendmentIncluded,
    amendment_details: {
      "amendment_reason": values.amendmentDetails?.amendmentReason,
      "other_reason": values.amendmentDetails?.other_reason,
      "effective_date": values.amendmentDetails?.effectiveDate,
      "description": values.amendmentDetails?.description
    },

    landlord_consent_required: values.landlordConsentRequired,
    attachments: attachmentsList,
    assignor: isAssignor,
  };

  if (values.context.property) {
    payload.Lease_data = {
      Title: values.context.property,
      property_address: values.context.property,
      Term: values.context.term,
      Rent: values.context.rent,
      Deposit: values.context.deposit,
      Assignment_Clause: values.context.assignmentClause,
    };
  }

  if (Array.isArray(values.clauses) && values.clauses.length) {
    payload.clauses = values.clauses.map((cl: any, idx: number) => {
      const reviewClause = values.internalReview?.clauses?.[idx];
      return {
        text: typeof cl === 'string' ? cl : cl.text ?? '',
        status: reviewClause?.status === 'approved',
      };
    });
  }

  return payload;
};

export const mapAssignmentApiToFormValues = (source: any): any => {
  const assignment = source?.assignment || source || {};

  const signersDetails = assignment.signers_details || {};
  const leaseData = assignment.Lease_data || {};
  const assignmentStructure = assignment.assignment_structure || {};

  const landlordSigner = signersDetails.landlord || {};
  const tenantSigner = signersDetails.tenant || {};
  const assigneeSigner = signersDetails.assignee || {};
  const assignorSigner = signersDetails.assignor || {};

  const assigneeDetails = assignment.assignee_details || {};
  const assignorDetails = assignment.assignor_details || {};
  const landlordDetails = assignment.landlord_details || {};
  const tenantDetails = assignment.tenant_details || {};

  const normalizeZipCode = (zipCode: any): string | number => {
    if (zipCode === null || zipCode === undefined) return '';
    if (typeof zipCode === 'number') return zipCode;
    const parsed = parseInt(zipCode);
    return isNaN(parsed) ? zipCode : parsed;
  };

  const mapUserDetails = (
    signerData: any,
    detailsData: any,
    options: { useLegalName?: boolean } = {}
  ): any => {
    const name = detailsData.name || signerData?.name || '';

    const result: any = {
      name,
      email: detailsData.email || signerData?.email || '',
      addressLine: detailsData.address_line || signerData?.address_line || '',
      city: detailsData.city || signerData?.city || '',
      state: detailsData.state || signerData?.state || '',
      zipCode: normalizeZipCode(detailsData.zip_code || signerData?.zip_code),
    };

    if (options.useLegalName) {
      (result as any).legalName = name;
    }

    return result;
  };


  const formatDate = (dateString: any): string => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      return isNaN(date.getTime()) ? dateString : date.toISOString();
    } catch {
      return dateString;
    }
  };

  const buildAddress = (addressLine: string, city: string, state: string, zipCode: any): string => {
    const parts = [
      addressLine,
      city,
      state,
      zipCode?.toString()
    ].filter(Boolean);

    return parts.length > 0 ? parts.join(', ') : '';
  };

  let clausesArray: Array<{
    id: string;
    title: string;
    text: string;
    original: string;
    status: 'approved' | 'pending';
  }> = [];

  if (assignment.clauses) {
    console.log("map from api response", assignment.clauses)

    if (Array.isArray(assignment.clauses)) {
      clausesArray = assignment.clauses.map((clause: any, index: number) => {
        const title = clause.title || `Clause ${index + 1}`;
        const id = clause.id || title.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');

        return {
          id,
          title,
          text: clause.current_version || clause.text || clause.clause_details || '',
          original: clause.clause_details || clause.original || clause.text || '',
          status: (clause.status || '').toLowerCase() === 'approved' ? 'approved' : 'pending',
        };
      });
    } else if (typeof assignment.clauses === 'object') {
      clausesArray = Object.entries(assignment.clauses).map(
        ([title, value]: [string, any]) => {
          const id = title.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');

          return {
            id,
            title,
            text: value?.current_version || value?.clause_details || value?.text || '',
            original: value?.clause_details || value?.original || value?.text || '',
            status: (value?.status || '').toLowerCase() === 'approved' ? 'approved' : 'pending',
          };
        }
      );
    }
  }

  console.log("map from api response", clausesArray)

  const signers = Object.entries(signersDetails).map(
    ([role, signer]: [string, any]) => ({
      id: role,
      role,
      name: signer.name || '',
      email: signer.email || '',
      status: signer.status || 'Pending',
      signed: signer.signed || false,
      signUrl: signer.sign_url || '',
      signType: signer.sign_type || '',
      signedAt: signer.assignment_sign_time || null,
      sentAt: signer.assignment_deliver_time || null,
      generatedAt: signer.assignment_generate_time || null,
      ...signer,
    })
  );

  const noticesAddress = buildAddress(
    assigneeDetails.address_line || assigneeSigner?.address_line || '',
    assigneeDetails.city || assigneeSigner?.city || '',
    assigneeDetails.state || assigneeSigner?.state || '',
    assigneeDetails.zip_code || assigneeSigner?.zip_code
  );

  const mappedValues: AssignmentFormValues = {
    assignmentId: assignment._id || assignment.assignment_id || source._id,
    status: assignment.status || 'Draft',

    baseLease: {
      leaseId: assignment.base_lease_id || '',
      uploadFile: null,
    },

    assignor: {
      ...mapUserDetails(assignorSigner, assignorDetails),
    },

    assignee: {
      ...mapUserDetails(assigneeSigner, assigneeDetails, { useLegalName: true }),
      primaryContact: assigneeDetails.name || assigneeSigner?.name || '',
      phone: assigneeDetails.contact_phone || assigneeSigner?.phone || '',
    },

    landlord: {
      ...mapUserDetails(landlordSigner, landlordDetails),
    },

    tenant: tenantSigner || tenantDetails
      ? {
        ...mapUserDetails(tenantSigner, tenantDetails),
      }
      : undefined,

    assignmentStructure: {
      effectiveDate: formatDate(assignmentStructure.effective_date),
      depositHandling: assignmentStructure.security_deposit_handling || '',
    },

    requiresLandlordConsent: assignment.landlord_consent_required ?? true,
    landlordConsentRequired: assignment.landlord_consent_required ?? true,

    attachments: {
      list: Array.isArray(assignment.attachments)
        ? assignment.attachments.join(', ')
        : assignment.attachments || '',
      files: [],
    },

    draftText: assignment.draft_text || '',

    variables: {
      noticesAddress,
    },

    amendmentIncluded: Boolean(assignment.amendment_included),
    amendmentDetails: {
      amendmentReason: assignment.amendment_details?.amendment_reason || "",
      other_reason: assignment.amendment_details?.other_reason || "",
      effectiveDate: formatDate(assignment.amendment_details?.effective_date),
      description: assignment.amendment_details?.description || "",
    },

    context: {
      property: leaseData.property_address || leaseData.Title || '',
      term: leaseData.Term || '',
      rent: leaseData.Rent?.toString() || '',
      deposit: leaseData.Deposit?.toString() || '',
      assignmentClause: leaseData.Assignment_Clause || '',
      reminders: leaseData.reminders || [],
      riskFlags: leaseData.risk_flags || [],
    },

    clauses: clausesArray,

    internalReview: {
      status: clausesArray.length > 0 && clausesArray.every(c => c.status === 'approved')
        ? 'approved'
        : 'in_internal_review',
      clauses: clausesArray.map(c => ({
        id: c.id,
        title: c.title,
        original: c.original,
        status: c.status,
      })),
    },

    signature: {
      state: assignment.status === 'Signature' ? 'in_progress' : 'waiting_on_landlord',
      documentUrl: assignment.file_url || assignment.template_url || '#',
      signers: signers,
    },

    executed: {
      pdfUrl: assignment.executed_pdf_url || '#',
      certificateUrl: assignment.completion_certificate_url || '#',
      responsibilityTransferDate: formatDate(assignmentStructure.effective_date),
      noticesUpdated: assignment.notice_addresses_updated ?? false,
      timeline: assignment.timeline || [],
    },

    meta: {
      userRole: assignment.assignor === true ? 'assignor' : 'assignee',
    },
  };

  return mappedValues;
};

export const mapAssignmentsToRows = (items: any[]): AssignmentRow[] => {
  const normalizeStatus = (raw?: string | null): AssignmentStatus => {
    if (!raw) return 'Draft';
    const value = String(raw).toLowerCase();
    if (value.includes('review')) return 'In Internal Review';
    if (value.includes('signature') || value === 'signature') return 'Signature Pending';
    if (value === 'executed') return 'Executed';
    if (value === 'rejected') return 'Rejected';
    return 'Draft';
  };

  return items.map((a) => {
    const assignment = a.assignment || a;
    const assigneeSigner = assignment.signers_details?.assignee;
    return {
      id: String(assignment._id || assignment.assignment_id || a.id),
      title: assignment.title || 'Assignment',
      baseLeaseTitle: assignment.Lease_data?.Title || '',
      baseLeaseSub: assignment.Lease_data?.property_address || '',
      assigneeName: assigneeSigner?.name || '',
      assigneeEmail: assigneeSigner?.email || '',
      status: normalizeStatus(assignment.status || assignment.submit_status),
      updatedAt: assignment.updated_at || assignment.created_at || new Date().toISOString(),
    };
  });
};

export const stepTitles: Step[] = [
  { id: 1, title: "Start", subtitle: "Property and party details" },
  { id: 2, title: "Draft", subtitle: "Assignment document" },
  { id: 3, title: "Internal Review", subtitle: "Review clauses" },
  { id: 4, title: "Signature", subtitle: "Collect signatures" },
  { id: 5, title: "Executed", subtitle: "Completed assignment" },
];