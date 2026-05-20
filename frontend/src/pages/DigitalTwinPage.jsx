import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, Flame, ShieldAlert, Cpu, Heart, CheckCircle2, AlertTriangle, X, RefreshCw } from 'lucide-react';
import GlassCard from '../components/GlassCard';

const DigitalTwinPage = ({ isEmergency = false, toggleEmergency }) => {
  const [heatmapMode, setHeatmapMode] = useState(false);
  const [selectedMachine, setSelectedMachine] = useState(null);
  const [telemetryData, setTelemetryData] = useState({});
  const [loading, setLoading] = useState(true);

  // Machine node definitions with SVG coordinates
  const machineNodes = [
    {
      id: 'turbine_t100',
      name: 'Turbine T-100',
      type: 'Power System',
      cx: 160,
      cy: 220,
      baseTemp: 78,
      basePress: 4.8,
      baseEnergy: 13.5,
      failPrediction: "Shaft bearing misalignment risk (12%)"
    },
    {
      id: 'pump_p12',
      name: 'Water Feed Pump P-12',
      type: 'Pump Subsystem',
      cx: 160,
      cy: 400,
      baseTemp: 44,
      basePress: 6.2,
      baseEnergy: 4.1,
      failPrediction: "Cavitation index normal (3%)"
    },
    {
      id: 'cooling_c5',
      name: 'Cooling Line C-5',
      type: 'Cooling Unit',
      cx: 400,
      cy: 110,
      baseTemp: 18,
      basePress: 3.1,
      baseEnergy: 9.8,
      failPrediction: "Coolant line pressure drop hazard (44%)"
    },
    {
      id: 'compressor_co50',
      name: 'Compressor CO-50',
      type: 'Pneumatic Motor',
      cx: 640,
      cy: 400,
      baseTemp: 82,
      basePress: 8.5,
      baseEnergy: 22.0,
      failPrediction: "Thermal overload chance high (65%)"
    },
    {
      id: 'robot_r10',
      name: 'Robot Arm R-10',
      type: 'Sensor Zone',
      cx: 640,
      cy: 220,
      baseTemp: 32,
      basePress: 0.0,
      baseEnergy: 2.8,
      failPrediction: "Joint backlash margin threshold warning (18%)"
    }
  ];

  // Fetch telemetry to bind real state
  const fetchLiveTelemetry = async () => {
    try {
      const res = await fetch('http://localhost:5001/api/telemetry/current');
      if (res.ok) {
        const data = await res.json();
        setTelemetryData(data);
      }
    } catch (err) {
      console.warn("Backend telemetry API offline. Using simulated data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLiveTelemetry();
    const interval = setInterval(fetchLiveTelemetry, 3000);
    return () => clearInterval(interval);
  }, []);

  // Determine status color based on simulated telemetry values
  const getNodeStatus = (machineId) => {
    if (isEmergency && (machineId === 'turbine_t100' || machineId === 'cooling_c5')) {
      return 'critical';
    }

    const livePoint = telemetryData[machineId];
    if (!livePoint) return 'healthy';

    if (machineId === 'turbine_t100' && livePoint.temperature > 92) {
      return 'critical';
    }
    if (machineId === 'compressor_co50' && livePoint.pressure > 9.5) {
      return 'warning';
    }
    if (machineId === 'robot_r10' && livePoint.vibration > 4.5) {
      return 'warning';
    }
    return 'healthy';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'critical': return '#ef4444'; // Red
      case 'warning': return '#f59e0b'; // Orange
      case 'healthy':
      default: return '#10b981'; // Green
    }
  };

  // Live selected node telemetry fields
  const getInspectTelemetry = (node) => {
    const livePoint = telemetryData[node.id];
    
    // Fallback constants if API has no telemetry points
    let temp = node.baseTemp;
    let press = node.basePress;
    let energy = node.baseEnergy;
    let health = 95;
    let aiRec = "Telemetry nominal. Schedule standard maintenance checks.";

    if (livePoint) {
      temp = Number(livePoint.temperature?.toFixed(1)) || temp;
      press = Number(livePoint.pressure?.toFixed(1)) || press;
      energy = Number(livePoint.energy?.toFixed(1)) || energy;
      health = livePoint.vibration ? Math.max(50, Math.round(100 - livePoint.vibration * 8)) : health;
    }

    const nodeStatus = getNodeStatus(node.id);
    if (nodeStatus === 'critical') {
      health = 42;
      aiRec = "CRITICAL: Cooling loops breached. Instantly initiate water feed bypass line flow.";
    } else if (nodeStatus === 'warning') {
      health = 74;
      aiRec = "WARNING: Friction load anomalous. Schedule engineering alignment inspect within 48h.";
    }

    return { temp, press, energy, health, aiRec };
  };

  const handleNodeClick = (node) => {
    setSelectedMachine(node);
  };

  // Determine line/pipeline flowing rates
  const getFlowDuration = () => {
    return isEmergency ? '1.5s' : '4.5s';
  };

  const getFlowColor = () => {
    return isEmergency ? '#f43f5e' : '#06b6d4';
  };

  return (
    <div className="space-y-6">
      
      {/* Upper Options Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/50 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight">Digital Twin Grid Floor Map</h2>
          <p className="text-xs text-slate-400 font-mono">PLANT FLOW VECTOR VISUALIZATION</p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Heatmap Mode Toggle */}
          <button
            onClick={() => setHeatmapMode(!heatmapMode)}
            className={`px-4 py-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-all ${
              heatmapMode 
                ? 'bg-orange-50 border-orange-200 text-orange-700 shadow-sm' 
                : 'bg-white hover:bg-slate-50 text-slate-600 border-slate-200/60'
            }`}
          >
            <Flame className={`w-4 h-4 ${heatmapMode ? 'animate-bounce' : ''}`} />
            <span>AI Thermal Heatmap</span>
          </button>

          {/* Emergency Focus Toggle */}
          <button
            onClick={() => {
              if (toggleEmergency) {
                toggleEmergency(!isEmergency);
              }
            }}
            className={`px-4 py-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-all ${
              isEmergency 
                ? 'bg-rose-600 border-rose-600 text-white shadow-md animate-pulse' 
                : 'bg-white hover:bg-slate-50 text-rose-600 border-slate-200/60'
            }`}
          >
            <ShieldAlert className="w-4 h-4" />
            <span>Focus Emergency View</span>
          </button>
        </div>
      </div>

      {/* Main Floor Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Side: SVG Floor Map Canvas (8 cols) */}
        <div className="lg:col-span-8">
          <GlassCard className="relative overflow-hidden bg-white/95 p-0" hoverEffect={false}>
            
            {/* Soft grid background override */}
            <div className="absolute inset-0 blueprint-grid opacity-60 pointer-events-none" />
            
            {/* Visual Header Overlay */}
            <div className="absolute top-4 left-6 z-10 flex items-center gap-4">
              <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase font-mono">
                Location: Area-B Assembly Line
              </span>
              <span className="flex items-center gap-1.5 text-[9px] font-mono text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                Live Feed Active
              </span>
            </div>

            {/* Interactive SVG Diagram */}
            <div className="w-full aspect-[8/5] min-h-[350px]">
              <svg viewBox="0 0 800 500" className="w-full h-full select-none">
                
                {/* SVG Definitions for Gradients */}
                <defs>
                  {/* Glowing Core Radial Heatmaps */}
                  <radialGradient id="heat_high" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.85" />
                    <stop offset="100%" stopColor="#f43f5e" stopOpacity="0" />
                  </radialGradient>
                  <radialGradient id="heat_med" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.8" />
                    <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                  </radialGradient>
                  
                  {/* Clean white glass node gradient */}
                  <linearGradient id="node_grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="100%" stopColor="#f8fafc" />
                  </linearGradient>
                </defs>

                {/* --- SVG PIPELINES / FLOW CONNECTIONS --- */}
                {/* Connection: Pump P-12 -> Cooling Line C-5 */}
                <path d="M 160 400 L 160 110 L 400 110" stroke="#f1f5f9" strokeWidth="6" fill="none" />
                <path d="M 160 400 L 160 110 L 400 110" stroke={getFlowColor()} strokeWidth="3" fill="none" strokeDasharray="12 16">
                  <animate attributeName="stroke-dashoffset" values="100;0" dur={getFlowDuration()} repeatCount="indefinite" />
                </path>

                {/* Connection: Cooling Line C-5 -> Turbine T-100 */}
                <path d="M 400 110 L 400 220 L 160 220" stroke="#f1f5f9" strokeWidth="6" fill="none" />
                <path d="M 400 110 L 400 220 L 160 220" stroke={getFlowColor()} strokeWidth="3" fill="none" strokeDasharray="12 16">
                  <animate attributeName="stroke-dashoffset" values="100;0" dur={getFlowDuration()} repeatCount="indefinite" />
                </path>

                {/* Connection: Turbine T-100 -> Compressor CO-50 */}
                <path d="M 160 220 L 160 300 L 640 300 L 640 400" stroke="#f1f5f9" strokeWidth="6" fill="none" />
                <path d="M 160 220 L 160 300 L 640 300 L 640 400" stroke={getFlowColor()} strokeWidth="3" fill="none" strokeDasharray="12 16">
                  <animate attributeName="stroke-dashoffset" values="100;0" dur={getFlowDuration()} repeatCount="indefinite" />
                </path>

                {/* Connection: Compressor CO-50 -> Robot Arm R-10 */}
                <path d="M 640 400 L 640 220" stroke="#f1f5f9" strokeWidth="6" fill="none" />
                <path d="M 640 400 L 640 220" stroke={getFlowColor()} strokeWidth="3" fill="none" strokeDasharray="12 16">
                  <animate attributeName="stroke-dashoffset" values="100;0" dur={getFlowDuration()} repeatCount="indefinite" />
                </path>

                {/* Connection: Robot Arm R-10 -> Cooling Line C-5 */}
                <path d="M 640 220 L 400 220 L 400 110" stroke="#f1f5f9" strokeWidth="6" fill="none" />
                <path d="M 640 220 L 400 220 L 400 110" stroke={getFlowColor()} strokeWidth="3" fill="none" strokeDasharray="12 16">
                  <animate attributeName="stroke-dashoffset" values="100;0" dur={getFlowDuration()} repeatCount="indefinite" />
                </path>

                {/* --- HEATMAP OVERLAY ELEMENTS --- */}
                {heatmapMode && (
                  <>
                    {/* Turbine Hotspot */}
                    <circle cx="160" cy="220" r="90" fill="url(#heat_high)" pointerEvents="none" />
                    {/* Compressor Hotspot */}
                    <circle cx="640" cy="400" r="70" fill="url(#heat_med)" pointerEvents="none" />
                  </>
                )}

                {/* --- SVG MACHINE NODES --- */}
                {machineNodes.map(node => {
                  const status = getNodeStatus(node.id);
                  const statusColor = getStatusColor(status);
                  const isSelected = selectedMachine?.id === node.id;

                  return (
                    <g 
                      key={node.id} 
                      className="cursor-pointer"
                      onClick={() => handleNodeClick(node)}
                    >
                      {/* Outer shadow overlay circle */}
                      <circle 
                        cx={node.cx} 
                        cy={node.cy} 
                        r={40} 
                        className={`transition-all duration-300 ${
                          isSelected ? 'fill-blue-50 stroke-blue-500 stroke-2 shadow-lg' : 'fill-white/90 stroke-slate-200/90'
                        }`} 
                        strokeWidth={isSelected ? 3 : 1}
                        filter="drop-shadow(0 4px 6px rgba(148, 163, 184, 0.08))"
                      />

                      {/* Animated status ring */}
                      <circle 
                        cx={node.cx} 
                        cy={node.cy} 
                        r={28} 
                        fill="none" 
                        stroke={statusColor} 
                        strokeWidth="2" 
                        className={status === 'critical' ? 'animate-pulse' : ''}
                      />

                      {/* Small visual icons within nodes */}
                      <circle cx={node.cx} cy={node.cy} r={16} fill="url(#node_grad)" className="stroke-slate-100" />
                      <circle cx={node.cx} cy={node.cy} r={6} fill={statusColor} />

                      {/* Telemetry Indicator Signals */}
                      {status === 'critical' && (
                        <circle cx={node.cx + 20} cy={node.cy - 20} r={5} fill="#ef4444" className="animate-ping" />
                      )}

                      {/* Text node descriptions */}
                      <text 
                        x={node.cx} 
                        y={node.cy + 52} 
                        textAnchor="middle" 
                        className="text-[10px] font-bold fill-slate-700 font-sans"
                      >
                        {node.name}
                      </text>
                      <text 
                        x={node.cx} 
                        y={node.cy + 64} 
                        textAnchor="middle" 
                        className="text-[8px] font-mono fill-slate-400 font-light"
                      >
                        {node.type.toUpperCase()}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </GlassCard>
        </div>

        {/* Right Side: Machine Details / Floating Inspector Panel (4 cols) */}
        <div className="lg:col-span-4 h-full">
          <AnimatePresence mode="wait">
            {selectedMachine ? (
              <motion.div
                key={selectedMachine.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.2 }}
                className="h-full"
              >
                <GlassCard className="p-5 bg-white h-full relative border-blue-100 flex flex-col justify-between" hoverEffect={false}>
                  
                  {/* Close button */}
                  <button
                    onClick={() => setSelectedMachine(null)}
                    className="absolute top-4 right-4 p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>

                  <div className="space-y-5 text-left">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Inspecting Asset</span>
                      <h3 className="text-base font-extrabold text-slate-800 mt-1">{selectedMachine.name}</h3>
                      <span className="text-[9px] font-mono bg-slate-100 text-slate-500 px-2 py-0.5 rounded uppercase mt-2 inline-block">
                        {selectedMachine.type}
                      </span>
                    </div>

                    {/* Sensor list row */}
                    <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                      <div>
                        <span className="text-[9px] font-bold text-slate-400 uppercase">Core Temperature</span>
                        <p className="text-sm font-extrabold text-slate-700 font-mono mt-0.5">
                          {getInspectTelemetry(selectedMachine).temp} °C
                        </p>
                      </div>
                      <div>
                        <span className="text-[9px] font-bold text-slate-400 uppercase">Inlet Pressure</span>
                        <p className="text-sm font-extrabold text-slate-700 font-mono mt-0.5">
                          {getInspectTelemetry(selectedMachine).press} bar
                        </p>
                      </div>
                      <div>
                        <span className="text-[9px] font-bold text-slate-400 uppercase">Energy Loading</span>
                        <p className="text-sm font-extrabold text-slate-700 font-mono mt-0.5">
                          {getInspectTelemetry(selectedMachine).energy} kW
                        </p>
                      </div>
                      <div>
                        <span className="text-[9px] font-bold text-slate-400 uppercase">Twin Status</span>
                        <span className={`text-[10px] font-bold block mt-1 uppercase ${
                          getNodeStatus(selectedMachine.id) === 'healthy' ? 'text-emerald-500' :
                          getNodeStatus(selectedMachine.id) === 'warning' ? 'text-amber-500' : 'text-red-500'
                        }`}>
                          {getNodeStatus(selectedMachine.id)}
                        </span>
                      </div>
                    </div>

                    {/* AI Analytics stats */}
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/50 space-y-2">
                      <div className="flex items-center gap-2 text-slate-800 font-semibold text-xs">
                        <Cpu className="w-4 h-4 text-blue-600" />
                        <span>AI Diagnostic Health</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-500">OEE Score</span>
                        <span className="font-extrabold text-slate-700 font-mono">
                          {getInspectTelemetry(selectedMachine).health}%
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-500">Failure Prediction</span>
                        <span className="font-mono text-slate-600 truncate max-w-[150px]" title={selectedMachine.failPrediction}>
                          {selectedMachine.failPrediction}
                        </span>
                      </div>
                    </div>

                    {/* Recommendations bubble */}
                    <div className="p-3 bg-blue-50/50 border border-blue-100 rounded-xl space-y-1.5">
                      <div className="flex items-center gap-1.5 text-blue-700 text-xs font-bold">
                        <Heart className="w-3.5 h-3.5 fill-blue-600" />
                        <span>AI RECOMMENDED ACTION</span>
                      </div>
                      <p className="text-[11px] text-slate-600 leading-relaxed font-light">
                        {getInspectTelemetry(selectedMachine).aiRec}
                      </p>
                    </div>
                  </div>

                  <div className="text-[9px] font-mono text-slate-400 text-center border-t border-slate-100 pt-4 mt-6">
                    DEVICE_ADDRESS: TWIN_MOD_0x{selectedMachine.id.toUpperCase().substring(0, 4)}
                  </div>
                </GlassCard>
              </motion.div>
            ) : (
              <GlassCard className="h-full bg-white/50 border-dashed border-slate-200 rounded-3xl flex flex-col items-center justify-center text-center p-6" hoverEffect={false}>
                <Eye className="w-10 h-10 text-slate-300 mb-2" />
                <p className="font-semibold text-slate-600 text-xs">No Node Selected</p>
                <p className="text-[10px] text-slate-400 max-w-xs mt-1 leading-relaxed">
                  Click any interactive node on the factory floor layout vector map to inspect detailed analytics feeds and failure checklists.
                </p>
              </GlassCard>
            )}
          </AnimatePresence>
        </div>

      </div>

    </div>
  );
};

export default DigitalTwinPage;
