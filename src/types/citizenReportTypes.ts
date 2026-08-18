import { IncidentType, IncidentSeverity } from '../types';

export interface CitizenReport {
  id: string;
  trackingId: string;
  locationId: string;
  locationName: string;
  type: IncidentType;
  severity: IncidentSeverity;
  description: string;
  status: ReportStatus;
  assignedZone: string;
  assignedInspector: string;
  timestamp: string;
  citizenName: string;
  photoUrl?: string;
  // Commissioner review fields
  commissionerReviewedAt?: string;
  commissionerRemarks?: string;
  rejectionReason?: string;
}

export type ReportStatus = 
  | 'Submitted' 
  | 'Pending Review' 
  | 'Commissioner Approved' 
  | 'Commissioner Rejected' 
  | 'Forwarded to Inspector' 
  | 'Assigned' 
  | 'In Progress' 
  | 'Resolved';

let reportCounter = 142;

export function generateTrackingId(): string {
  reportCounter++;
  return `NGP-2024-${String(reportCounter).padStart(5, '0')}`;
}
