import React, { useState, useEffect } from 'react';
import { Cpu, Layout, Sparkles, CheckSquare, Square, RefreshCw, Layers, Check } from 'lucide-react';
import GlassCard from '../components/GlassCard';
import { ResponsiveContainer, LineChart, Line } from 'recharts';

const HMIGeneratorPage = () => {
  const [machineName, setMachineName] = useState('Hydraulic Pump H-200');
  const [machineType, setMachineType] = useState('Hydraulic Actuator');
  const [selectedSensors, setSelectedSensors] = useState(['temp', 'pressure']);
  
  const [generating, setGenerating] = useState(false);
  const [generatedLayout, setGeneratedLayout] = useState(null);
  const [simValues, setSimValues] = useState({});

  const availableSensors = [
    { id: 'temp', label: 'Temperature (°C)' },
    { id: 'pressure', label: 'Inlet Pressure (bar)' },
    { id: 'voltage', label: 'Voltage Supply (V)' },
    { id: 'speed', label: 'Shaft Speed (RPM)' },
    { id: 'energy', label: 'Energy Draw (kW)' }
  ];

  const handleSensorToggle = (sensorId) => {
    setSelectedSensors(prev =>
      prev.includes(sensorId)
        ? prev.filter(s => s !== sensorId)
        : [...prev, sensorId]
    );
  };

  const handleGenerate = async () => {
    if (!machineName.trim() || selectedSensors.length === 0) return;
    setGenerating(true);

    try {
      const res = await fetch('http://localhost:5001/api/hmi/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          machine_name: machineName,
          machine_type: machineType,
          sensors: selectedSensors
        })
      });
      const data = await res.json();
      setGeneratedLayout(data.layout);
    } catch (err) {
      console.error("Error generating HMI layout:", err);
      // Fallback local mockup layout if API fails
      const fallback = selectedSensors.map((s, idx) => ({
        id: `fallback_widget_${s}_${idx}`,
        title: `${machineName} ${s.toUpperCase()}`,
        sensor: s,
        type: s === 'temp' ? 'gauge' : s === 'pressure' ? 'chart' : 'numerical',
        w: s === 'speed' ? 6 : 4,
        h: 3
      }));
      setGeneratedLayout(fallback);
    } finally {
      setGenerating(false);
    }
  };

  // Telemetry simulation for HMI Preview
  useEffect(() => {
    const interval = setInterval(() => {
      const baseValues = {
        temp: { val: 65, dev: 2, unit: '°C' },
        pressure: { val: 5.2, dev: 0.3, unit: 'bar' },
        voltage: { val: 230, dev: 4, unit: 'V' },
        speed: { val: 1480, dev: 25, unit: 'RPM' },
        energy: { val: 8.4, dev: 0.5, unit: 'kW' }
      };

      const newVals = {};
      selectedSensors.forEach(s => {
        const base = baseValues[s] || { val: 50, dev: 5, unit: '' };
        
        // Random drift
        const currentVal = base.val + (Math.random() - 0.5) * base.dev * 2;
        
        // Build mock historical array for mini-charts
        const history = Array.from({ length: 10 }, (_, i) => ({
          value: base.val + (Math.random() - 0.5) * base.dev
        }));

        newVals[s] = {
          current: s === 'speed' ? Math.round(currentVal) : Number(currentVal.toFixed(1)),
          unit: base.unit,
          history
        };
      });

      setSimValues(newVals);
    }, 2000);

    return () => clearInterval(interval);
  }, [selectedSensors]);

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="border-b border-slate-200/50 pb-4">
        <h2 className="text-xl font-bold text-slate-800 tracking-tight">AI HMI Screen Scaffold Builder</h2>
        <p className="text-xs text-slate-400 font-mono">AUTOMATED SYSTEM WIDGET COMPILATION</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Side: Generator Options Form (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <GlassCard className="bg-white/95" hoverEffect={false}>
            <div className="flex items-center gap-2 mb-4">
              <Cpu className="w-4.5 h-4.5 text-blue-600" />
              <h3 className="text-sm font-semibold text-slate-800">Scaffold Parameters</h3>
            </div>

            <div className="space-y-4 text-left">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Machine Identification</label>
                <input
                  type="text"
                  value={machineName}
                  onChange={(e) => setMachineName(e.target.value)}
                  placeholder="e.g. Hydraulic Pump H-200"
                  className="w-full bg-slate-50 border border-slate-200/60 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-600 transition-colors"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Asset Category</label>
                <input
                  type="text"
                  value={machineType}
                  onChange={(e) => setMachineType(e.target.value)}
                  placeholder="e.g. Cooler, Centrifuge"
                  className="w-full bg-slate-50 border border-slate-200/60 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-600 transition-colors"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase block mb-2">Sensor Subsystems</label>
                <div className="space-y-2">
                  {availableSensors.map(sensor => {
                    const isChecked = selectedSensors.includes(sensor.id);
                    return (
                      <button
                        key={sensor.id}
                        onClick={() => handleSensorToggle(sensor.id)}
                        className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-xs font-medium transition-all ${
                          isChecked 
                            ? 'bg-blue-50/50 text-blue-700 border-blue-200' 
                            : 'bg-slate-50 text-slate-600 border-slate-200/40 hover:bg-slate-100/50'
                        }`}
                      >
                        <span>{sensor.label}</span>
                        {isChecked ? (
                          <CheckSquare className="w-4 h-4 text-blue-600" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-300" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                onClick={handleGenerate}
                disabled={generating || selectedSensors.length === 0}
                className="w-full py-3 mt-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 text-white disabled:text-slate-400 rounded-xl font-semibold shadow-md flex items-center justify-center gap-2 transition-all"
              >
                {generating ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Compiling Screen...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Generate HMI via AI</span>
                  </>
                )}
              </button>
            </div>
          </GlassCard>
        </div>

        {/* Right Side: Generated Dashboard Preview (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <Layout className="w-4.5 h-4.5 text-blue-600" />
              <span>Live HMI Screen Canvas</span>
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-200 text-slate-500">
              {generatedLayout ? 'AI Scaffolding Ready' : 'Empty State'}
            </span>
          </div>

          {generatedLayout ? (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              {generatedLayout.map((widget, idx) => {
                // Determine width column spans based on layout config (supports spans 4, 6, 8, 12)
                const gridSpan = widget.w === 6 ? 'md:col-span-6' : widget.w === 8 ? 'md:col-span-8' : widget.w === 12 ? 'md:col-span-12' : 'md:col-span-4';
                const sensorVal = simValues[widget.sensor] || { current: '--', unit: '', history: [] };

                return (
                  <GlassCard 
                    key={widget.id || idx} 
                    className={`${gridSpan} p-4 bg-white flex flex-col justify-between h-36`}
                    hoverEffect={false}
                  >
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{widget.title}</span>
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    </div>

                    <div className="flex items-center justify-between mt-2 flex-1">
                      
                      {/* Render Gauge style representation */}
                      {widget.type === 'gauge' ? (
                        <div className="flex items-center gap-4 w-full justify-between">
                          <div className="flex items-baseline gap-1">
                            <span className="text-3xl font-extrabold text-slate-800 font-mono">{sensorVal.current}</span>
                            <span className="text-xs text-slate-400 font-medium">{sensorVal.unit}</span>
                          </div>
                          {/* Circle SVG meter representation */}
                          <div className="relative w-12 h-12 flex items-center justify-center">
                            <svg className="w-full h-full gauge-svg">
                              <circle cx="24" cy="24" r="20" stroke="#f1f5f9" strokeWidth="3" fill="transparent" />
                              <circle cx="24" cy="24" r="20" stroke="#2563eb" strokeWidth="3" fill="transparent" strokeDasharray="125" strokeDashoffset="40" />
                            </svg>
                            <span className="absolute text-[8px] text-slate-400 font-mono">CAL</span>
                          </div>
                        </div>
                      ) : null}

                      {/* Render Chart style representation */}
                      {widget.type === 'chart' ? (
                        <div className="flex items-center gap-4 w-full justify-between">
                          <div className="flex items-baseline gap-0.5">
                            <span className="text-2xl font-extrabold text-slate-800 font-mono">{sensorVal.current}</span>
                            <span className="text-xs text-slate-400 font-medium">{sensorVal.unit}</span>
                          </div>
                          {/* Mini sparkline Recharts */}
                          <div className="w-24 h-12">
                            <ResponsiveContainer width="100%" height="100%">
                              <LineChart data={sensorVal.history}>
                                <Line type="monotone" dataKey="value" stroke="#06b6d4" strokeWidth={1.5} dot={false} />
                              </LineChart>
                            </ResponsiveContainer>
                          </div>
                        </div>
                      ) : null}

                      {/* Render simple Numerical style */}
                      {widget.type !== 'gauge' && widget.type !== 'chart' ? (
                        <div className="flex items-baseline gap-1">
                          <span className="text-3xl font-extrabold text-slate-800 font-mono">{sensorVal.current}</span>
                          <span className="text-xs text-slate-400 font-semibold">{sensorVal.unit}</span>
                        </div>
                      ) : null}

                    </div>

                    <div className="text-[9px] font-mono text-slate-400 mt-2 pt-2 border-t border-slate-50 flex justify-between">
                      <span>TYPE: {widget.type.toUpperCase()}</span>
                      <span>ADDR: MODBUS_{widget.sensor.toUpperCase()}_0x2A</span>
                    </div>
                  </GlassCard>
                );
              })}
            </div>
          ) : (
            <div className="h-[400px] border border-dashed border-slate-200 rounded-3xl flex flex-col items-center justify-center text-center p-8 bg-white/50">
              <Layers className="w-12 h-12 text-slate-300 mb-3" />
              <p className="font-semibold text-slate-600 text-sm">HMI Screen Empty</p>
              <p className="text-xs text-slate-400 max-w-sm mt-1 leading-relaxed">
                Configure your machine name and check desired sensors in the left panel, then click "Generate HMI" to compile custom dashboard screens instantly.
              </p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
};

export default HMIGeneratorPage;
