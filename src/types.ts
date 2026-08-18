export type RiskLevel = 'HIGH' | 'MEDIUM' | 'LOW';

export interface ScoreBreakdown {
  congestion: number;
  accidents: number;
  violations: number;
  obstructions: number;
  pedestrian: number;
  policeReduction: number;
  weather: number;
  events: number;
}

export interface TrafficLocation {
  id: string;
  name: string;
  marathiName?: string;
  zone: 'Central' | 'North' | 'South' | 'East' | 'West' | 'MIHAN Industrial';
  latitude: number;
  longitude: number;
  riskScore: number;
  riskLevel: RiskLevel;
  congestion: number; // 0 - 100
  accidents: number;  // weighted count
  violations: number; // count
  parking: number;    // illegal parking factor
  obstruction: number;// obstruction factor
  obstructions?: number;
  pedestrianDensity: number; // 0 - 100
  pedestrians?: number;
  weatherFactor: number;
  eventFactor: number;
  policeCoverage: number; // officers deployed
  recommendedOfficers: number;
  primaryReasons: string[];
  scoreBreakdown: ScoreBreakdown;
  lastIncidentTime?: string;
  cctvId?: string;
  activeIncidentsCount: number;
  status: 'Optimal' | 'Under-covered' | 'Unmanned' | 'Surplus';
}

export type IncidentType = 
  | 'Accident'
  | 'Road Obstruction'
  | 'Heavy Congestion'
  | 'Illegal Parking'
  | 'Signal Failure'
  | 'Public Event'
  | 'Road Work';

export type IncidentSeverity = 'Critical' | 'High' | 'Medium' | 'Low';

export type IncidentStatus = 'Active' | 'Units Dispatched' | 'Under Control' | 'Resolved' | 'Reported' | 'In Progress';

export interface Incident {
  id: string;
  type: IncidentType;
  locationId: string;
  locationName: string;
  severity: IncidentSeverity;
  timestamp: string;
  status: IncidentStatus;
  description: string;
  assignedOfficers: number;
  reportedBy?: string;
  estimatedClearanceTime?: string;
  photoUrl?: string;
}

export type OfficerRank = 
  | 'Inspector' 
  | 'Sub-Inspector' 
  | 'Head Constable' 
  | 'Traffic Constable' 
  | 'Traffic Warden';

export type OfficerStatus = 'Deployed' | 'Available' | 'On Leave' | 'Emergency Reserve';

export interface Officer {
  id: string;
  badgeNumber: string;
  name: string;
  rank: OfficerRank;
  status: OfficerStatus;
  assignedLocationId?: string;
  assignedLocationName?: string;
  shift: 'Morning (06:00 - 14:00)' | 'Evening (14:00 - 22:00)' | 'Night (22:00 - 06:00)';
  contact: string;
  patrolUnit: string;
  specialization: string;
}

export interface DeploymentRecommendation {
  id: string;
  locationId: string;
  locationName: string;
  zone: string;
  riskScore: number;
  riskLevel: RiskLevel;
  currentOfficers: number;
  recommendedOfficers: number;
  difference: number;
  reason: string;
  status: 'Pending' | 'Accepted' | 'Modified' | 'Rejected';
  modifiedOfficers?: number;
  rejectReason?: string;
  timestamp: string;
}

export interface CCTVFeed {
  id: string;
  cameraId: string;
  name: string;
  locationId: string;
  locationName: string;
  zone: string;
  status: 'Online' | 'Warning' | 'Maintenance';
  vehiclesPerMin: number;
  pedestrianCount: number;
  violationsCount: number;
  congestionLevel: 'HIGH' | 'MEDIUM' | 'LOW';
  activeViolations: string[];
  streamUrl?: string;
  fps: number;
  latitude: number;
  longitude: number;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'danger' | 'warning' | 'info' | 'success';
  timestamp: string;
  locationId?: string;
  read: boolean;
}

export interface ScoringWeights {
  congestion: number;
  accidents: number;
  violations: number;
  obstructions: number;
  pedestrian: number;
  weather: number;
  events: number;
  policeReduction: number;
}

export interface RiskWeightConfig {
  congestionWeight: number;
  accidentWeight: number;
  violationWeight: number;
  obstructionWeight: number;
  pedestrianWeight: number;
}

export interface AuditLog {
  id: string;
  action: string;
  operator: string;
  details: string;
  timestamp: string;
  category: 'deployment' | 'incident' | 'override' | 'simulation' | 'system';
}

export type ActiveTab = 
  | 'dashboard'
  | 'heatmap'
  | 'risk-analysis'
  | 'deployment'
  | 'incidents'
  | 'cctv'
  | 'reports'
  | 'personnel'
  | 'settings'
  | 'citizen-reports';
