import React, { useState } from 'react';
import { CitizenReport } from '../../types/citizenReportTypes';
import { 
  ShieldCheck, 
  ShieldX, 
  Clock, 
  MapPin, 
  User, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  ChevronDown, 
  ChevronUp,
  Image,
  Send,
  Filter,
  Inbox,
  ArrowRight
} from 'lucide-react';

interface CommissionerReviewPanelProps {
  reports: CitizenReport[];
  onApprove: (reportId: string, remarks: string) => void;
  onReject: (reportId: string, reason: string) => void;
}

type FilterTab = 'pending' | 'approved' | 'rejected' | 'all';

const SEVERITY_CONFIG: Record<string, { color: string; bg: string; border: string }> = {
  'Critical': { color: 'text-red-400', bg: 'bg-red-500/15', border: 'border-red-500/30' },
  'High': { color: 'text-orange-400', bg: 'bg-orange-500/15', border: 'border-orange-500/30' },
  'Medium': { color: 'text-amber-400', bg: 'bg-amber-500/15', border: 'border-amber-500/30' },
  'Low': { color: 'text-slate-400', bg: 'bg-slate-500/15', border: 'border-slate-500/30' },
};

const STATUS_BADGE_CONFIG: Record<string, { color: string; bg: string; icon: React.ReactNode }> = {
  'Pending Review': { color: 'text-amber-300', bg: 'bg-amber-500/15', icon: <Clock size={12} /> },
  'Commissioner Approved': { color: 'text-emerald-300', bg: 'bg-emerald-500/15', icon: <CheckCircle2 size={12} /> },
  'Forwarded to Inspector': { color: 'text-blue-300', bg: 'bg-blue-500/15', icon: <Send size={12} /> },
  'Commissioner Rejected': { color: 'text-red-300', bg: 'bg-red-500/15', icon: <XCircle size={12} /> },
  'Assigned': { color: 'text-blue-300', bg: 'bg-blue-500/15', icon: <Send size={12} /> },
  'In Progress': { color: 'text-cyan-300', bg: 'bg-cyan-500/15', icon: <ArrowRight size={12} /> },
  'Resolved': { color: 'text-slate-400', bg: 'bg-slate-500/15', icon: <CheckCircle2 size={12} /> },
};

