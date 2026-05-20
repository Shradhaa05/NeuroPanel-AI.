import React, { useState } from 'react';
import { AlertTriangle, AlertCircle, Info, ChevronDown, ChevronUp, Check, Brain } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AlertBanner = ({ alerts, onAcknowledge }) => {
  const [expandedAlert, setExpandedAlert] = useState(null);

  if (!alerts || alerts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-emerald-50/30 border border-emerald-100 rounded-2xl text-center">
        <div className="w-12 h-12 bg-emerald-100/70 text-emerald-600 rounded-full flex items-center justify-center mb-3">
          <Check className="w-6 h-6" />
        </div>
        <p className="font-semibold text-emerald-800 text-sm">System Normal</p>
        <p className="text-xs text-emerald-600/80 mt-1">Telemetry parameters are inside operating envelopes. No anomalies detected.</p>
      </div>
    );
  }

  const toggleExpand = (id) => {
    if (expandedAlert === id) {
      setExpandedAlert(null);
    } else {
      setExpandedAlert(id);
    }
  };

  const getSeverityStyle = (severity) => {
    switch (severity) {
      case 'critical':
        return {
          cardClass: 'bg-red-50/40 border-red-200/80 animate-emergency',
          iconClass: 'bg-red-100 text-red-600',
          titleColor: 'text-red-900',
          textColor: 'text-red-700',
          icon: <AlertTriangle className="w-5 h-5" />
        };
      case 'warning':
        return {
          cardClass: 'bg-amber-50/40 border-amber-200/80 shadow-sm border-l-4 border-l-amber-500',
          iconClass: 'bg-amber-100 text-amber-600',
          titleColor: 'text-amber-900',
          textColor: 'text-amber-700',
          icon: <AlertCircle className="w-5 h-5" />
        };
      case 'info':
      default:
        return {
          cardClass: 'bg-blue-50/40 border-blue-200/80 shadow-sm border-l-4 border-l-blue-500',
          iconClass: 'bg-blue-100 text-blue-600',
          titleColor: 'text-blue-900',
          textColor: 'text-blue-700',
          icon: <Info className="w-5 h-5" />
        };
    }
  };

  return (
    <div className="space-y-4">
      <AnimatePresence>
        {alerts.map((alert) => {
          const style = getSeverityStyle(alert.severity);
          const isExpanded = expandedAlert === alert._id;
          
          return (
            <motion.div
              key={alert._id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={`border rounded-2xl p-5 transition-all duration-300 ${style.cardClass}`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className={`p-2.5 rounded-xl ${style.iconClass}`}>
                    {style.icon}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-sm font-semibold ${style.titleColor}`}>
                        {alert.type}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/60 border border-slate-200 text-slate-500 font-medium">
                        {alert.machine_name}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {new Date(alert.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                    <p className={`text-xs mt-1 leading-relaxed ${style.textColor}`}>
                      {alert.message}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleExpand(alert._id)}
                    className="p-1.5 hover:bg-white/80 rounded-lg text-slate-400 hover:text-slate-600 transition-colors"
                    title="View AI Diagnostics"
                  >
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => onAcknowledge(alert._id)}
                    className="p-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 hover:text-slate-800 rounded-lg text-xs font-medium flex items-center gap-1 transition-colors"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Clear</span>
                  </button>
                </div>
              </div>

              {/* Collapsible AI Analysis Details */}
              {isExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  className="mt-4 pt-4 border-t border-slate-200/50"
                >
                  <div className="bg-white/80 border border-slate-100 rounded-xl p-4 shadow-sm">
                    <div className="flex items-center gap-2 text-cyan-600 mb-2">
                      <Brain className="w-4 h-4" />
                      <span className="text-xs font-semibold uppercase tracking-wider">AI Diagnostic Insight</span>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Probable Cause</span>
                        <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                          {alert.ai_explanation || "Analyzing system logs for telemetry correlation..."}
                        </p>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Recommended Actions</span>
                        <p className="text-xs text-slate-700 font-medium mt-0.5 leading-relaxed bg-cyan-50/40 p-2.5 rounded-lg border border-cyan-100/60">
                          {alert.ai_recommendation || "Maintain current load. Dispatch maintenance engineer for mechanical verify."}
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};

export default AlertBanner;
