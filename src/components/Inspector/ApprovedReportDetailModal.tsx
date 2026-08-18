import React from 'react';
import { CitizenReport } from '../../types/citizenReportTypes';
import { 
  X, 
  MapPin, 
  Clock, 
  User, 
  ShieldCheck, 
  AlertTriangle, 
  Send, 
  ExternalLink,
  CheckCircle2,
  Image,
  FileText,
  ArrowRight
} from 'lucide-react';

interface ApprovedReportDetailModalProps {
  report: CitizenReport | null;
  onClose: () => void;
  onAcknowledge: (reportId: string) => void;
  onGoToIncidents: (reportId: string) => void;
}

const SEVERITY_COLORS: Record<string, { text: string; bg: string; border: string; glow: string }> = {
  'Critical': { text: 'text-red-400', bg: 'bg-red-500/15', border: 'border-red-500/30', glow: 'shadow-red-500/20' },
  'High': { text: 'text-orange-400', bg: 'bg-orange-500/15', border: 'border-orange-500/30', glow: 'shadow-orange-500/20' },
  'Medium': { text: 'text-amber-400', bg: 'bg-amber-500/15', border: 'border-amber-500/30', glow: 'shadow-amber-500/20' },
  'Low': { text: 'text-slate-400', bg: 'bg-slate-500/15', border: 'border-slate-500/30', glow: 'shadow-slate-500/20' },
};

