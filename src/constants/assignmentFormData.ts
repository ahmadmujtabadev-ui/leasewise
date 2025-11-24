import { AssignmentFormValues, DepositHandlingOption, TimelineEvent } from '@/types/assignments';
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
      assignmentClause:
        'Assignment permitted with landlord consent. Landlord consent may not be unreasonably withheld if assignee has comparable financial strength.',
      reminders: [
        'Consent clause requires landlord response within 15 business days.',
        'Ensure liability tail includes arrears responsibility.',
      ],
      requiresLandlordConsent: true,
      riskFlags: [
        'Consent clause requires landlord response within 15 business days.',
        'Ensure liability tail includes arrears responsibility.',
      ],
    },
  },
  {
    id: 'lease-2',
    title: 'Cascade Fitness at 220 Harbor Plaza Suite 12',
    meta: {
      property: '220 Harbor Plaza Suite 12',
      term: '2023-01-01 → 2028-12-31',
      rent: '$21,400',
      deposit: '$32,000',
      assignmentClause: 'Assignment requires landlord approval.',
      reminders: ['Verify guarantor standing.', 'Check insurance obligations.'],
      requiresLandlordConsent: true,
      riskFlags: ['Verify guarantor standing.', 'Check insurance obligations.'],
    },
  },
  {
    id: 'lease-3',
    title: 'Maple Workspace at 900 Lakeside Blvd Floor 8',
    meta: {
      property: '900 Lakeside Blvd Floor 8',
      term: '2021-07-15 → 2026-07-14',
      rent: '$12,750',
      deposit: '$18,000',
      assignmentClause: 'No assignment without consent.',
      reminders: ['Add indemnity language if required.'],
      requiresLandlordConsent: true,
      riskFlags: ['Add indemnity language if required.'],
    },
  },
];

export const DEPOSIT_HANDLING_OPTIONS = [
  { value: 'transfer', label: 'Transfer existing deposit' },
  { value: 'topup', label: 'Top-up required' },
  { value: 'return', label: 'Return to assigner' },
] as const;

export const ASSIGNMENT_INITIAL_VALUES: AssignmentFormValues = {
  baseLease: { leaseId: '', uploadFile: null },
  assignee: {
    legalName: '',
    primaryContact: '',
    email: '',
    phone: '',
  },
  assignmentStructure: {
    effectiveDate: '',
    depositHandling: 'transfer',
  },
  requiresLandlordConsent: true,
  landlordConsentRequired: true,
  attachments: {
    list: '',
    files: [],
  },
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
  internalReview: {
    status: 'in_internal_review',
    clauses: [
      {
        id: 'c1',
        title: 'Clause # 1',
        dueAt: '2025-09-23T20:48:44Z',
        status: 'approved',
      },
      {
        id: 'c2',
        title: 'Clause # 2',
        dueAt: '2025-09-25T08:48:44Z',
        status: 'pending',
      },
    ],
  },
  signature: {
    state: 'waiting_on_landlord',
    documentUrl: '#',
    signers: [
      {
        id: 's1',
        name: 'Kelly Morgan',
        email: 'kelly@acmeretail.com',
        role: 'assignor',
        status: 'signed',
        signedAt: '2025-09-20T10:00:00Z',
      },
      {
        id: 's2',
        name: 'Jamie Collins',
        email: 'jamie@bluepeaklogistics.com',
        role: 'assignee',
        status: 'pending',
      },
      {
        id: 's3',
        name: 'Priya Patel',
        email: 'landlordlegal@northstar.com',
        role: 'landlord',
        status: 'signed',
        signedAt: '2025-09-21T12:00:00Z',
      },
    ],
  },
  executed: {
    pdfUrl: '#',
    certificateUrl: '#',
    responsibilityTransferDate: '2026-01-01',
    noticesUpdated: true,
    timeline: [
      {
        id: 't5',
        title: 'Assignment.Esign.Executed',
        at: '2025-09-26T17:52:16Z',
        actor: 'System',
        detail: 'Executed via simulation.',
      },
      {
        id: 't4',
        title: 'Assignment.Consent.Sent',
        at: '2025-09-26T17:52:12Z',
        actor: 'You',
        detail: 'Consent package dispatched.',
      },
      {
        id: 't3',
        title: 'Assignment.Review.Completed',
        at: '2025-09-26T17:52:09Z',
        actor: 'You',
      },
      {
        id: 't2',
        title: 'Assignment.Review.Entered',
        at: '2025-09-26T17:52:05Z',
        actor: 'You',
      },
      {
        id: 't1',
        title: 'Assignment.Esign.Executed',
        at: '2025-09-26T00:33:51Z',
        actor: 'System',
        detail: 'Executed via simulation.',
      },
    ],
  },
};

