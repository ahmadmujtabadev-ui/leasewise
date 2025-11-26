import { AssignmentFormValues, AssignmentRow, AssignmentStatus, ClauseStatus, DepositHandlingOption, SignerStatus, TimelineEvent } from '@/types/assignments';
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
  { value: 'return', label: 'Return to assigner' },
] as const;

const DEPOSIT_HANDLING_MAP: Record<DepositHandlingOption, string> = {
  transfer: 'Transfer existing deposit',
  topup: 'Top-up required',
  return: 'Return to assigner',
};

export const ASSIGNMENT_INITIAL_VALUES: AssignmentFormValues = {
  baseLease: { leaseId: '', uploadFile: null },
  assignee: { legalName: '', primaryContact: '', email: '', phone: '' },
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
    timeline: [],
  },
};

export const startStepSchema = Yup.object({
  baseLease: Yup.object({
    leaseId: Yup.string().nullable(),
    uploadFile: Yup.mixed().nullable(),
  }).test('leaseOrUpload', 'Select a base lease or upload a lease', (val) => Boolean(val?.leaseId || val?.uploadFile)),
  assignee: Yup.object({
    legalName: Yup.string().required('Required'),
    primaryContact: Yup.string().required('Required'),
    email: Yup.string().email('Invalid email').required('Required'),
    phone: Yup.string().required('Required'),
  }),
  assignmentStructure: Yup.object({
    effectiveDate: Yup.string().required('Required'),
    depositHandling: Yup.mixed<DepositHandlingOption>().oneOf(['transfer', 'topup', 'return']).required('Required'),
  }),
  requiresLandlordConsent: Yup.boolean().required(),
  landlordConsentRequired: Yup.boolean().required(),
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
  const attachmentsList = values.attachments.list
    ? values.attachments.list.split(',').map(s => s.trim()).filter(Boolean)
    : [];

  const payload: any = {
    doc_id: id,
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

const normalizeDepositHandling = (value?: string): DepositHandlingOption => {
  if (!value) return 'transfer';
  const normalized = value.toLowerCase();
  if (normalized.includes('top') || normalized.includes('topup')) return 'topup';
  if (normalized.includes('return')) return 'return';
  return 'transfer';
};

const normalizeSignerStatus = (value?: string): SignerStatus => {
  const s = (value || '').toLowerCase();
  if (s === 'signed') return 'signed';
  if (s === 'sent') return 'sent';
  return 'pending';
};

const formatDateFromAPI = (dateStr?: string | null): string => {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  } catch {
    return '';
  }
};

export const mapAssignmentApiToFormValues = (source: any): AssignmentFormValues => {
  const assignment = source.assignment || source;
  
  const landlordSigner = assignment.signers_details?.landlord;
  const tenantSigner = assignment.signers_details?.tenant;
  const assigneeSigner = assignment.signers_details?.assignee;
  const assignorSigner = assignment.signers_details?.assignor;

  const leaseData = assignment.Lease_data || {};
  const assignmentStructure = assignment.assignment_structure || {};

  const clausesArray = assignment.clauses 
    ? Object.entries(assignment.clauses).map(([key, value]: [string, any]) => ({
        id: key.toLowerCase().replace(/\s+/g, '_'),
        title: key,
        text: value.current_version || value.clause_details || '',
        status: value.status?.toLowerCase() === 'approved' ? 'approved' : 'pending',
      }))
    : [];

  const signers = [
    landlordSigner && {
      id: 'landlord',
      name: landlordSigner.name || '',
      email: landlordSigner.email || '',
      role: 'landlord' as const,
      status: normalizeSignerStatus(landlordSigner.status),
      signedAt: landlordSigner.assignment_sign_time,
      sentAt: landlordSigner.assignment_deliver_time,
    },
    tenantSigner && {
      id: 'tenant',
      name: tenantSigner.name || '',
      email: tenantSigner.email || '',
      role: 'tenant' as const,
      status: normalizeSignerStatus(tenantSigner.status),
      signedAt: tenantSigner.assignment_sign_time,
      sentAt: tenantSigner.assignment_deliver_time,
    },
    assigneeSigner && {
      id: 'assignee',
      name: assigneeSigner.name || '',
      email: assigneeSigner.email || '',
      role: 'assignee' as const,
      status: normalizeSignerStatus(assigneeSigner.status),
      signedAt: assigneeSigner.assignment_sign_time,
      sentAt: assigneeSigner.assignment_deliver_time,
    },
    assignorSigner && {
      id: 'assignor',
      name: assignorSigner.name || '',
      email: assignorSigner.email || '',
      role: 'assignor' as const,
      status: normalizeSignerStatus(assignorSigner.status),
      signedAt: assignorSigner.assignment_sign_time,
      sentAt: assignorSigner.assignment_deliver_time,
    },
  ].filter(Boolean);

  return {
    baseLease: {
      leaseId: assignment.base_lease_id || '',
      uploadFile: null,
    },
    assignee: {
      legalName: assigneeSigner?.name || '',
      primaryContact: assigneeSigner?.name || '',
      email: assigneeSigner?.email || '',
      phone: '',
    },
    assignmentStructure: {
      effectiveDate: formatDateFromAPI(assignmentStructure.effective_date),
      depositHandling: normalizeDepositHandling(assignmentStructure.security_deposit_handling),
    },
    requiresLandlordConsent: assignment.landlord_consent_required ?? true,
    landlordConsentRequired: assignment.landlord_consent_required ?? true,
    attachments: {
      list: Array.isArray(assignment.attachments) ? assignment.attachments.join(', ') : '',
      files: [],
    },
    draftText: '',
    variables: {
      noticesAddress: assigneeSigner?.address_line 
        ? `${assigneeSigner.address_line}, ${assigneeSigner.city}, ${assigneeSigner.state} ${assigneeSigner.zip_code}`
        : '',
    },
    context: {
      property: leaseData.property_address || leaseData.Title || '',
      term: leaseData.Term || '',
      rent: leaseData.Rent || '',
      deposit: leaseData.Deposit?.toString() || '',
      assignmentClause: leaseData.Assignment_Clause || '',
      reminders: [],
      riskFlags: [],
    },
    clauses: clausesArray.map(c => ({ id: c.id, text: c.text })),
    internalReview: {
      status: clausesArray.every(c => c.status === 'approved') ? 'approved' : 'in_internal_review',
      clauses: clausesArray.map(c => ({
        id: c.id,
        title: c.title,
        status: c.status as ClauseStatus,
      })),
    },
    signature: {
      state: assignment.status === 'Signature' ? 'in_progress' : 'waiting_on_landlord',
      documentUrl: assignment.file_url || '#',
      signers: signers as any[],
    },
    executed: {
      pdfUrl: assignment.executed_pdf_url || '#',
      certificateUrl: assignment.completion_certificate_url || '#',
      responsibilityTransferDate: formatDateFromAPI(assignmentStructure.effective_date),
      noticesUpdated: assignment.notice_addresses_updated ?? false,
      timeline: [],
    },
  };
};

const normalizeStatus = (raw?: string | null): AssignmentStatus => {
  if (!raw) return 'Draft';
  const value = String(raw).toLowerCase();
  if (value.includes('review')) return 'In Internal Review';
  if (value.includes('signature') || value === 'signature') return 'Signature Pending';
  if (value === 'executed') return 'Executed';
  if (value === 'rejected') return 'Rejected';
  return 'Draft';
};

export const mapAssignmentsToRows = (items: any[]): AssignmentRow[] =>
  items.map(a => {
    const assignment = a.assignment || a;
    const assigneeSigner = assignment.signers_details?.assignee;
    const assignorSigner = assignment.signers_details?.assignor;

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