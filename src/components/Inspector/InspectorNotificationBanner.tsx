import React from 'react';
import { CitizenReport } from '../../types/citizenReportTypes';
import { ShieldCheck, X, MapPin, Eye, AlertTriangle, Clock } from 'lucide-react';

interface InspectorNotificationBannerProps {
  reports: CitizenReport[];
  onDismiss: (reportId: string) => void;
  onViewDetails: (reportId: string) => void;
}

const SEVERITY_DOT: Record<string, string> = {
  'Critical': 'bg-red-400',
  'High': 'bg-orange-400',
  'Medium': 'bg-amber-400',
  'Low': 'bg-slate-400',
};

export const InspectorNotificationBanner: React.FC<InspectorNotificationBannerProps> = ({ 
  reports, 
  onDismiss,
  onViewDetails
}) => {
  if (reports.length === 0) return null;

  return (
    <div className="fixed top-20 right-4 z-50 flex flex-col gap-3 max-w-sm w-full">
      {reports.map((report, index) => (
        <div 
          key={report.id} 
          className="bg-[#141825] border border-blue-500/30 rounded-xl shadow-2xl shadow-blue-500/10 overflow-hidden group"
          style={{ animationDelay: `${index * 100}ms` }}
        >
          {/* Top accent bar */}
          <div className="h-0.5 bg-gradient-to-r from-blue-500 via-blue-400 to-emerald-500"></div>
          
          <div className="p-3.5">
            {/* Header row */}
            <div className="flex items-start justify-between mb-2.5">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500/20 to-emerald-500/20 border border-blue-500/25 flex items-center justify-center shadow-lg shadow-blue-500/10">
                  <ShieldCheck size={16} className="text-blue-400" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white leading-tight">Commissioner Approved</h4>
                  <span className="text-[9px] font-mono text-blue-400/70">{report.trackingId}</span>
                </div>
              </div>
              <button 
                onClick={() => onDismiss(report.id)}
                className="p-1 rounded-md text-slate-600 hover:text-slate-300 hover:bg-[#1f2435] transition-all cursor-pointer"
              >
                <X size={13} />
              </button>
            </div>
            
            {/* Incident info */}
            <div className="bg-[#0e0f13]/80 rounded-lg p-2.5 border border-[#1f2435] mb-2.5">
              <div className="flex items-center gap-2 mb-1.5">
                <span className={`w-2 h-2 rounded-full ${SEVERITY_DOT[report.severity] || 'bg-slate-400'} animate-pulse`}></span>
                <span className="text-xs font-semibold text-white">{report.type}</span>
                <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500">• {report.severity}</span>
              </div>
              <div className="flex items-center gap-3 text-[10px] text-slate-400">
                <span className="flex items-center gap-1">
                  <MapPin size={10} className="text-blue-400" /> {report.locationName}
                </span>
                <span className="flex items-center gap-1">
                  <Clock size={10} /> {report.timestamp}
                </span>
              </div>
            </div>

            {/* Photo thumbnail */}
            {report.photoUrl && (
              <div className="mb-2.5 rounded-lg overflow-hidden border border-slate-700 max-h-24 bg-slate-900">
                <img src={report.photoUrl} alt="Evidence" className="w-full h-full object-cover" />
              </div>
            )}

            {/* Commissioner note */}
            {report.commissionerRemarks && (
              <div className="bg-emerald-500/5 border border-emerald-500/15 rounded-lg px-2.5 py-2 mb-2.5">
                <p className="text-[10px] text-emerald-400/80 leading-relaxed line-clamp-2">
                  <span className="font-semibold text-emerald-400">Commissioner: </span>
                  {report.commissionerRemarks}
                </p>
              </div>
            )}
            
            {/* Action */}
            <button 
              onClick={() => onViewDetails(report.id)}
              className="w-full flex items-center justify-center gap-2 bg-blue-600/15 hover:bg-blue-600/25 border border-blue-500/20 hover:border-blue-500/40 text-blue-300 hover:text-blue-200 text-xs font-semibold py-2 rounded-lg transition-all cursor-pointer"
            >
              <Eye size={13} />
              View Full Details
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};