export const startStepSchema = Yup.object({
  baseLease: Yup.object({
    leaseId: Yup.string().nullable(),
    uploadFile: Yup.mixed().nullable(),
  }).test(
    'leaseOrUpload',
    'Select a base lease or upload a lease',
    (val) => Boolean(val?.leaseId || val?.uploadFile),
  ),
  assignee: Yup.object({
    legalName: Yup.string().required('Required'),
    primaryContact: Yup.string().required('Required'),
    email: Yup.string().email('Invalid email').required('Required'),
    phone: Yup.string().required('Required'),
  }),
  assignmentStructure: Yup.object({
    effectiveDate: Yup.string().required('Required'),
    depositHandling: Yup.mixed<DepositHandlingOption>()
      .oneOf(['transfer', 'topup', 'return'])
      .required('Required'),
  }),
  requiresLandlordConsent: Yup.boolean().required(),
  landlordConsentRequired: Yup.boolean().required(),
  attachments: Yup.object({
    list: Yup.string().nullable(),
  }),
});

const passthrough = Yup.object({});

export const ASSIGNMENT_VALIDATION_SCHEMAS = {
  1: startStepSchema,
  2: passthrough,
  3: passthrough,
  4: passthrough,
  5: passthrough,
};

const DEPOSIT_HANDLING_MAP: Record<DepositHandlingOption, string> = {
  transfer: 'Transfer existing deposit',
  topup: 'Top-up required',
  return: 'Return to assigner',
};

const DEPOSIT_LABEL_TO_VALUE: Record<string, DepositHandlingOption> = {
  'Transfer existing deposit': 'transfer',
  'Top-up required': 'topup',
  'Return to assigner': 'return',
};

export const toAssignmentApiPayload = (values: AssignmentFormValues, id?: string) => {
  const attachmentsList = values.attachments.list
    ? values.attachments.list
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  return {
    id,
    base_lease_id: values.baseLease.leaseId || null,
    assignee_details: {
      legal_name: values.assignee.legalName,
      primary_contact: values.assignee.primaryContact,
      contact_email: values.assignee.email,
      contact_phone: values.assignee.phone,
    },
    assignment_structure: {
      effective_date: values.assignmentStructure.effectiveDate,
      security_deposit_handling: DEPOSIT_HANDLING_MAP[values.assignmentStructure.depositHandling],
    },
    requires_landlord_consent: values.requiresLandlordConsent,
    landlord_consent_required: values.landlordConsentRequired,
    attachments: attachmentsList,
  };
};

export const mapAssignmentApiToFormValues = (api: any): AssignmentFormValues => {
  const lease = api.Lease_data || {};
  const structure = api.assignment_structure || {};
  const assignee = api.assignee_details || {};
  const attachments: string[] = api.attachments || [];
  const draftLines: string[] = api.assignment_draft_content || [];
  const timelineRaw: any[] = api.timeline_and_audit || [];

  const draftText =
    draftLines && draftLines.length ? draftLines.join('\n\n') : '';

  const effectiveDateRaw: string = structure.effective_date || '';
  const effectiveDate = effectiveDateRaw.includes('T')
    ? effectiveDateRaw.split('T')[0]
    : effectiveDateRaw;

  const depositHandlingLabel: string = structure.security_deposit_handling || '';
  const depositHandling: DepositHandlingOption =
    DEPOSIT_LABEL_TO_VALUE[depositHandlingLabel] || 'transfer';

  const timeline: TimelineEvent[] = (timelineRaw || []).map((ev, idx) => ({
    id: ev.id || `t-${idx}`,
    title: ev.title || ev.event || '',
    at: ev.at || ev.timestamp || new Date().toISOString(),
    actor: ev.actor || 'System',
    detail: ev.detail || ev.description || undefined,
  }));

  return {
    baseLease: {
      leaseId: api.base_lease_id || '',
      uploadFile: null,
    },
    assignee: {
      legalName: assignee.legal_name || '',
      primaryContact: assignee.primary_contact || '',
      email: assignee.contact_email || '',
      phone: assignee.contact_phone || '',
    },
    assignmentStructure: {
      effectiveDate,
      depositHandling,
    },
    requiresLandlordConsent: !!api.landlord_consent_required,
    landlordConsentRequired: !!api.landlord_consent_required,
    attachments: {
      list: attachments.join(', '),
      files: [],
    },
    draftText,
    variables: {
      noticesAddress: '',
    },
    context: {
      property: lease.property_address || '',
      term: lease.Term || '',
      rent: lease.Rent || '',
      deposit: lease.Deposit || '',
      assignmentClause: lease.Assignment_Clause || '',
      reminders: [],
      riskFlags: [],
    },
    internalReview: {
      status: 'in_internal_review',
      clauses: [],
    },
    signature: {
      state: 'idle',
      signers: [],
      documentUrl: api.file_url || '',
    },
    executed: {
      pdfUrl: api.executed_pdf_url || '',
      certificateUrl: api.completion_certificate_url || '',
      responsibilityTransferDate: '',
      noticesUpdated: !!api.notice_addresses_updated,
      timeline,
    },
  };
};