export const CommissionerReviewPanel: React.FC<CommissionerReviewPanelProps> = ({
  reports,
  onApprove,
  onReject,
}) => {
  const [filterTab, setFilterTab] = useState<FilterTab>('pending');
  const [expandedReportId, setExpandedReportId] = useState<string | null>(null);
  const [approveRemarks, setApproveRemarks] = useState<Record<string, string>>({});
  const [rejectReasons, setRejectReasons] = useState<Record<string, string>>({});
  const [showRejectInput, setShowRejectInput] = useState<string | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  const pendingReports = reports.filter(r => r.status === 'Pending Review');
  const approvedReports = reports.filter(r => r.status === 'Commissioner Approved' || r.status === 'Forwarded to Inspector' || r.status === 'Assigned' || r.status === 'In Progress');
  const rejectedReports = reports.filter(r => r.status === 'Commissioner Rejected');

  const getFilteredReports = (): CitizenReport[] => {
    switch (filterTab) {
      case 'pending': return pendingReports;
      case 'approved': return approvedReports;
      case 'rejected': return rejectedReports;
      case 'all': return reports;
    }
  };

  const filteredReports = getFilteredReports();

  const handleApprove = (reportId: string) => {
    const remarks = approveRemarks[reportId] || '';
    onApprove(reportId, remarks);
    setApproveRemarks(prev => { const n = { ...prev }; delete n[reportId]; return n; });
    setExpandedReportId(null);
  };

  const handleReject = (reportId: string) => {
    const reason = rejectReasons[reportId] || '';
    if (!reason.trim()) return; // Must provide a reason
    onReject(reportId, reason);
    setRejectReasons(prev => { const n = { ...prev }; delete n[reportId]; return n; });
    setShowRejectInput(null);
    setExpandedReportId(null);
  };

  const toggleExpand = (id: string) => {
    setExpandedReportId(prev => prev === id ? null : id);
    setShowRejectInput(null);
  };

  const filterTabs: { key: FilterTab; label: string; count: number; color: string }[] = [
    { key: 'pending', label: 'Pending Review', count: pendingReports.length, color: 'amber' },
    { key: 'approved', label: 'Approved', count: approvedReports.length, color: 'emerald' },
    { key: 'rejected', label: 'Rejected', count: rejectedReports.length, color: 'red' },
    { key: 'all', label: 'All Reports', count: reports.length, color: 'slate' },
  ];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="bg-[#141825] border border-[#1f2435] rounded-xl p-5 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600"></div>
        
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-500/20 to-amber-700/20 border border-amber-500/20 flex items-center justify-center">
              <Inbox size={22} className="text-amber-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white tracking-wide">Citizen Reports — Commissioner Review</h2>
              <p className="text-xs text-slate-400 mt-0.5">Review, approve, or reject citizen-submitted incident reports before they reach field inspectors</p>
            </div>
          </div>
          {pendingReports.length > 0 && (
            <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 px-3 py-1.5 rounded-full">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
              <span className="text-amber-300 text-xs font-semibold">{pendingReports.length} Awaiting Review</span>
            </div>
          )}
        </div>

        {/* Routing Flow Diagram */}
        <div className="bg-[#0e0f13]/60 rounded-lg p-3 border border-[#1f2435] flex items-center justify-center gap-2 text-xs">
          <span className="flex items-center gap-1.5 bg-emerald-500/10 text-emerald-400 px-2.5 py-1 rounded-full border border-emerald-500/20 font-medium">
            <User size={12} /> Citizen Submits
          </span>
          <ArrowRight size={14} className="text-slate-600" />
          <span className="flex items-center gap-1.5 bg-amber-500/15 text-amber-300 px-2.5 py-1 rounded-full border border-amber-500/25 font-semibold ring-1 ring-amber-500/10">
            <ShieldCheck size={12} /> Commissioner Reviews
          </span>
          <ArrowRight size={14} className="text-slate-600" />
          <span className="flex items-center gap-1.5 bg-blue-500/10 text-blue-400 px-2.5 py-1 rounded-full border border-blue-500/20 font-medium">
            <Send size={12} /> Inspector Receives
          </span>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 flex-wrap">
        {filterTabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setFilterTab(tab.key)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-2 border ${
              filterTab === tab.key
                ? tab.color === 'amber' ? 'bg-amber-500/15 text-amber-300 border-amber-500/30 shadow-lg shadow-amber-500/5'
                : tab.color === 'emerald' ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30 shadow-lg shadow-emerald-500/5'
                : tab.color === 'red' ? 'bg-red-500/15 text-red-300 border-red-500/30 shadow-lg shadow-red-500/5'
                : 'bg-slate-500/15 text-slate-300 border-slate-500/30'
                : 'bg-[#141825] text-slate-400 border-[#1f2435] hover:bg-[#1a1f30] hover:text-slate-300'
            }`}
          >
            <Filter size={12} />
            {tab.label}
            <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
              filterTab === tab.key
                ? tab.color === 'amber' ? 'bg-amber-500/20 text-amber-200'
                : tab.color === 'emerald' ? 'bg-emerald-500/20 text-emerald-200'
                : tab.color === 'red' ? 'bg-red-500/20 text-red-200'
                : 'bg-slate-500/20 text-slate-200'
                : 'bg-slate-700 text-slate-400'
            }`}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Report Cards */}
      {filteredReports.length === 0 ? (
        <div className="bg-[#141825] border border-[#1f2435] rounded-xl p-12 flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 rounded-full bg-slate-800/50 flex items-center justify-center mb-4">
            <Inbox size={28} className="text-slate-600" />
          </div>
          <p className="text-slate-400 font-medium">No reports in this category</p>
          <p className="text-slate-600 text-sm mt-1">
            {filterTab === 'pending' ? 'All citizen reports have been reviewed' : 'No reports match this filter'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredReports.map(report => {
            const sevConfig = SEVERITY_CONFIG[report.severity] || SEVERITY_CONFIG['Low'];
            const statusConfig = STATUS_BADGE_CONFIG[report.status] || STATUS_BADGE_CONFIG['Pending Review'];
            const isExpanded = expandedReportId === report.id;
            const isPending = report.status === 'Pending Review';

            return (
              <div
                key={report.id}
                className={`bg-[#141825] border rounded-xl overflow-hidden transition-all duration-200 ${
                  isPending ? 'border-amber-500/20 hover:border-amber-500/40' : 'border-[#1f2435] hover:border-[#2a3045]'
                }`}
              >
                {/* Card Header */}
                <div
                  className="p-4 cursor-pointer flex items-start gap-4"
                  onClick={() => toggleExpand(report.id)}
                >
                  {/* Photo Thumbnail */}
                  <div className="flex-shrink-0">
                    {report.photoUrl ? (
                      <div 
                        className="w-16 h-16 rounded-lg overflow-hidden border border-slate-700 cursor-pointer hover:ring-2 hover:ring-amber-500/40 transition-all"
                        onClick={(e) => { e.stopPropagation(); setPhotoPreview(report.photoUrl!); }}
                      >
                        <img src={report.photoUrl} alt="Incident" className="w-full h-full object-cover" />
                      </div>
                    ) : (
                      <div className="w-16 h-16 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center">
                        <Image size={20} className="text-slate-600" />
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono text-amber-400/80 bg-amber-500/10 px-1.5 py-0.5 rounded">{report.trackingId}</span>
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded flex items-center gap-1 ${sevConfig.bg} ${sevConfig.color} ${sevConfig.border} border`}>
                          {report.severity}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1 ${statusConfig.bg} ${statusConfig.color}`}>
                          {statusConfig.icon} {report.status}
                        </span>
                        {isExpanded ? <ChevronUp size={14} className="text-slate-500" /> : <ChevronDown size={14} className="text-slate-500" />}
                      </div>
                    </div>

                    <h4 className="text-sm font-semibold text-white mb-1">{report.type}</h4>
                    
                    <div className="flex items-center gap-3 text-xs text-slate-400">
                      <span className="flex items-center gap-1"><MapPin size={11} /> {report.locationName}</span>
                      <span className="text-slate-600">•</span>
                      <span className="flex items-center gap-1"><User size={11} /> {report.citizenName}</span>
                      <span className="text-slate-600">•</span>
                      <span className="flex items-center gap-1"><Clock size={11} /> {report.timestamp}</span>
                    </div>
                  </div>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="border-t border-[#1f2435] p-4 space-y-4 animate-in slide-in-from-top-2 duration-200">
                    {/* Description */}
                    <div>
                      <label className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold mb-1 block">Citizen Description</label>
                      <p className="text-sm text-slate-300 bg-[#0e0f13] rounded-lg p-3 border border-[#1f2435] leading-relaxed">{report.description}</p>
                    </div>

                    {/* Photo Full View */}
                    {report.photoUrl && (
                      <div>
                        <label className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold mb-1 block">Attached Evidence Photo</label>
                        <div 
                          className="max-h-64 rounded-lg overflow-hidden border border-slate-700 cursor-pointer hover:ring-2 hover:ring-amber-500/30 transition-all"
                          onClick={() => setPhotoPreview(report.photoUrl!)}
                        >
                          <img src={report.photoUrl} alt="Incident Evidence" className="w-full object-contain bg-slate-900" />
                        </div>
                      </div>
                    )}

                    {/* Commissioner Remarks (for approved/rejected) */}
                    {report.commissionerRemarks && (
                      <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-lg p-3">
                        <label className="text-[10px] uppercase tracking-wider text-emerald-500/70 font-semibold mb-1 block">Commissioner Remarks</label>
                        <p className="text-sm text-emerald-300">{report.commissionerRemarks}</p>
                        {report.commissionerReviewedAt && (
                          <p className="text-[10px] text-emerald-500/50 mt-1">Reviewed at {report.commissionerReviewedAt}</p>
                        )}
                      </div>
                    )}

                    {report.rejectionReason && (
                      <div className="bg-red-500/5 border border-red-500/20 rounded-lg p-3">
                        <label className="text-[10px] uppercase tracking-wider text-red-500/70 font-semibold mb-1 block">Rejection Reason</label>
                        <p className="text-sm text-red-300">{report.rejectionReason}</p>
                        {report.commissionerReviewedAt && (
                          <p className="text-[10px] text-red-500/50 mt-1">Rejected at {report.commissionerReviewedAt}</p>
                        )}
                      </div>
                    )}

                    {/* Action Buttons (only for pending) */}
                    {isPending && (
                      <div className="space-y-3">
                        {/* Approve Section */}
                        <div className="bg-[#0e0f13] rounded-lg p-3 border border-[#1f2435]">
                          <label className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold mb-2 block">Commissioner Remarks (optional)</label>
                          <textarea
                            value={approveRemarks[report.id] || ''}
                            onChange={(e) => setApproveRemarks(prev => ({ ...prev, [report.id]: e.target.value }))}
                            placeholder="Add remarks before approving (e.g., 'Verified via CCTV, priority dispatch needed')..."
                            rows={2}
                            className="w-full bg-[#1a1f30] border border-[#2a3045] text-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-amber-500/40 focus:ring-1 focus:ring-amber-500/20 transition-all resize-none placeholder:text-slate-600"
                          />
                        </div>

                        <div className="flex gap-3">
                          {/* Approve Button */}
                          <button
                            onClick={() => handleApprove(report.id)}
                            className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white font-bold py-3 rounded-lg shadow-lg shadow-emerald-900/30 transition-all text-sm"
                          >
                            <ShieldCheck size={18} />
                            Approve & Forward to Inspector
                          </button>

                          {/* Reject Button */}
                          {showRejectInput !== report.id ? (
                            <button
                              onClick={(e) => { e.stopPropagation(); setShowRejectInput(report.id); }}
                              className="flex items-center gap-2 bg-[#1a1f30] hover:bg-red-500/10 text-slate-400 hover:text-red-400 font-semibold py-3 px-5 rounded-lg border border-[#2a3045] hover:border-red-500/30 transition-all text-sm"
                            >
                              <ShieldX size={18} />
                              Reject
                            </button>
                          ) : null}
                        </div>

                        {/* Reject Reason Input */}
                        {showRejectInput === report.id && (
                          <div className="bg-red-500/5 border border-red-500/20 rounded-lg p-3 space-y-2 animate-in slide-in-from-top-1 duration-150">
                            <label className="text-[10px] uppercase tracking-wider text-red-400/70 font-semibold block">Rejection Reason (required)</label>
                            <textarea
                              value={rejectReasons[report.id] || ''}
                              onChange={(e) => setRejectReasons(prev => ({ ...prev, [report.id]: e.target.value }))}
                              placeholder="Provide reason for rejection (e.g., 'Duplicate report', 'Insufficient evidence')..."
                              rows={2}
                              className="w-full bg-[#1a1f30] border border-red-500/20 text-slate-200 rounded-lg p-2.5 text-sm outline-none focus:border-red-500/40 focus:ring-1 focus:ring-red-500/20 transition-all resize-none placeholder:text-slate-600"
                            />
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleReject(report.id)}
                                disabled={!(rejectReasons[report.id] || '').trim()}
                                className="flex items-center gap-2 bg-red-600 hover:bg-red-500 text-white font-semibold py-2 px-4 rounded-lg text-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                              >
                                <XCircle size={14} />
                                Confirm Rejection
                              </button>
                              <button
                                onClick={() => setShowRejectInput(null)}
                                className="text-slate-400 hover:text-slate-300 text-sm px-3 py-2 transition-colors"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Photo Preview Modal */}
      {photoPreview && (
        <div 
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-6 cursor-pointer"
          onClick={() => setPhotoPreview(null)}
        >
          <div className="max-w-3xl max-h-[80vh] rounded-xl overflow-hidden border border-slate-700 shadow-2xl">
            <img src={photoPreview} alt="Evidence Full View" className="max-w-full max-h-[80vh] object-contain" />
          </div>
        </div>
      )}
    </div>
  );
};
