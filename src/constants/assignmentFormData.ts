// constants/assignmentFormData.ts
import { AssignmentFormValues } from '@/types/assignments';
import * as Yup from 'yup';

export const BASE_LEASE_OPTIONS = [
    {
        id: 'lease-1',
        title: 'Acme Retail LLC at 123 Main Street Suite 400',
        meta: {
            property: '123 Main Street Suite 400 Downtown',          // ← add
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
            riskFlags: [                                              // ← optional, used in card’s “Risk Flags”
                'Consent clause requires landlord response within 15 business days.',
                'Ensure liability tail includes arrears responsibility.',
            ],
        },
    }, ,
    {
        id: 'lease-2',
        title: 'Cascade Fitness at 220 Harbor Plaza Suite 12',
        meta: {
            term: '2023-01-01 → 2028-12-31',
            rent: '$21,400',
            deposit: '$32,000',
            assignmentClause: 'Assignment requires landlord approval.',
            reminders: ['Verify guarantor standing.', 'Check insurance obligations.'],
            requiresLandlordConsent: true,
        },
    },
    {
        id: 'lease-3',
        title: 'Maple Workspace at 900 Lakeside Blvd Floor 8',
        meta: {
            term: '2021-07-15 → 2026-07-14',
            rent: '$12,750',
            deposit: '$18,000',
            assignmentClause: 'No assignment without consent.',
            reminders: ['Add indemnity language if required.'],
            requiresLandlordConsent: true,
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
        documentUrl: '#', // replace with your preview URL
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
    pdfUrl: '#',               // swap with real URLs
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

const startStepSchema = Yup.object({
    baseLease: Yup.object({
        leaseId: Yup.string().nullable(),
        uploadFile: Yup.mixed().nullable(),
    }).test(
        'leaseOrUpload',
        'Select a base lease or upload a lease',
        (val) => Boolean(val?.leaseId || val?.uploadFile)
    ),
    assignee: Yup.object({
        legalName: Yup.string().required('Required'),
        primaryContact: Yup.string().required('Required'),
        email: Yup.string().email('Invalid email').required('Required'),
        phone: Yup.string().required('Required'),
    }),
    assignmentStructure: Yup.object({
        effectiveDate: Yup.string().required('Required'),
        depositHandling: Yup.mixed<'transfer' | 'topup' | 'return'>().oneOf(['transfer', 'topup', 'return']),
    }),
    requiresLandlordConsent: Yup.boolean().required(),
    landlordConsentRequired: Yup.boolean().required(),
    attachments: Yup.object({
        list: Yup.string().nullable(),
    }),
});

// Minimal schemas for the rest; beef up when steps are designed
const passthrough = Yup.object({});

export const ASSIGNMENT_VALIDATION_SCHEMAS = {
    1: startStepSchema,
    2: passthrough,
    3: passthrough,
    4: passthrough,
    5: passthrough,
};

export const toAssignmentApiPayload = (values: AssignmentFormValues, id?: string) => {
    return {
        id,
        base_lease_id: values.baseLease.leaseId || null,
        assignee_legal_name: values.assignee.legalName,
        assignee_primary_contact: values.assignee.primaryContact,
        assignee_email: values.assignee.email,
        assignee_phone: values.assignee.phone,
        effective_date: values.assignmentStructure.effectiveDate,
        deposit_handling: values.assignmentStructure.depositHandling, // 'transfer' | 'topup' | 'return'
        requires_landlord_consent: values.requiresLandlordConsent,
        landlord_consent_required: values.landlordConsentRequired,
        attachments_list: values.attachments.list,
        // files: values.attachments.files // hook to uploader later
    };
};
