/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  AssignmentFormValues,
  AssignmentRow,
  AssignmentStatus,
  DepositHandlingOption,
  TimelineEvent,
} from '@/types/assignments';
import * as Yup from 'yup';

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
  { value: 'transfer', label: 'Transfer existing deposit' },
  { value: 'topup', label: 'Top-up required' },
  { value: 'return', label: 'Return to assignor' },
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

  assignmentStructure: { effectiveDate: '', depositHandling: 'transfer' },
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

  // NEW: meta used to compute backend "assignor" boolean
  meta: {
    userRole: '',
  },

  // optional: form-level status if you want it
  status: 'Draft',
};

export const startStepSchema = Yup.object({
  // baseLease: Yup.object({
  //   leaseId: Yup.string().nullable(),
  //   uploadFile: Yup.mixed().nullable(),
  // }).test('leaseOrUpload', 'Select a base lease or upload a lease', (val) =>
  //   Boolean(val?.leaseId || val?.uploadFile)
  // ),
  // assignee: Yup.object({
  //   legalName: Yup.string().required('Required'),
  //   primaryContact: Yup.string().required('Required'),
  //   email: Yup.string().email('Invalid email').required('Required'),
  //   phone: Yup.string().required('Required'),
  // }),
  // assignmentStructure: Yup.object({
  //   effectiveDate: Yup.string().required('Required'),
  //   depositHandling: Yup.mixed<DepositHandlingOption>()
  //     .oneOf(['transfer', 'topup', 'return'])
  //     .required('Required'),
  // }),
  // requiresLandlordConsent: Yup.boolean().required(),
  // landlordConsentRequired: Yup.boolean().required(),
});

const passthrough = Yup.object({});

export const ASSIGNMENT_VALIDATION_SCHEMAS = {
  1: startStepSchema,
  2: passthrough,
  3: passthrough,
  4: passthrough,
  5: passthrough,
};

