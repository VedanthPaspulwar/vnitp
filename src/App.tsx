import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { KPIHeader } from './components/KPIHeader';
import { TrafficMap } from './components/Map/TrafficMap';
import { AIDeploymentRecommendations } from './components/AI/AIDeploymentRecommendations';
import { DeploymentPlanner } from './components/Deployment/DeploymentPlanner';
import { BaselineComparison } from './components/Comparison/BaselineComparison';
import { RecentIncidentsTable } from './components/Incidents/RecentIncidentsTable';
import { RiskAnalysisView } from './components/Analytics/RiskAnalysisView';
import { CCTVMonitorView } from './components/CCTV/CCTVMonitorView';
import { IncidentsView } from './components/Incidents/IncidentsView';
import { PersonnelView } from './components/Personnel/PersonnelView';
import { ReportsView } from './components/Reports/ReportsView';
import { SettingsView } from './components/Settings/SettingsView';
import { SimulateIncidentModal } from './components/SimulateIncidentModal';
import { AIAssistantModal } from './components/AI/AIAssistantModal';
import { LocationDetailsModal } from './components/LocationDetailsModal';
import { Footer } from './components/Footer';

import { AuthProvider, useAuth } from './context/AuthContext';
import { LoginPage } from './components/Auth/LoginPage';
import { CitizenReportPage } from './components/Citizen/CitizenReportPage';
import { InspectorNotificationBanner } from './components/Inspector/InspectorNotificationBanner';
import { ApprovedReportDetailModal } from './components/Inspector/ApprovedReportDetailModal';
import { CommissionerReviewPanel } from './components/Commissioner/CommissionerReviewPanel';
import { CitizenReport, generateTrackingId } from './types/citizenReportTypes';

import {
  initialLocations,
  initialIncidents,
  initialOfficers,
  initialCCTVFeeds,
  initialNotifications,
  defaultWeights
} from './data/mockData';
import {
  ActiveTab,
  TrafficLocation,
  Incident,
  Officer,
  CCTVFeed,
  NotificationItem,
  RiskWeightConfig,
  DeploymentRecommendation,
  IncidentType,
  IncidentSeverity
} from './types';
import {
  recalculateRiskScores,
  generateDeploymentRecommendations,
  optimizePoliceAllocation
} from './utils/aiRiskEngine';

