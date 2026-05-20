import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Activity, ShieldCheck, Zap, ShieldAlert, Cpu, BarChart3, TrendingUp, Calendar } from 'lucide-react';
import GlassCard from '../components/GlassCard';

const AnalyticsPage = () => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch analytics summary from backend
  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await fetch('http://localhost:5001/api/analytics/summary');
        const data = await res.json();
        setSummary(data);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching analytics:", err);
      }
    };
    fetchAnalytics();
  }, []);

  // Mock data for energy distribution
  const energyData = [
    { name: 'Turbine T-100', energy: 13.5, efficiency: 94 },
    { name: 'Robot Arm R-10', energy: 2.8, efficiency: 98 },
    { name: 'Compressor CO-50', energy: 22.0, efficiency: 89 },
  ];

  // Mock data for alarm counts by machine
  const alarmTimeline = [
    { name: 'Mon', Critical: 1, Warning: 2, Info: 4 },
    { name: 'Tue', Critical: 0, Warning: 3, Info: 5 },
    { name: 'Wed', Critical: 2, Warning: 4, Info: 2 },
    { name: 'Thu', Critical: 1, Warning: 1, Info: 3 },
    { name: 'Fri', Critical: 0, Warning: 2, Info: 6 },
    { name: 'Sat', Critical: 0, Warning: 0, Info: 2 },
    { name: 'Sun', Critical: 0, Warning: 1, Info: 1 },
  ];

  // Pie chart categories
  const alarmDist = [
    { name: 'Critical', value: summary ? summary.critical_alarms : 2, color: '#ef4444' },
    { name: 'Warning', value: summary ? summary.warning_alarms : 4, color: '#f59e0b' },
    { name: 'Info', value: summary ? summary.info_alarms : 8, color: '#3b82f6' }
  ];

  const maintenanceSchedule = [
    { machine: "Turbine T-100", status: "Warning", parameter: "Bearing Temp Offset", daysToService: 12, healthIndex: 82 },
    { machine: "Robot Arm R-10", status: "Optimal", parameter: "Axes Backlash", daysToService: 45, healthIndex: 96 },
    { machine: "Compressor CO-50", status: "Needs Service", parameter: "Intake Vacuum Drop", daysToService: 4, healthIndex: 74 }
  ];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <Activity className="w-8 h-8 text-blue-600 animate-spin" />
        <p className="text-sm font-mono text-slate-400">COMPILING PLANT ANALYTICS ENGINE DATA...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <GlassCard className="flex items-center gap-4 bg-white/95" hoverEffect={false}>
          <div className="p-3.5 bg-blue-50 border border-blue-100 text-blue-600 rounded-2xl">
            <Zap className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Power Consumption</span>
            <h3 className="text-2xl font-extrabold text-slate-800 mt-1 font-mono">{summary?.total_power_kw || '38.3'} kW</h3>
            <span className="text-[9px] text-slate-400">Total active load on Accelerator grid</span>
          </div>
        </GlassCard>

        <GlassCard className="flex items-center gap-4 bg-white/95" hoverEffect={false}>
          <div className="p-3.5 bg-rose-50 border border-rose-100 text-rose-600 rounded-2xl">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Active Plant Alerts</span>
            <h3 className="text-2xl font-extrabold text-slate-800 mt-1 font-mono">
              {(summary?.critical_alarms || 0) + (summary?.warning_alarms || 0)} Total
            </h3>
            <span className="text-[9px] text-rose-500 font-medium">{summary?.critical_alarms || 0} critical alarms currently active</span>
          </div>
        </GlassCard>

        <GlassCard className="flex items-center gap-4 bg-white/95" hoverEffect={false}>
          <div className="p-3.5 bg-cyan-50 border border-cyan-100 text-cyan-600 rounded-2xl">
            <Cpu className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Overall Equipment Health Index</span>
            <h3 className="text-2xl font-extrabold text-slate-800 mt-1 font-mono">{summary?.performance_index || '94.2'}%</h3>
            <span className="text-[9px] text-slate-400">Calculated over neural telemetry aggregates</span>
          </div>
        </GlassCard>
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Alarm Timeline Chart (8 cols) */}
        <div className="lg:col-span-8">
          <GlassCard className="p-5" hoverEffect={false}>
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 className="w-4 h-4 text-blue-600" />
              <h4 className="text-sm font-semibold text-slate-800">Alarm Frequency Timeline</h4>
            </div>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={alarmTimeline} margin={{ top: 20, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <Tooltip contentStyle={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '11px' }} />
                  <Legend wrapperStyle={{ fontSize: '10px' }} />
                  <Bar dataKey="Info" fill="#3b82f6" stackId="a" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="Warning" fill="#f59e0b" stackId="a" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="Critical" fill="#ef4444" stackId="a" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>
        </div>

        {/* Alarm Category Distribution (4 cols) */}
        <div className="lg:col-span-4">
          <GlassCard className="p-5 h-full flex flex-col justify-between" hoverEffect={false}>
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-4 h-4 text-blue-600" />
              <h4 className="text-sm font-semibold text-slate-800">Alarm Level Ratio</h4>
            </div>
            
            <div className="h-[200px] flex items-center justify-center relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={alarmDist}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={75}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {alarmDist.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute text-center">
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Total</span>
                <span className="text-2xl font-extrabold text-slate-700 font-mono">
                  {alarmDist.reduce((acc, curr) => acc + curr.value, 0)}
                </span>
              </div>
            </div>

            <div className="flex justify-around text-[10px] font-medium text-slate-600 pt-2 border-t border-slate-100">
              {alarmDist.map((item, idx) => (
                <div key={idx} className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span>{item.name} ({item.value})</span>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>

      </div>

      {/* Bottom Layout: Energy profile and Predictive maintenance checklists */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Machine Energy Profiler (5 cols) */}
        <div className="lg:col-span-5">
          <GlassCard className="p-5" hoverEffect={false}>
            <div className="flex items-center gap-2 mb-4">
              <Zap className="w-4.5 h-4.5 text-blue-600" />
              <h4 className="text-sm font-semibold text-slate-800">Energy & Efficiency Log</h4>
            </div>
            <div className="h-[230px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={energyData} layout="vertical" margin={{ top: 10, right: 10, left: 15, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                  <XAxis type="number" stroke="#94a3b8" fontSize={9} />
                  <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={9} width={80} />
                  <Tooltip />
                  <Bar dataKey="energy" fill="#06b6d4" name="Load (kW)" radius={[0, 4, 4, 0]} barSize={12} />
                  <Bar dataKey="efficiency" fill="#3b82f6" name="Efficiency (%)" radius={[0, 4, 4, 0]} barSize={12} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>
        </div>

        {/* Predictive Maintenance schedule list (7 cols) */}
        <div className="lg:col-span-7">
          <GlassCard className="p-5" hoverEffect={false}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-4.5 h-4.5 text-blue-600" />
                <h4 className="text-sm font-semibold text-slate-800">AI Predictive Maintenance Roadmap</h4>
              </div>
              <span className="text-[10px] font-bold text-red-500 font-mono">
                {summary?.downtime_forecast || "0.5 hrs forecasted"}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase text-[9px] tracking-wider">
                    <th className="py-2.5">Machine Name</th>
                    <th className="py-2.5">Critical Parameter</th>
                    <th className="py-2.5 text-center">Health</th>
                    <th className="py-2.5 text-right">Service Window</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {maintenanceSchedule.map((item, idx) => {
                    const healthColor = item.healthIndex > 90 ? 'text-emerald-600' : item.healthIndex > 80 ? 'text-amber-500' : 'text-red-500';
                    return (
                      <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-3 font-semibold text-slate-800">{item.machine}</td>
                        <td className="py-3 text-slate-500 font-mono text-[10px]">{item.parameter}</td>
                        <td className="py-3 text-center">
                          <span className={`font-bold font-mono ${healthColor}`}>{item.healthIndex}%</span>
                        </td>
                        <td className="py-3 text-right">
                          <span className={`px-2 py-1 rounded-md text-[10px] font-bold ${
                            item.daysToService < 7 ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-slate-100 text-slate-600'
                          }`}>
                            In {item.daysToService} Days
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

          </GlassCard>
        </div>

      </div>

    </div>
  );
};

export default AnalyticsPage;
