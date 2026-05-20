import React, { useState, useEffect } from 'react';
import { LayoutDashboard, MessageSquare, BarChart3, Layers, Settings, LogOut, Menu, X, ShieldAlert, Brain, Map } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Pages import
import LandingPage from './pages/LandingPage';
import DashboardPage from './pages/DashboardPage';
import AssistantPage from './pages/AssistantPage';
import AnalyticsPage from './pages/AnalyticsPage';
import HMIGeneratorPage from './pages/HMIGeneratorPage';
import SettingsPage from './pages/SettingsPage';
import DigitalTwinPage from './pages/DigitalTwinPage';

function App() {
  const [activePage, setActivePage] = useState('landing');
  const [role, setRole] = useState('operator');
  const [isEmergency, setIsEmergency] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Poll emergency status from Flask backend
  const checkEmergencyStatus = async () => {
    try {
      const res = await fetch('http://localhost:5001/api/emergency/status');
      const data = await res.json();
      setIsEmergency(data.emergency_mode);
    } catch (err) {
      console.warn("Backend API not reachable. Operating in local mode.");
    }
  };

  useEffect(() => {
    checkEmergencyStatus();
    const interval = setInterval(checkEmergencyStatus, 4000);
    return () => clearInterval(interval);
  }, []);

  const menuItems = [
    { id: 'dashboard', label: 'Adaptive HMI', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'map', label: 'Digital Twin', icon: <Map className="w-4 h-4" /> },
    { id: 'assistant', label: 'AI Diagnostics', icon: <Brain className="w-4 h-4" /> },
    { id: 'analytics', label: 'Plant Analytics', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'hmi', label: 'HMI Scaffold', icon: <Layers className="w-4 h-4" /> },
    { id: 'settings', label: 'System Settings', icon: <Settings className="w-4 h-4" /> }
  ];

  const getRoleLabel = () => {
    switch (role) {
      case 'engineer': return 'Elena Rostova (Engineer)';
      case 'manager': return 'Marcus Vance (Manager)';
      case 'operator':
      default: return 'Alex Mercer (Operator)';
    }
  };

  // Switch pages inside transition wrap
  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage role={role} isEmergency={isEmergency} toggleEmergency={setIsEmergency} />;
      case 'map':
        return <DigitalTwinPage isEmergency={isEmergency} toggleEmergency={setIsEmergency} />;
      case 'assistant':
        return <AssistantPage role={role} />;
      case 'analytics':
        return <AnalyticsPage />;
      case 'hmi':
        return <HMIGeneratorPage />;
      case 'settings':
        return <SettingsPage role={role} onChangeRole={setRole} />;
      default:
        return <DashboardPage role={role} isEmergency={isEmergency} toggleEmergency={setIsEmergency} />;
    }
  };

  if (activePage === 'landing') {
    return <LandingPage onEnter={() => setActivePage('dashboard')} />;
  }

  return (
    <div className={`min-h-screen flex text-slate-800 ${isEmergency ? 'bg-red-50/5' : 'bg-slate-50/30'}`}>
      
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white/80 backdrop-blur-md border-b border-slate-200/50 flex items-center justify-between px-6 z-30">
        <div className="flex items-center gap-2">
          <span className="font-extrabold text-sm tracking-tight text-slate-800">NeuroPanel</span>
          <span className="text-[10px] font-bold text-blue-600 uppercase">AI</span>
        </div>
        <button 
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 hover:bg-slate-100 rounded-lg text-slate-600"
        >
          {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside className={`fixed inset-y-0 left-0 w-64 bg-white/95 border-r border-slate-200/50 flex flex-col justify-between p-6 z-40 transform transition-transform duration-300 lg:translate-x-0 lg:static lg:h-screen ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="space-y-8">
          
          {/* Logo brand */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white font-extrabold text-base shadow-sm">
              N
            </div>
            <div>
              <span className="font-extrabold text-sm tracking-tight text-slate-800">NeuroPanel</span>
              <span className="text-[10px] font-bold text-blue-600 uppercase ml-1 tracking-wider">AI</span>
            </div>
          </div>

          {/* Emergency Alert indicator in sidebar */}
          {isEmergency && (
            <motion.div 
              initial={{ scale: 0.95 }}
              animate={{ scale: [0.95, 1, 0.95] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="bg-red-50 border border-red-200 rounded-2xl p-3.5 flex gap-2.5 items-center select-none"
            >
              <ShieldAlert className="w-5 h-5 text-red-600 shrink-0" />
              <div className="text-[10px] text-red-800 leading-tight">
                <span className="font-bold block">Plant Emergency</span>
                <span>Focus mode active.</span>
              </div>
            </motion.div>
          )}

          {/* Navigation Links */}
          <nav className="space-y-1.5 text-left">
            {menuItems.map(item => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActivePage(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                    isActive 
                      ? 'bg-blue-50 text-blue-700 shadow-sm' 
                      : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* User profile details at bottom */}
        <div className="space-y-4">
          <div className="border-t border-slate-100 pt-4 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-xs text-slate-500">
              {role[0].toUpperCase()}
            </div>
            <div className="text-left overflow-hidden">
              <span className="text-xs font-bold text-slate-800 block truncate">{getRoleLabel()}</span>
              <span className="text-[9px] text-slate-400 font-mono block uppercase">{role} profile</span>
            </div>
          </div>
          <button 
            onClick={() => setActivePage('landing')}
            className="w-full flex items-center gap-2 px-4 py-2 hover:bg-slate-50 rounded-xl text-[11px] font-semibold text-slate-400 hover:text-slate-600 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Exit Dashboard</span>
          </button>
        </div>
      </aside>

      {/* Main Content Layout Container */}
      <main className="flex-1 flex flex-col min-w-0 pt-16 lg:pt-0 overflow-y-auto max-h-screen">
        <div className="p-6 lg:p-10 max-w-7xl mx-auto w-full space-y-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >
              {renderPage()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

export default App;
