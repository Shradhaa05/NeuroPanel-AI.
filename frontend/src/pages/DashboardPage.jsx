import React, { useState, useEffect } from 'react';
import { Activity, ShieldAlert, Cpu, Zap, Thermometer, Wind, RefreshCw, AlertOctagon } from 'lucide-react';
import GlassCard from '../components/GlassCard';
import AlertBanner from '../components/AlertBanner';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

const DashboardPage = ({ role = 'operator', isEmergency, toggleEmergency }) => {
  const [selectedMachine, setSelectedMachine] = useState('turbine_t100');
  const [telemetry, setTelemetry] = useState([]);
  const [currentPoints, setCurrentPoints] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch telemetry history and current alerts
  const fetchData = async () => {
    try {
      // 1. Fetch History for Recharts
      const historyRes = await fetch(`http://localhost:5001/api/telemetry/history/${selectedMachine}`);
      const historyData = await historyRes.json();
      
      // Clean timestamps for XAxis display (just show seconds)
      const formattedHistory = historyData.map(pt => ({
        ...pt,
        displayTime: new Date(pt.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      }));
      setTelemetry(formattedHistory);

      // 2. Fetch current points for all machines
      const currentRes = await fetch('http://localhost:5001/api/telemetry/current');
      const currentData = await currentRes.json();
      setCurrentPoints(currentData);

      // 3. Fetch active alerts
      const alertsRes = await fetch('http://localhost:5001/api/alerts');
      const alertsData = await alertsRes.json();
      setAlerts(alertsData);

      setLoading(false);
    } catch (err) {
      console.error("Error fetching telemetry data:", err);
    }
  };

  useEffect(() => {
    fetchData();
    // Poll telemetry data every 2 seconds
    const interval = setInterval(fetchData, 2000);
    return () => clearInterval(interval);
  }, [selectedMachine]);

  // Acknowledge alert helper
  const handleAcknowledge = async (alertId) => {
    try {
      const res = await fetch(`http://localhost:5001/api/alerts/acknowledge/${alertId}`, {
        method: 'POST'
      });
      if (res.ok) {
        // Optimistic state update
        setAlerts(prev => prev.filter(a => a._id !== alertId));
      }
    } catch (err) {
      console.error("Error acknowledging alert:", err);
    }
  };

  // Trigger simulated emergency mode
  const handleToggleEmergency = async () => {
    try {
      const res = await fetch('http://localhost:5001/api/emergency/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enable: !isEmergency })
      });
      const data = await res.json();
      toggleEmergency(data.emergency_mode);
    } catch (err) {
      console.error("Error toggling emergency mode:", err);
    }
  };

  // Get current active metrics for selected machine
  const activeMachineData = currentPoints ? currentPoints[selectedMachine] : null;

  if (loading && telemetry.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <RefreshCw className="w-8 h-8 text-blue-600 animate-spin" />
        <p className="text-sm font-mono text-slate-400">CONNECTING TO FIELD BUS TELEMETRY FEED...</p>
      </div>
    );
  }

  return (
    <div className={`space-y-6 transition-all duration-500 ${isEmergency ? 'bg-red-50/10 p-2 rounded-3xl border border-red-200/20' : ''}`}>
      
      {/* Top Header Row with emergency toggle and role indication */}
      <div className="flex items-center justify-between flex-wrap gap-4 border-b border-slate-200/50 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight">Adaptive Smart HMI Control</h2>
          <p className="text-xs text-slate-400 font-mono">ROLE: {role.toUpperCase()} MODE // GRID: ACCELERATOR_ABB</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleToggleEmergency}
            className={`px-4 py-2 rounded-xl text-xs font-bold tracking-wider uppercase flex items-center gap-2 transition-all duration-300 ${
              isEmergency 
                ? 'bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-600/30' 
                : 'bg-white hover:bg-slate-50 text-red-600 border border-red-200 shadow-sm'
            }`}
          >
            <AlertOctagon className="w-4 h-4" />
            <span>{isEmergency ? 'Deactivate Emergency' : 'Simulate Emergency'}</span>
          </button>
        </div>
      </div>

      {/* EMERGENCY MODE ADAPTIVE LAYOUT (Focus view overrides standard widgets) */}
      {isEmergency && (
        <div className="bg-red-50 border border-red-200 rounded-3xl p-6 mb-4 animate-glow-red flex items-start gap-4">
          <ShieldAlert className="w-8 h-8 text-red-600 shrink-0 mt-1" />
          <div className="space-y-2">
            <h3 className="font-extrabold text-red-900 text-lg">System Emergency Focus Activated</h3>
            <p className="text-sm text-red-700 leading-relaxed">
              Thermal overload or flow anomaly triggered. High-risk controls scaled. 
              Secondary diagnostic logs are expanded below. Non-essential aggregate statistics hidden for safety.
            </p>
          </div>
        </div>
      )}

      {/* Role switching filter view */}
      {role === 'manager' && !isEmergency ? (
        // Manager High-level plant KPIs
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <GlassCard className="border-l-4 border-l-blue-600">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Overall Plant Performance</span>
            <h3 className="text-3xl font-extrabold text-slate-800 mt-2 font-mono">94.2%</h3>
            <span className="text-[10px] text-emerald-500 font-bold mt-1 inline-block">↑ 1.2% this week</span>
          </GlassCard>
          <GlassCard className="border-l-4 border-l-cyan-500">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Active Energy Demand</span>
            <h3 className="text-3xl font-extrabold text-slate-800 mt-2 font-mono">38.3 kW</h3>
            <span className="text-[10px] text-slate-400 font-medium mt-1 inline-block">Across 3 main zones</span>
          </GlassCard>
          <GlassCard className="border-l-4 border-l-amber-500">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Warning Alarm Frequency</span>
            <h3 className="text-3xl font-extrabold text-slate-800 mt-2 font-mono">{alerts.length} Active</h3>
            <span className="text-[10px] text-slate-400 mt-1 inline-block">0 critical alarms active</span>
          </GlassCard>
          <GlassCard className="border-l-4 border-l-emerald-500">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Downtime Risk Forecast</span>
            <h3 className="text-3xl font-extrabold text-slate-800 mt-2 font-mono">0.05%</h3>
            <span className="text-[10px] text-emerald-500 font-bold mt-1 inline-block">Highly Stable</span>
          </GlassCard>
        </div>
      ) : null}

      {/* Dashboard Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN: Telemetry Gauges and Charts (12 cols on mobile, 8 on desktop) */}
        <div className={`lg:col-span-${isEmergency ? '12' : '8'} space-y-6`}>
          
          {/* Machine Selection tabs (Hidden in Emergency focus mode to focus only on faulty unit) */}
          {!isEmergency && (
            <div className="flex gap-2 border border-slate-200/60 p-1 rounded-xl bg-white max-w-md shadow-sm">
              <button
                onClick={() => setSelectedMachine('turbine_t100')}
                className={`flex-1 px-4 py-2 text-xs font-semibold rounded-lg transition-colors ${
                  selectedMachine === 'turbine_t100' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Turbine T-100
              </button>
              <button
                onClick={() => setSelectedMachine('robot_r10')}
                className={`flex-1 px-4 py-2 text-xs font-semibold rounded-lg transition-colors ${
                  selectedMachine === 'robot_r10' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Robot Arm R-10
              </button>
              <button
                onClick={() => setSelectedMachine('compressor_co50')}
                className={`flex-1 px-4 py-2 text-xs font-semibold rounded-lg transition-colors ${
                  selectedMachine === 'compressor_co50' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Compressor CO-50
              </button>
            </div>
          )}

          {/* Core Numerical Gauges (Tesla-style minimalist cards) */}
          {activeMachineData && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <GlassCard className="p-4 bg-white/95" hoverEffect={false}>
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-[10px] font-bold uppercase">Temperature</span>
                  <Thermometer className="w-4 h-4 text-blue-600" />
                </div>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className="text-2xl font-extrabold text-slate-800 font-mono">{activeMachineData.temp}</span>
                  <span className="text-xs text-slate-400 font-medium">°C</span>
                </div>
              </GlassCard>

              <GlassCard className="p-4 bg-white/95" hoverEffect={false}>
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-[10px] font-bold uppercase">Pressure</span>
                  <Wind className="w-4 h-4 text-cyan-500" />
                </div>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className="text-2xl font-extrabold text-slate-800 font-mono">{activeMachineData.pressure}</span>
                  <span className="text-xs text-slate-400 font-medium">bar</span>
                </div>
              </GlassCard>

              <GlassCard className="p-4 bg-white/95" hoverEffect={false}>
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-[10px] font-bold uppercase">Motor Speed</span>
                  <Activity className="w-4 h-4 text-indigo-500" />
                </div>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className="text-2xl font-extrabold text-slate-800 font-mono">{activeMachineData.speed}</span>
                  <span className="text-xs text-slate-400 font-medium">RPM</span>
                </div>
              </GlassCard>

              <GlassCard className="p-4 bg-white/95" hoverEffect={false}>
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-[10px] font-bold uppercase">Power Draw</span>
                  <Zap className="w-4 h-4 text-amber-500" />
                </div>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className="text-2xl font-extrabold text-slate-800 font-mono">{activeMachineData.energy}</span>
                  <span className="text-xs text-slate-400 font-medium">kW</span>
                </div>
              </GlassCard>
            </div>
          )}

          {/* Real-time Telemetry Charts */}
          <GlassCard className="p-5" hoverEffect={false}>
            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Live Telemetry Waveform</span>
                <h3 className="text-sm font-semibold text-slate-800">Core Temperature & Load Analytics</h3>
              </div>
              <div className="flex items-center gap-4 text-xs font-mono">
                <span className="flex items-center gap-1.5 text-blue-600">
                  <span className="w-2.5 h-2.5 rounded bg-blue-600" /> Temperature (°C)
                </span>
                <span className="flex items-center gap-1.5 text-cyan-600">
                  <span className="w-2.5 h-2.5 rounded bg-cyan-600" /> Power (kW)
                </span>
              </div>
            </div>

            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={telemetry} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0.0}/>
                    </linearGradient>
                    <linearGradient id="colorEnergy" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="displayTime" stroke="#94a3b8" fontSize={9} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={9} tickLine={false} />
                  <Tooltip contentStyle={{ background: 'rgba(255,255,255,0.9)', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '11px' }} />
                  <Area type="monotone" dataKey="temp" stroke="#2563eb" strokeWidth={2} fillOpacity={1} fill="url(#colorTemp)" />
                  <Area type="monotone" dataKey="energy" stroke="#06b6d4" strokeWidth={2} fillOpacity={1} fill="url(#colorEnergy)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>
        </div>

        {/* RIGHT COLUMN: AI Alarm priority center (Hidden or stays in Emergency focus view) */}
        <div className={`lg:col-span-${isEmergency ? '12' : '4'} space-y-6`}>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-blue-600" />
              <span>Smart Alarm Center</span>
            </h3>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-200 text-slate-600">
              {alerts.length} anomalies
            </span>
          </div>

          <AlertBanner alerts={alerts} onAcknowledge={handleAcknowledge} />

          {/* Quick AI Diagnostics Card */}
          {!isEmergency && (
            <GlassCard className="bg-gradient-to-tr from-blue-50/20 to-cyan-50/20 border-cyan-100 p-5">
              <div className="flex items-center gap-2 text-cyan-600 mb-2">
                <Cpu className="w-4 h-4" />
                <span className="text-xs font-bold uppercase tracking-wider">Predictive Diagnostics</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                NeuroPanel networks correlated vibration levels with historical motor speed fluctuations. 
                Joint 3 backlash error is within tolerances (98.2% health indices).
              </p>
            </GlassCard>
          )}
        </div>

      </div>
    </div>
  );
};

export default DashboardPage;