export function AppContent() {
  const { user, role, isAuthenticated, isTabAllowed } = useAuth();
  // Navigation & Modal States
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [isSimulateModalOpen, setIsSimulateModalOpen] = useState<boolean>(false);
  const [isAIAssistantOpen, setIsAIAssistantOpen] = useState<boolean>(false);
  const [selectedLocationDetail, setSelectedLocationDetail] = useState<TrafficLocation | null>(null);
  const [mapSelectedLocationId, setMapSelectedLocationId] = useState<string | undefined>(undefined);

  // Core Data States
  const [weights, setWeights] = useState<RiskWeightConfig>(defaultWeights);
  const [locations, setLocations] = useState<TrafficLocation[]>(() =>
    recalculateRiskScores(initialLocations, defaultWeights)
  );
  const [incidents, setIncidents] = useState<Incident[]>(initialIncidents);
  const [officers, setOfficers] = useState<Officer[]>(initialOfficers);
  const [cctvFeeds, setCCTVFeeds] = useState<CCTVFeed[]>(initialCCTVFeeds);
  const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications);
  const [recommendations, setRecommendations] = useState<DeploymentRecommendation[]>(() =>
    generateDeploymentRecommendations(locations)
  );

  const [citizenReports, setCitizenReports] = useState<CitizenReport[]>([]);
  const [commissionerQueue, setCommissionerQueue] = useState<CitizenReport[]>([]);
  const [inspectorNotifications, setInspectorNotifications] = useState<CitizenReport[]>([]);
  const [selectedApprovedReport, setSelectedApprovedReport] = useState<CitizenReport | null>(null);

  // Toast / Banner Alert
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Web Audio Synthesizer for Police Dispatch Chime
  const playAlertChime = useCallback(() => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.1); // A5
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } catch (e) {
      // Audio autoplay policy fallback
    }
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Recalculate recommendations when locations change
  const refreshLocationsAndRecs = (newLocations: TrafficLocation[], currentWeights: RiskWeightConfig = weights) => {
    const updated = recalculateRiskScores(newLocations, currentWeights);
    setLocations(updated);
    setRecommendations(generateDeploymentRecommendations(updated));
  };

  // 1. Simulate Incident Trigger
  const handleTriggerSimulation = (data: {
    locationId: string;
    type: IncidentType;
    severity: IncidentSeverity;
    description: string;
    reportedBy?: string;
    photoUrl?: string;
  }) => {
    const targetLoc = locations.find((l) => l.id === data.locationId);
    if (!targetLoc) return;

    // Create new incident
    const newInc: Incident = {
      id: `inc-${Date.now()}`,
      type: data.type,
      locationId: data.locationId,
      locationName: targetLoc.name,
      severity: data.severity,
      timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }),
      description: data.description,
      status: 'Reported',
      assignedOfficers: 0,
      reportedBy: data.reportedBy,
      photoUrl: data.photoUrl,
    };

    setIncidents((prev) => [newInc, ...prev]);

    // Boost location congestion & obstructions
    const severityBoost = data.severity === 'Critical' ? 25 : data.severity === 'High' ? 18 : data.severity === 'Medium' ? 12 : 6;
    const updatedLocations = locations.map((loc) => {
      if (loc.id === data.locationId) {
        return {
          ...loc,
          congestion: Math.min(100, loc.congestion + severityBoost),
          obstructions: Math.min(100, (loc.obstructions ?? 0) + (data.type === 'Road Obstruction' || data.type === 'Accident' ? 30 : 10)),
          accidents: Math.min(100, loc.accidents + (data.type === 'Accident' ? 25 : 5)),
        };
      }
      return loc;
    });

    refreshLocationsAndRecs(updatedLocations);

    // Create Notification
    const newNotif: NotificationItem = {
      id: `notif-${Date.now()}`,
      title: `⚠️ ${data.severity} Incident: ${data.type}`,
      message: `${targetLoc.name} (${targetLoc.zone} Zone) reported ${data.type}. Risk score surged! AI recommends reinforcing deployment.`,
      type: data.severity === 'Critical' ? 'danger' : 'warning',
      timestamp: 'Just now',
      read: false,
      locationId: targetLoc.id,
    };
    setNotifications((prev) => [newNotif, ...prev]);

    // Audio & Toast
    playAlertChime();
    showToast(`🚨 Incident Broadcasted: ${data.type} at ${targetLoc.name}`);
    setMapSelectedLocationId(targetLoc.id);
  };

  const handleCitizenReportSubmit = (reportData: Omit<CitizenReport, 'id' | 'trackingId' | 'status' | 'assignedInspector' | 'timestamp'>) => {
    const targetLoc = locations.find((l) => l.id === reportData.locationId);
    if (!targetLoc) return;

    // Create report with 'Pending Review' status — goes to Commissioner first
    const newReport: CitizenReport = {
      ...reportData,
      id: `cr-${Date.now()}`,
      trackingId: generateTrackingId(),
      status: 'Pending Review',
      assignedInspector: '',
      timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }),
    };

    // Add to citizen's "My Reports" and Commissioner's review queue
    setCitizenReports(prev => [newReport, ...prev]);
    setCommissionerQueue(prev => [newReport, ...prev]);

    // Notify Commissioner
    playAlertChime();
    showToast(`📋 New citizen report received — awaiting Commissioner review`);
  };

  // Commissioner approves a citizen report → forward to Inspector
  const handleCommissionerApprove = (reportId: string, remarks: string) => {
    const report = commissionerQueue.find(r => r.id === reportId);
    if (!report) return;

    const reviewedAt = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
    const targetLoc = locations.find(l => l.id === report.locationId);

    // Update report status in commissioner queue
    setCommissionerQueue(prev => prev.map(r =>
      r.id === reportId ? {
        ...r,
        status: 'Forwarded to Inspector',
        commissionerReviewedAt: reviewedAt,
        commissionerRemarks: remarks || 'Approved by Commissioner',
        assignedInspector: `Insp. ${targetLoc?.zone || 'Central'} Zone`,
      } : r
    ));

    // Update citizen's report view
    setCitizenReports(prev => prev.map(r =>
      r.id === reportId ? {
        ...r,
        status: 'Forwarded to Inspector',
        commissionerReviewedAt: reviewedAt,
        commissionerRemarks: remarks || 'Approved by Commissioner',
        assignedInspector: `Insp. ${targetLoc?.zone || 'Central'} Zone`,
      } : r
    ));

    // NOW trigger the incident in the system (was previously immediate)
    handleTriggerSimulation({
      locationId: report.locationId,
      type: report.type,
      severity: report.severity,
      description: report.description,
      reportedBy: report.citizenName,
      photoUrl: report.photoUrl,
    });

    // Forward to Inspector notification banner
    const forwardedReport: CitizenReport = {
      ...report,
      status: 'Forwarded to Inspector',
      commissionerReviewedAt: reviewedAt,
      commissionerRemarks: remarks || 'Approved by Commissioner',
      assignedInspector: `Insp. ${targetLoc?.zone || 'Central'} Zone`,
    };
    setInspectorNotifications(prev => [forwardedReport, ...prev]);

    // Notifications
    playAlertChime();
    showToast(`✅ Report ${report.trackingId} approved & forwarded to Traffic Inspector`);
  };

  // Commissioner rejects a citizen report
  const handleCommissionerReject = (reportId: string, reason: string) => {
    const reviewedAt = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });

    // Update commissioner queue
    setCommissionerQueue(prev => prev.map(r =>
      r.id === reportId ? {
        ...r,
        status: 'Commissioner Rejected',
        commissionerReviewedAt: reviewedAt,
        rejectionReason: reason,
      } : r
    ));

    // Update citizen's report view to show rejection
    setCitizenReports(prev => prev.map(r =>
      r.id === reportId ? {
        ...r,
        status: 'Commissioner Rejected',
        commissionerReviewedAt: reviewedAt,
        rejectionReason: reason,
      } : r
    ));

    showToast(`❌ Report rejected — reason logged in audit trail`);
  };

  // 2. Accept Recommendation
  const handleAcceptRecommendation = (recId: string) => {
    const rec = recommendations.find((r) => r.id === recId);
    if (!rec) return;

    // Update location police count
    const updatedLocations = locations.map((l) => {
      if (l.id === rec.locationId) {
        return {
          ...l,
          policeCoverage: rec.recommendedOfficers,
        };
      }
      return l;
    });

    refreshLocationsAndRecs(updatedLocations);

    // Update recommendation status
    setRecommendations((prev) =>
      prev.map((r) => (r.id === recId ? { ...r, status: 'Accepted' } : r))
    );

    showToast(`✓ Recommendation Accepted: ${rec.recommendedOfficers} Officers deployed to ${rec.locationName}`);
  };

  // 3. Modify Recommendation
  const handleModifyRecommendation = (recId: string, count: number) => {
    const rec = recommendations.find((r) => r.id === recId);
    if (!rec) return;

    const updatedLocations = locations.map((l) => {
      if (l.id === rec.locationId) {
        return {
          ...l,
          policeCoverage: count,
        };
      }
      return l;
    });

    refreshLocationsAndRecs(updatedLocations);

    setRecommendations((prev) =>
      prev.map((r) => (r.id === recId ? { ...r, status: 'Accepted', recommendedOfficers: count } : r))
    );

    showToast(`✓ Modified Deployment Applied: ${count} Officers assigned to ${rec.locationName}`);
  };

  // 4. Reject Recommendation
  const handleRejectRecommendation = (recId: string, reason: string) => {
    setRecommendations((prev) =>
      prev.map((r) => (r.id === recId ? { ...r, status: 'Rejected', rejectReason: reason } : r))
    );
    showToast(`✕ Recommendation Rejected: Override reason logged in police audit trail.`);
  };

  // 5. Auto-Optimize Deployment
  const handleAutoOptimizeDeployment = () => {
    const availableForce = officers.filter((o) => o.status === 'Available').length + 30;
    const optimized = optimizePoliceAllocation(locations, availableForce);
    refreshLocationsAndRecs(optimized);
    showToast(`⚡ AI Auto-Allocation Executed: Balanced force deployed across all critical sectors`);
  };

  // 6. Manual Location Police Update
  const handleUpdateLocationPolice = (locationId: string, count: number) => {
    const updatedLocations = locations.map((l) => {
      if (l.id === locationId) {
        return { ...l, policeCoverage: count };
      }
      return l;
    });
    refreshLocationsAndRecs(updatedLocations);
    if (selectedLocationDetail && selectedLocationDetail.id === locationId) {
      setSelectedLocationDetail({ ...selectedLocationDetail, policeCoverage: count });
    }
  };

  // 7. Resolve Incident
  const handleResolveIncident = (incidentId: string) => {
    setIncidents((prev) =>
      prev.map((i) => (i.id === incidentId ? { ...i, status: 'Resolved' } : i))
    );
    showToast(`✓ Incident marked as Resolved`);
  };

  // 8. Assign Officer to Incident
  const handleAssignOfficersToIncident = (incidentId: string) => {
    const inc = incidents.find((i) => i.id === incidentId);
    if (!inc) return;
    setIncidents((prev) =>
      prev.map((i) => (i.id === incidentId ? { ...i, assignedOfficers: i.assignedOfficers + 1, status: 'In Progress' } : i))
    );
    handleUpdateLocationPolice(inc.locationId, (locations.find((l) => l.id === inc.locationId)?.policeCoverage || 0) + 1);
    showToast(`+1 Officer Dispatched to Incident Site`);
  };

  // 9. Reassign Officer
  const handleReassignOfficer = (officerId: string, newLocationId: string) => {
    const newLoc = locations.find((l) => l.id === newLocationId);
    if (!newLoc) return;

    setOfficers((prev) =>
      prev.map((o) =>
        o.id === officerId
          ? {
            ...o,
            assignedLocationId: newLocationId,
            assignedLocationName: newLoc.name,
            status: 'Deployed',
          }
          : o
      )
    );

    showToast(`Officer successfully reassigned to ${newLoc.name}`);
  };

  // 10. Update AI Weights
  const handleUpdateWeights = (newWeights: RiskWeightConfig) => {
    setWeights(newWeights);
    refreshLocationsAndRecs(locations, newWeights);
  };

  const handleResetWeights = () => {
    setWeights(defaultWeights);
    refreshLocationsAndRecs(locations, defaultWeights);
  };

  // Summary Metrics
  const highRiskCount = locations.filter((l) => l.riskLevel === 'HIGH').length;
  const activeIncidentsCount = incidents.filter((i) => i.status !== 'Resolved').length;
  const availableOfficersCount = officers.filter((o) => o.status === 'Available').length + 30;

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  if (role === 'citizen') {
    return (
      <CitizenReportPage
        locations={locations}
        onReportSubmit={handleCitizenReportSubmit}
        myReports={citizenReports}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#0e0f13] text-[#e8e6e3] flex flex-col font-sans selection:bg-amber-600 selection:text-white">
      {role === 'inspector' && (
        <>
          <InspectorNotificationBanner
            reports={inspectorNotifications}
            onDismiss={(id) => setInspectorNotifications(prev => prev.filter(r => r.id !== id))}
            onViewDetails={(id) => {
              const report = inspectorNotifications.find(r => r.id === id);
              if (report) setSelectedApprovedReport(report);
            }}
          />
          <ApprovedReportDetailModal
            report={selectedApprovedReport}
            onClose={() => setSelectedApprovedReport(null)}
            onAcknowledge={(id) => {
              setSelectedApprovedReport(null);
              setInspectorNotifications(prev => prev.filter(r => r.id !== id));
            }}
            onGoToIncidents={(id) => {
              setSelectedApprovedReport(null);
              setInspectorNotifications(prev => prev.filter(r => r.id !== id));
              setActiveTab('incidents');
            }}
          />
        </>
      )}
      {/* Toast Alert Popup */}
      {toastMessage && (
        <div className="fixed top-14 right-4 z-50 bg-[#1c1e28] border border-[#d4a843]/40 text-amber-200 px-3 py-1.5 rounded-lg shadow-2xl text-xs font-semibold flex items-center gap-2 animate-in slide-in-from-top duration-200">
          <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping"></span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Navbar */}
      <Navbar
        notifications={notifications}
        onOpenSimulateModal={() => setIsSimulateModalOpen(true)}
        onOpenAIAssistant={() => setIsAIAssistantOpen(true)}
        onSelectLocation={(locId) => {
          setMapSelectedLocationId(locId);
          const loc = locations.find((l) => l.id === locId);
          if (loc) setSelectedLocationDetail(loc);
        }}
        locations={locations}
        onMarkNotificationRead={(id) =>
          setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
        }
      />

      {/* Main Body Layout: Sidebar + View Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Navigation Sidebar */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          locations={locations}
          incidents={incidents}
          officers={officers}
          highRiskCount={highRiskCount}
          pendingCitizenReports={commissionerQueue.filter(r => r.status === 'Pending Review').length}
        />

        {/* Dynamic Content View Area */}
        <main className="flex-1 p-3 lg:p-4 overflow-y-auto max-w-[1600px] mx-auto w-full">
          {/* Always Render KPI Cards on Top */}
          <KPIHeader
            highRiskCount={highRiskCount}
            activeIncidentsCount={activeIncidentsCount}
            availableOfficers={availableOfficersCount}
            avgResponseTime={12.4}
            highRiskDiff={3}
            incidentsDiff={2}
          />

          {/* TAB: DASHBOARD (Full Command Center Overview) */}
          {activeTab === 'dashboard' && (
            <div className="space-y-3">
              {/* Top Row: Tactical Leaflet Map + AI Recommendations Side-by-Side */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch min-h-[500px]">
                {/* Map (8 Cols) */}
                <div className="lg:col-span-8 h-[500px]">
                  <TrafficMap
                    locations={locations}
                    incidents={incidents}
                    cctvFeeds={cctvFeeds}
                    selectedLocationId={mapSelectedLocationId}
                    onSelectLocation={(locId) => {
                      setMapSelectedLocationId(locId);
                      const loc = locations.find((l) => l.id === locId);
                      if (loc) setSelectedLocationDetail(loc);
                    }}
                    onDeployOfficers={(loc) => {
                      handleUpdateLocationPolice(loc.id, loc.recommendedOfficers);
                      showToast(`Deployed ${loc.recommendedOfficers} officers to ${loc.name}`);
                    }}
                    onViewLocationDetails={(loc) => setSelectedLocationDetail(loc)}
                  />
                </div>

                {/* AI Recommendations Panel (4 Cols) */}
                <div className="lg:col-span-4 h-[500px]">
                  <AIDeploymentRecommendations
                    recommendations={recommendations}
                    locations={locations}
                    onAccept={handleAcceptRecommendation}
                    onModify={handleModifyRecommendation}
                    onReject={handleRejectRecommendation}
                    onSelectLocation={(locId) => {
                      setMapSelectedLocationId(locId);
                      const loc = locations.find((l) => l.id === locId);
                      if (loc) setSelectedLocationDetail(loc);
                    }}
                  />
                </div>
              </div>

              {/* Baseline vs AI Comparison */}
              <BaselineComparison locations={locations} />

              {/* High Risk Ranked Locations + Recent Incidents */}
              <RecentIncidentsTable
                incidents={incidents}
                locations={locations}
                onSelectLocation={(locId) => {
                  setMapSelectedLocationId(locId);
                  const loc = locations.find((l) => l.id === locId);
                  if (loc) setSelectedLocationDetail(loc);
                }}
                onViewLocationDetails={(loc) => setSelectedLocationDetail(loc)}
                onViewAllIncidents={() => setActiveTab('incidents')}
              />
            </div>
          )}

          {/* TAB: RISK HEATMAP */}
          {activeTab === 'heatmap' && (
            <div className="space-y-3">
              <div className="h-[650px]">
                <TrafficMap
                  locations={locations}
                  incidents={incidents}
                  cctvFeeds={cctvFeeds}
                  selectedLocationId={mapSelectedLocationId}
                  onSelectLocation={(locId) => {
                    setMapSelectedLocationId(locId);
                    const loc = locations.find((l) => l.id === locId);
                    if (loc) setSelectedLocationDetail(loc);
                  }}
                  onDeployOfficers={(loc) => handleUpdateLocationPolice(loc.id, loc.recommendedOfficers)}
                  onViewLocationDetails={(loc) => setSelectedLocationDetail(loc)}
                />
              </div>
            </div>
          )}

          {/* TAB: RISK ANALYSIS (Analytics & Charts) */}
          {activeTab === 'risk-analysis' && (
            <RiskAnalysisView locations={locations} incidents={incidents} />
          )}

          {/* TAB: DEPLOYMENT PLANNER */}
          {activeTab === 'deployment' && (
            <DeploymentPlanner
              locations={locations}
              officers={officers}
              onUpdateLocationPolice={handleUpdateLocationPolice}
              onAutoOptimizeDeployment={handleAutoOptimizeDeployment}
              onSelectLocation={(locId) => {
                setMapSelectedLocationId(locId);
                const loc = locations.find((l) => l.id === locId);
                if (loc) setSelectedLocationDetail(loc);
              }}
            />
          )}

          {/* TAB: INCIDENTS */}
          {activeTab === 'incidents' && (
            <IncidentsView
              incidents={incidents}
              locations={locations}
              onOpenSimulateModal={() => setIsSimulateModalOpen(true)}
              onResolveIncident={handleResolveIncident}
              onAssignOfficersToIncident={handleAssignOfficersToIncident}
              onSelectLocation={(locId) => {
                setMapSelectedLocationId(locId);
                const loc = locations.find((l) => l.id === locId);
                if (loc) setSelectedLocationDetail(loc);
              }}
            />
          )}

          {/* TAB: CCTV MONITOR */}
          {activeTab === 'cctv' && (
            <CCTVMonitorView
              cctvFeeds={cctvFeeds}
              onSelectLocation={(locId) => {
                setMapSelectedLocationId(locId);
                const loc = locations.find((l) => l.id === locId);
                if (loc) setSelectedLocationDetail(loc);
              }}
            />
          )}

          {/* TAB: REPORTS */}
          {activeTab === 'reports' && (
            <ReportsView locations={locations} incidents={incidents} officers={officers} />
          )}

          {/* TAB: PERSONNEL */}
          {activeTab === 'personnel' && (
            <PersonnelView
              officers={officers}
              locations={locations}
              onReassignOfficer={handleReassignOfficer}
            />
          )}

          {/* TAB: SETTINGS */}
          {activeTab === 'settings' && (
            <SettingsView
              weights={weights}
              onUpdateWeights={handleUpdateWeights}
              onResetWeights={handleResetWeights}
            />
          )}

          {/* TAB: CITIZEN REPORTS (Commissioner Review) */}
          {activeTab === 'citizen-reports' && (
            <CommissionerReviewPanel
              reports={commissionerQueue}
              onApprove={handleCommissionerApprove}
              onReject={handleCommissionerReject}
            />
          )}

          {/* Footer */}
          <Footer />
        </main>
      </div>

      {/* MODALS */}
      {/* 1. Simulate Incident Modal */}
      <SimulateIncidentModal
        isOpen={isSimulateModalOpen}
        onClose={() => setIsSimulateModalOpen(false)}
        locations={locations}
        onTriggerSimulation={handleTriggerSimulation}
      />

      {/* 2. Traffic AI Assistant Modal */}
      <AIAssistantModal
        isOpen={isAIAssistantOpen}
        onClose={() => setIsAIAssistantOpen(false)}
        locations={locations}
        incidents={incidents}
        officers={officers}
        onSelectLocation={(locId) => {
          setMapSelectedLocationId(locId);
          setIsAIAssistantOpen(false);
        }}
      />

      {/* 3. Location Explainable AI Details Modal */}
      <LocationDetailsModal
        location={selectedLocationDetail}
        onClose={() => setSelectedLocationDetail(null)}
        onUpdatePolice={handleUpdateLocationPolice}
        incidents={incidents}
        cctvFeeds={cctvFeeds}
      />
    </div>
  );
}

export function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
