import React, { useState } from 'react';
import { UserCheck, Shield, Key, Bell, Volume2, Sliders, RefreshCw, CheckCircle2 } from 'lucide-react';
import GlassCard from '../components/GlassCard';

const SettingsPage = ({ role = 'operator', onChangeRole }) => {
  const [apiKey, setApiKey] = useState('');
  const [updatingKey, setUpdatingKey] = useState(false);
  const [updateMessage, setUpdateMessage] = useState('');
  
  // Simulated form thresholds
  const [tempThreshold, setTempThreshold] = useState(95.0);
  const [pressThreshold, setPressThreshold] = useState(10.0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [autoFocusEnabled, setAutoFocusEnabled] = useState(true);

  const handleApiKeySubmit = async () => {
    if (!apiKey.trim()) return;
    setUpdatingKey(true);
    setUpdateMessage('');

    try {
      const res = await fetch('http://localhost:5001/api/settings/update-key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ api_key: apiKey })
      });
      const data = await res.json();
      if (data.success) {
        setUpdateMessage("Gemini key saved successfully.");
        setApiKey('');
      } else {
        setUpdateMessage("Failed to update: " + data.error);
      }
    } catch (err) {
      console.error(err);
      setUpdateMessage("Error contacting backend server.");
    } finally {
      setUpdatingKey(false);
    }
  };

  const rolesList = [
    { id: 'operator', title: 'System Operator', desc: 'Focuses on active alarms, real-time charts, and quick-clear controls.' },
    { id: 'engineer', title: 'Plant Engineer', desc: 'Accesses full diagnostic prompts, voice control triggers, and HMI generator.' },
    { id: 'manager', title: 'Asset Manager', desc: 'Monitors overall equipment effectiveness, efficiency ratios, and power cost forecasts.' }
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left">
      
      {/* LEFT: Role Selection & AI Key (7 cols) */}
      <div className="lg:col-span-7 space-y-6">
        
        {/* Role Switching */}
        <GlassCard className="bg-white/95" hoverEffect={false}>
          <div className="flex items-center gap-2.5 mb-4 text-slate-800">
            <UserCheck className="w-5 h-5 text-blue-600" />
            <h3 className="text-sm font-semibold">User Role Selection</h3>
          </div>
          
          <div className="space-y-3">
            {rolesList.map(r => {
              const isActive = role === r.id;
              return (
                <button
                  key={r.id}
                  onClick={() => onChangeRole(r.id)}
                  className={`w-full p-4 rounded-2xl border text-left flex items-start justify-between transition-all ${
                    isActive 
                      ? 'bg-blue-50/50 border-blue-200 shadow-sm' 
                      : 'bg-slate-50/50 border-slate-200/50 hover:bg-slate-50'
                  }`}
                >
                  <div className="space-y-1">
                    <span className={`text-xs font-bold ${isActive ? 'text-blue-700' : 'text-slate-700'}`}>
                      {r.title}
                    </span>
                    <p className="text-[11px] text-slate-400 font-light leading-relaxed max-w-md">
                      {r.desc}
                    </p>
                  </div>
                  {isActive && <CheckCircle2 className="w-5 h-5 text-blue-600 shrink-0" />}
                </button>
              );
            })}
          </div>
        </GlassCard>

        {/* Gemini API Key */}
        <GlassCard className="bg-white/95" hoverEffect={false}>
          <div className="flex items-center gap-2.5 mb-2 text-slate-800">
            <Key className="w-5 h-5 text-blue-600" />
            <h3 className="text-sm font-semibold">Google Gemini Integration</h3>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed mb-4">
            Specify a Google Gemini API Key to enable dynamic HMI screen design grids and full AI diagnostics. 
            If left blank, NeuroPanel falls back to its built-in rule-based expert diagnostic model.
          </p>

          <div className="flex gap-2">
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Paste your GEMINI_API_KEY here..."
              className="flex-1 bg-slate-50 border border-slate-200/60 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-600 transition-colors"
            />
            <button
              onClick={handleApiKeySubmit}
              disabled={updatingKey || !apiKey.trim()}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 text-white disabled:text-slate-400 font-semibold rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-sm"
            >
              {updatingKey ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : null}
              <span>Save Key</span>
            </button>
          </div>
          
          {updateMessage && (
            <p className="text-[10px] text-blue-600 font-bold mt-2 font-mono">{updateMessage}</p>
          )}
        </GlassCard>

      </div>

      {/* RIGHT: Notifications & Machine thresholds (5 cols) */}
      <div className="lg:col-span-5 space-y-6">
        
        {/* Safety Threshold Sliders */}
        <GlassCard className="bg-white/95" hoverEffect={false}>
          <div className="flex items-center gap-2.5 mb-4 text-slate-800">
            <Sliders className="w-5 h-5 text-blue-600" />
            <h3 className="text-sm font-semibold">Alarm Threshold Tolerances</h3>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1">
                <span>Turbine Temp Limit</span>
                <span className="font-mono text-blue-600">{tempThreshold} °C</span>
              </div>
              <input
                type="range"
                min="70"
                max="120"
                step="0.5"
                value={tempThreshold}
                onChange={(e) => setTempThreshold(Number(e.target.value))}
                className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1">
                <span>Compressor Pressure Limit</span>
                <span className="font-mono text-blue-600">{pressThreshold} bar</span>
              </div>
              <input
                type="range"
                min="5"
                max="15"
                step="0.1"
                value={pressThreshold}
                onChange={(e) => setPressThreshold(Number(e.target.value))}
                className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
            </div>
          </div>
        </GlassCard>

        {/* UI preferences & sound alerts */}
        <GlassCard className="bg-white/95" hoverEffect={false}>
          <div className="flex items-center gap-2.5 mb-4 text-slate-800">
            <Bell className="w-5 h-5 text-blue-600" />
            <h3 className="text-sm font-semibold">Control Center Options</h3>
          </div>

          <div className="space-y-3">
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="w-full flex items-center justify-between p-3 bg-slate-50 border border-slate-200/30 rounded-xl text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100/50"
            >
              <div className="flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-slate-500" />
                <span>Audible Emergency Siren</span>
              </div>
              <span className={`w-10 h-6 rounded-full p-0.5 transition-colors cursor-pointer ${soundEnabled ? 'bg-blue-600' : 'bg-slate-300'}`}>
                <div className={`w-5 h-5 bg-white rounded-full shadow-md transform transition-transform ${soundEnabled ? 'translate-x-4' : 'translate-x-0'}`} />
              </span>
            </button>

            <button
              onClick={() => setAutoFocusEnabled(!autoFocusEnabled)}
              className="w-full flex items-center justify-between p-3 bg-slate-50 border border-slate-200/30 rounded-xl text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100/50"
            >
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-slate-500" />
                <span>Auto-Switch Focus View</span>
              </div>
              <span className={`w-10 h-6 rounded-full p-0.5 transition-colors cursor-pointer ${autoFocusEnabled ? 'bg-blue-600' : 'bg-slate-300'}`}>
                <div className={`w-5 h-5 bg-white rounded-full shadow-md transform transition-transform ${autoFocusEnabled ? 'translate-x-4' : 'translate-x-0'}`} />
              </span>
            </button>
          </div>
        </GlassCard>

      </div>

    </div>
  );
};

export default SettingsPage;