export const toAssignmentApiPayload = (values: AssignmentFormValues, id?: string) => {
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

  const payload: any = {
    doc_id: id,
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
      name, // always set name
      email: detailsData.email || signerData?.email || '',
      addressLine: detailsData.address_line || signerData?.address_line || '',
      city: detailsData.city || signerData?.city || '',
      state: detailsData.state || signerData?.state || '',
      zipCode: normalizeZipCode(detailsData.zip_code || signerData?.zip_code),
    };

    if (options.useLegalName) {
      // extra field, allowed by [key: string]: any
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

// export const mapAssignmentApiToFormValues = (source: any): AssignmentFormValues => {
//   const assignment = source.assignment || source;
//   const landlordSigner = assignment.signers_details?.landlord;
//   const tenantSigner = assignment.signers_details?.tenant;
//   const assigneeSigner = assignment.signers_details?.assignee;
//   const assignorSigner = assignment.signers_details?.assignor;
//   const leaseData = assignment.Lease_data || {};
//   const assignmentStructure = assignment.assignment_structure || {};
//   const assigneeDetails = assignment.assignee_details || {};
//   const assignorDetails = assignment.assignor_details || {};
//   const landlordDetails = assignment.landlord_details || {};
//   const tenantDetails = assignment.tenant_details || {};

//   let clausesArray: {
//     id: string;
//     title: string;
//     text: string;
//     original: string;
//     status: 'approved' | 'pending';
//   }[] = [];

//   if (Array.isArray(assignment.clauses)) {
//     clausesArray = assignment.clauses.map((c: any) => ({
//       id: (c.id || c.title || '').toLowerCase().replace(/\s+/g, '_'),
//       title: c.title || '',
//       text: c.current_version || c.text || c.clause_details || '',
//       original: c.clause_details || c.original || c.text || '',
//       status:
//         (c.status || '').toLowerCase() === 'approved' ? 'approved' : 'pending',
//     }));
//   } else if (assignment.clauses && typeof assignment.clauses === 'object') {
//     clausesArray = Object.entries(assignment.clauses).map(
//       ([title, value]: [string, any]) => ({
//         id: title.toLowerCase().replace(/\s+/g, '_'),
//         title,
//         text: value?.current_version || value?.clause_details || '',
//         original: value?.clause_details || '',
//         status:
//           (value?.status || '').toLowerCase() === 'approved'
//             ? 'approved'
//             : 'pending',
//       })
//     );
//   }


//   const signersDetails = assignment.signers_details || {};
//   const signers = Object.entries(signersDetails).map(
//     ([id, signer]: [string, any]) => ({
//       id,                 
//       ...signer,         
//       signedAt: signer.assignment_sign_time,
//       sentAt: signer.assignment_deliver_time,
//     })
//   );

//   const noticesAddress =
//     assigneeDetails.address_line && assigneeDetails.city
//       ? `${assigneeDetails.address_line}, ${assigneeDetails.city}, ${assigneeDetails.state || ''} ${assigneeDetails.zip_code || ''}`
//       : assigneeSigner?.address_line
//         ? `${assigneeSigner.address_line}, ${assigneeSigner.city || ''}, ${assigneeSigner.state || ''} ${assigneeSigner.zip_code || ''}`
//         : '';

//   const mappedValues: AssignmentFormValues = {
//     assignmentId: source._id || assignment._id,

//     baseLease: {
//       leaseId: assignment.base_lease_id || '',
//       uploadFile: null,
//     },

//     assignor: {
//       name: assignorDetails.name || assignorSigner?.name || '',
//       email: assignorDetails.email || assignorSigner?.email || '',
//       addressLine: assignorDetails.address_line || '',
//       city: assignorDetails.city || '',
//       state: assignorDetails.state || '',
//       zipCode: assignorDetails.zip_code || '',
//     },

//     assignee: {
//       legalName: assigneeDetails.name || assigneeSigner?.name || '',
//       primaryContact: assigneeDetails.name || assigneeSigner?.name || '',
//       email: assigneeDetails.email || assigneeSigner?.email || '',
//       phone: assigneeDetails.contact_phone || '',
//       addressLine: assigneeDetails.address_line || '',
//       city: assigneeDetails.city || '',
//       state: assigneeDetails.state || '',
//       zipCode: assigneeDetails.zip_code || '',
//     },

//     landlord: {
//       name: landlordDetails.name || landlordSigner?.name || '',
//       email: landlordDetails.email || landlordSigner?.email || '',
//       addressLine: landlordDetails.address_line || '',
//       city: landlordDetails.city || '',
//       state: landlordDetails.state || '',
//       zipCode: landlordDetails.zip_code || '',
//     },

//     tenant: {
//       name: tenantDetails.name || tenantSigner?.name || '',
//       email: tenantDetails.email || tenantSigner?.email || '',
//       addressLine: tenantDetails.address_line || '',
//       city: tenantDetails.city || '',
//       state: tenantDetails.state || '',
//       zipCode: tenantDetails.zip_code || '',
//     },

//     assignmentStructure: {
//       effectiveDate: assignmentStructure.effective_date || '',
//       depositHandling: assignmentStructure.security_deposit_handling || '',
//     },

//     requiresLandlordConsent: assignment.landlord_consent_required ?? true,
//     landlordConsentRequired: assignment.landlord_consent_required ?? true,

//     attachments: {
//       list: Array.isArray(assignment.attachments)
//         ? assignment.attachments.join(', ')
//         : '',
//       files: [],
//     },

//     draftText: '',

//     variables: {
//       noticesAddress,
//     },

//     context: {
//       property: leaseData.property_address || leaseData.Title || '',
//       term: leaseData.Term || '',
//       rent: leaseData.Rent || '',
//       deposit: leaseData.Deposit?.toString() || '',
//       assignmentClause: leaseData.Assignment_Clause || '',
//       reminders: [],
//       riskFlags: [],
//     },

//     clauses: clausesArray,

//     internalReview: {
//       status: clausesArray.length > 0 &&
//         clausesArray.every(c => c.status === 'approved')
//         ? 'approved'
//         : 'in_internal_review',
//       clauses: clausesArray.map(c => ({
//         id: c.id,
//         title: c.title,
//         original: c.original,
//         status: c.status as any,
//       })),
//     },

//     signature: {
//       state: assignment.status === 'Signature' ? 'in_progress' : 'waiting_on_landlord',
//       documentUrl: assignment.file_url || '#',
//       signers: signers as any[],
//     },

//     executed: {
//       pdfUrl: assignment.executed_pdf_url || '#',
//       certificateUrl: assignment.completion_certificate_url || '#',
//       responsibilityTransferDate: assignmentStructure.effective_date || '',
//       noticesUpdated: assignment.notice_addresses_updated ?? false,
//       timeline: [],
//     },

//     meta: {
//       userRole: assignment.assignor ? 'assignor' : 'assignee',
//     },

//     status: assignment.status || 'Draft',
//   };

//   console.log("✅ Final mapped values.clauses:", mappedValues.clauses);
//   return mappedValues;
// };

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
