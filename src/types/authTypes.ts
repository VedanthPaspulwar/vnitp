export type UserRole = 'commissioner' | 'inspector' | 'citizen';

export interface AuthUser {
  id: string;
  username: string;
  displayName: string;
  role: UserRole;
  zone?: string;
  badgeNumber?: string;
}

export interface AuthCredentials {
  username: string;
  password: string;
  role: UserRole;
}

export interface RoleConfig {
  role: UserRole;
  label: string;
  description: string;
  icon: string;
  accentColor: string;
  accentGradient: string;
  allowedTabs: string[];
  permissions: {
    canSimulateIncident: boolean;
    canAcceptReject: boolean;
    canAccessAIAssistant: boolean;
    canModifyDeployment: boolean;
    canManagePersonnel: boolean;
    canViewReports: boolean;
    canReportIncident: boolean;
    canReceiveCitizenReports: boolean;
    canReviewCitizenReports: boolean;
  };
}

export const ROLE_CONFIGS: Record<UserRole, RoleConfig> = {
  commissioner: {
    role: 'commissioner',
    label: 'Commissioner',
    description: 'Full command center access. Manage deployments, accept AI recommendations, and oversee all operations.',
    icon: '🛡️',
    accentColor: '#f59e0b',
    accentGradient: 'linear-gradient(135deg, #f59e0b, #d97706, #b45309)',
    allowedTabs: ['dashboard', 'heatmap', 'risk-analysis', 'deployment', 'incidents', 'cctv', 'reports', 'personnel', 'settings', 'citizen-reports'],
    permissions: {
      canSimulateIncident: true,
      canAcceptReject: true,
      canAccessAIAssistant: true,
      canModifyDeployment: true,
      canManagePersonnel: true,
      canViewReports: true,
      canReportIncident: false,
      canReceiveCitizenReports: false,
      canReviewCitizenReports: true,
    },
  },
  inspector: {
    role: 'inspector',
    label: 'Traffic Inspector',
    description: 'Field operations view. Receive citizen reports, manage incidents, and monitor CCTV feeds.',
    icon: '👮',
    accentColor: '#3b82f6',
    accentGradient: 'linear-gradient(135deg, #3b82f6, #2563eb, #1d4ed8)',
    allowedTabs: ['dashboard', 'incidents', 'cctv', 'personnel'],
    permissions: {
      canSimulateIncident: false,
      canAcceptReject: false,
      canAccessAIAssistant: false,
      canModifyDeployment: false,
      canManagePersonnel: false,
      canViewReports: false,
      canReportIncident: false,
      canReceiveCitizenReports: true,
      canReviewCitizenReports: false,
    },
  },
  citizen: {
    role: 'citizen',
    label: 'Citizen (Naagrik)',
    description: 'Report traffic violations, accidents, and obstructions. Track your complaints in real-time.',
    icon: '🧑‍💻',
    accentColor: '#10b981',
    accentGradient: 'linear-gradient(135deg, #10b981, #059669, #047857)',
    allowedTabs: [],
    permissions: {
      canSimulateIncident: false,
      canAcceptReject: false,
      canAccessAIAssistant: false,
      canModifyDeployment: false,
      canManagePersonnel: false,
      canViewReports: false,
      canReportIncident: true,
      canReceiveCitizenReports: false,
      canReviewCitizenReports: false,
    },
  },
};

// Hardcoded credentials for hackathon demo
export const VALID_CREDENTIALS: AuthCredentials[] = [
  { username: 'commissioner', password: 'nagpur@2024', role: 'commissioner' },
  { username: 'inspector', password: 'traffic@2024', role: 'inspector' },
  { username: 'citizen', password: 'user@2024', role: 'citizen' },
];

export const USER_PROFILES: Record<UserRole, AuthUser> = {
  commissioner: {
    id: 'user-comm-001',
    username: 'commissioner',
    displayName: 'Dr. Ravindra Kadam, IPS',
    role: 'commissioner',
  },
  inspector: {
    id: 'user-insp-001',
    username: 'inspector',
    displayName: 'Insp. Prashant Deshmukh',
    role: 'inspector',
    zone: 'Central',
    badgeNumber: 'NTP-4521',
  },
  citizen: {
    id: 'user-ctz-001',
    username: 'citizen',
    displayName: 'Aarav Sharma',
    role: 'citizen',
  },
};
