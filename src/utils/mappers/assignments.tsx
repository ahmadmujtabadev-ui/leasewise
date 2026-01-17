/* eslint-disable @typescript-eslint/no-explicit-any */
import { AssignmentRow, AssignmentStatus } from '@/types/assignments';

const normalizeStatus = (raw?: string | null): AssignmentStatus => {
  if (!raw) return 'Draft';
  const value = String(raw).toLowerCase().trim();
  
  if (value === 'draft') return 'Draft';
  
  if (value === 'review' || value === 'in internal review' || value === 'in_internal_review' || value === 'internal_review') {
    return 'In Internal Review';
  }
  
  if (value === 'signature' || value === 'signature pending' || value === 'signature_pending' || value === 'pending_signature') {
    return 'Signature Pending';
  }
  
  if (value === 'executed') return 'Executed';
  if (value === 'rejected') return 'Rejected';
  
  return 'Draft';
};

const getSigner = (signers: any, role: string) => {
  if (!signers) return undefined;
  
  if (Array.isArray(signers)) {
    return signers.find((s: any) => s.role === role);
  }
  
  if (typeof signers === 'object') {
    return signers[role];
  }
  
  return undefined;
};

const getAssignee = (a: any) => getSigner(a.signers_details, 'assignee');
const getAssignor = (a: any) => getSigner(a.signers_details, 'assignor');

const getBaseLeaseTitle = (a: any): string => {
  const leaseData = a.Lease_data || a.lease_data;
  if (!leaseData) return '';
  
  return leaseData.Title || leaseData.property_address || '';
};

const getBaseLeaseSub = (a: any): string => {
  const leaseData = a.Lease_data || a.lease_data;
  if (!leaseData) return '';
  
  const leaseTitle = leaseData.Title;
  const leaseId = a.base_lease_id;
  const address = leaseData.property_address;
  
  if (leaseId && leaseTitle) return `Lease #${leaseId} • ${leaseTitle}`;
  if (address) return address;
  if (leaseTitle) return leaseTitle;
  if (leaseId) return `Lease #${leaseId}`;
  
  return '';
};

export const mapAssignmentsToRows = (items: any[]): AssignmentRow[] => {
  if (!Array.isArray(items)) return [];
  
  return items.map((item) => {
    const a = item.assignment || item;
    
    const assignee = getAssignee(a);
    const assignor = getAssignor(a);

    const assigneeName = assignee?.name || assignee?.legal_name || '';
    const assigneeEmail = assignee?.email || '';
    const assignorName = assignor?.name || assignor?.legal_name || '';

    const titleParts: string[] = [];
    if (assignorName) titleParts.push(assignorName);
    if (assigneeName) titleParts.push(assigneeName);

    const fallbackTitle =
      titleParts.length === 2
        ? `${titleParts[0]} → ${titleParts[1]} Assignment`
        : a.title || assigneeName || 'Assignment';

    const assignmentId = a.assignment_id || a._id || a.id || item.id;
    const status = a.status || a.submit_status || 'Draft';

    return {
      id: String(assignmentId),
      title: a.title || fallbackTitle,
      baseLeaseTitle: getBaseLeaseTitle(a),
      baseLeaseSub: getBaseLeaseSub(a),
      assigneeName,
      assigneeEmail,
      status: normalizeStatus(status),
      updatedAt: a.updated_at || a.updatedAt || a.created_at || a.createdAt || new Date().toISOString(),
    };
  });
};