export const ApprovedReportDetailModal: React.FC<ApprovedReportDetailModalProps> = ({
  report,
  onClose,
  onAcknowledge,
  onGoToIncidents,
}) => {
  if (!report) return null;

  const sev = SEVERITY_COLORS[report.severity] || SEVERITY_COLORS['Low'];

  return (
    <div 
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm"
      onClick={onClose}
    >
      <div 
        className="bg-[#141825] border border-[#1f2435] rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 max-h-[85vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top accent bar */}
        <div className="h-1 bg-gradient-to-r from-blue-500 via-blue-400 to-emerald-500"></div>

        {/* Header */}
        <div className="p-4 pb-3 border-b border-[#1f2435]">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500/20 to-blue-700/20 border border-blue-500/25 flex items-center justify-center shadow-lg shadow-blue-500/10">
                <ShieldCheck size={20} className="text-blue-400" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white tracking-wide">Commissioner Approved Report</h3>
                <p className="text-[10px] text-slate-400 mt-0.5 font-mono">{report.trackingId}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-[#1f2435] transition-all cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>

          {/* Status + Severity Badges */}
          <div className="flex items-center gap-2 mt-3">
            <span className="text-[10px] font-semibold px-2.5 py-1 rounded-full flex items-center gap-1.5 bg-blue-500/15 text-blue-300 border border-blue-500/20">
              <Send size={10} /> Forwarded to Inspector
            </span>
            <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full flex items-center gap-1 ${sev.bg} ${sev.text} ${sev.border} border`}>
              <AlertTriangle size={10} /> {report.severity}
            </span>
          </div>
        </div>

        {/* Content Body - Scrollable */}
        <div className="p-4 space-y-3.5 overflow-y-auto flex-1">
          {/* Incident Type */}
          <div className="bg-[#0e0f13]/80 rounded-xl p-3.5 border border-[#1f2435]">
            <label className="text-[9px] uppercase tracking-widest text-slate-500 font-semibold mb-1.5 block font-mono">Incident Type</label>
            <p className="text-sm font-bold text-white">{report.type}</p>
          </div>

          {/* Location & Reporter */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[#0e0f13]/80 rounded-xl p-3 border border-[#1f2435]">
              <label className="text-[9px] uppercase tracking-widest text-slate-500 font-semibold mb-1.5 block font-mono">Location</label>
              <div className="flex items-center gap-1.5">
                <MapPin size={13} className="text-blue-400 flex-shrink-0" />
                <span className="text-xs font-semibold text-slate-200">{report.locationName}</span>
              </div>
              <span className="text-[10px] text-slate-500 mt-1 block">{report.assignedZone} Zone</span>
            </div>

            <div className="bg-[#0e0f13]/80 rounded-xl p-3 border border-[#1f2435]">
              <label className="text-[9px] uppercase tracking-widest text-slate-500 font-semibold mb-1.5 block font-mono">Reported By</label>
              <div className="flex items-center gap-1.5">
                <User size={13} className="text-emerald-400 flex-shrink-0" />
                <span className="text-xs font-semibold text-slate-200">{report.citizenName}</span>
              </div>
              <span className="text-[10px] text-slate-500 mt-1 flex items-center gap-1">
                <Clock size={10} /> {report.timestamp}
              </span>
            </div>
          </div>

          {/* Citizen Description */}
          <div className="bg-[#0e0f13]/80 rounded-xl p-3.5 border border-[#1f2435]">
            <label className="text-[9px] uppercase tracking-widest text-slate-500 font-semibold mb-2 block font-mono flex items-center gap-1.5">
              <FileText size={10} /> Citizen Description
            </label>
            <p className="text-xs text-slate-300 leading-relaxed">{report.description}</p>
          </div>

          {/* Evidence Photo */}
          {report.photoUrl && (
            <div className="bg-[#0e0f13]/80 rounded-xl p-3.5 border border-[#1f2435]">
              <label className="text-[9px] uppercase tracking-widest text-slate-500 font-semibold mb-2 block font-mono flex items-center gap-1.5">
                <Image size={10} /> Evidence Photo
              </label>
              <div className="rounded-lg overflow-hidden border border-slate-700 max-h-48 bg-slate-900">
                <img src={report.photoUrl} alt="Incident Evidence" className="w-full object-contain" />
              </div>
            </div>
          )}

          {/* Commissioner Remarks */}
          <div className="bg-emerald-500/5 rounded-xl p-3.5 border border-emerald-500/20">
            <label className="text-[9px] uppercase tracking-widest text-emerald-500/70 font-semibold mb-2 block font-mono flex items-center gap-1.5">
              <ShieldCheck size={10} /> Commissioner Remarks
            </label>
            <p className="text-xs text-emerald-300 leading-relaxed">
              {report.commissionerRemarks || 'Approved by Commissioner'}
            </p>
            {report.commissionerReviewedAt && (
              <p className="text-[10px] text-emerald-500/50 mt-2 flex items-center gap-1">
                <Clock size={10} /> Reviewed at {report.commissionerReviewedAt}
              </p>
            )}
          </div>

          {/* Assigned Inspector */}
          {report.assignedInspector && (
            <div className="bg-blue-500/5 rounded-xl p-3 border border-blue-500/20 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-500/15 flex items-center justify-center">
                <Send size={14} className="text-blue-400" />
              </div>
              <div>
                <p className="text-[9px] uppercase tracking-widest text-blue-500/60 font-semibold font-mono">Assigned To</p>
                <p className="text-xs text-blue-300 font-semibold">{report.assignedInspector}</p>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 pt-3 border-t border-[#1f2435] flex items-center gap-3">
          <button
            onClick={() => onAcknowledge(report.id)}
            className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white font-bold py-2.5 rounded-xl shadow-lg shadow-emerald-900/30 transition-all text-xs cursor-pointer"
          >
            <CheckCircle2 size={15} />
            Acknowledge & Close
          </button>
          <button
            onClick={() => onGoToIncidents(report.id)}
            className="flex items-center gap-2 bg-[#1a1f30] hover:bg-blue-500/10 text-blue-400 hover:text-blue-300 font-semibold py-2.5 px-4 rounded-xl border border-[#2a3045] hover:border-blue-500/30 transition-all text-xs cursor-pointer"
          >
            View Incidents <ArrowRight size={13} />
          </button>
        </div>
      </div>
    </div>
  );
};
