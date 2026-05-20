import React from 'react';
import { ArrowRight, ShieldAlert, Cpu, Activity, Brain, Server } from 'lucide-react';
import { motion } from 'framer-motion';

const LandingPage = ({ onEnter }) => {
  return (
    <div className="relative min-h-screen blueprint-grid flex flex-col justify-between py-12 px-6 lg:px-16 overflow-hidden">
      {/* Soft Glow Ambient Accents */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-blue-100/30 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[45%] h-[45%] bg-cyan-100/20 rounded-full blur-[100px] pointer-events-none" />

      {/* Top Header Row */}
      <header className="relative flex items-center justify-between w-full max-w-7xl mx-auto z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white border border-slate-200/80 shadow-sm flex items-center justify-center text-blue-600 font-bold text-lg">
            N
          </div>
          <div>
            <span className="font-extrabold text-base tracking-tight text-slate-800">NeuroPanel</span>
            <span className="text-xs font-bold text-blue-600 uppercase ml-1 tracking-wider">AI</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-xs font-medium text-slate-400 bg-white px-3 py-1.5 border border-slate-200/60 rounded-full">
            ABB Accelerator Hackathon
          </span>
        </div>
      </header>

      {/* Hero Body Section */}
      <main className="relative w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-16 items-center my-16 z-10">
        {/* Left Hand: Typography and Trigger */}
        <div className="lg:col-span-6 space-y-8 text-left">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-4"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-blue-700 text-[10px] font-bold uppercase tracking-wider">
              <Brain className="w-3.5 h-3.5" /> Next-Gen HMI & Alarm Filter
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-slate-800 tracking-tight leading-[1.1]">
              The Future of <br />
              <span className="bg-gradient-to-r from-blue-600 via-cyan-500 to-blue-600 bg-clip-text text-transparent">
                Intelligent Control
              </span>
            </h1>
            <p className="text-base text-slate-500 leading-relaxed max-w-xl">
              An AI-powered adaptive industrial HMI dashboard designed for ABB smart factories. 
              Intelligently filters alarm overload, auto-generates custom HMI layouts, and adapts 
              interfaces dynamically during critical plant emergencies.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex items-center gap-4 flex-wrap"
          >
            <button
              onClick={onEnter}
              className="group px-7 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold shadow-md shadow-blue-600/10 hover:shadow-lg hover:shadow-blue-600/25 flex items-center gap-2 transition-all duration-300 transform active:scale-95"
            >
              <span>Launch Control System</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
            <span className="text-xs font-mono text-slate-400">
              Ver: 1.0.0 // Simulated IoT Feed
            </span>
          </motion.div>
        </div>

        {/* Right Hand: Interactive Simulated Dashboard Preview */}
        <div className="lg:col-span-6 flex justify-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.92, rotateY: 10 }}
            animate={{ opacity: 1, scale: 1, rotateY: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="w-full max-w-lg aspect-[4/3] glass-panel rounded-3xl p-6 shadow-premium relative overflow-hidden"
          >
            {/* Header Mockup */}
            <div className="flex items-center justify-between border-b border-slate-200/50 pb-4 mb-4">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] font-bold font-mono tracking-wider text-slate-400 uppercase">SYS_GRID_A: ACTIVE</span>
              </div>
              <div className="flex gap-1">
                <span className="w-2 h-2 rounded-full bg-slate-200" />
                <span className="w-2 h-2 rounded-full bg-slate-200" />
                <span className="w-2 h-2 rounded-full bg-slate-200" />
              </div>
            </div>

            {/* Simulated Gauges */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="bg-white/80 border border-slate-100 rounded-2xl p-4 flex flex-col justify-between">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Core Temperature</span>
                <span className="text-2xl font-bold font-mono text-slate-800 mt-2">74.2 °C</span>
                <div className="w-full bg-slate-100 h-1 rounded-full mt-3 overflow-hidden">
                  <div className="bg-blue-600 h-full w-[70%]" />
                </div>
              </div>
              <div className="bg-white/80 border border-slate-100 rounded-2xl p-4 flex flex-col justify-between">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Energy Efficiency</span>
                <span className="text-2xl font-bold font-mono text-cyan-600 mt-2">94.8 %</span>
                <div className="w-full bg-slate-100 h-1 rounded-full mt-3 overflow-hidden">
                  <div className="bg-cyan-500 h-full w-[94%]" />
                </div>
              </div>
            </div>

            {/* Bottom Chart Wave Mockup */}
            <div className="bg-white/80 border border-slate-100 rounded-2xl p-4 h-28 flex flex-col justify-between overflow-hidden">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Motor Speed (RPM)</span>
                <span className="text-xs font-mono font-bold text-slate-600">3014 RPM</span>
              </div>
              <div className="w-full h-12 flex items-end gap-1 px-1">
                {[45, 60, 48, 55, 75, 62, 58, 68, 50, 70, 85, 90, 75, 80, 68, 62, 70, 78, 65, 72].map((val, idx) => (
                  <div 
                    key={idx} 
                    className="flex-1 bg-gradient-to-t from-blue-500/80 to-blue-300 rounded-sm"
                    style={{ height: `${val}%` }}
                  />
                ))}
              </div>
            </div>

            {/* Floating Critical Alert Glow overlay concept */}
            <div className="absolute bottom-4 right-4 bg-red-50 border border-red-200/80 rounded-xl p-3 shadow-md flex items-center gap-2 max-w-xs animate-glow-red select-none">
              <ShieldAlert className="w-4 h-4 text-red-500" />
              <div className="text-[9px] text-red-800 leading-tight">
                <span className="font-bold">Critical Alarm Filtered</span>
                <p>Turbine Core Temp &gt; 95°C. Cooling loop bypass suggested by AI.</p>
              </div>
            </div>
          </motion.div>
        </div>
      </main>

      {/* Feature Highlight Row */}
      <section className="relative w-full max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 mt-6 z-10">
        <div className="bg-white/70 border border-slate-200/40 rounded-2xl p-5 flex gap-4 items-start shadow-sm">
          <div className="p-3 bg-blue-50 rounded-xl text-blue-600">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800 text-sm">Smart AI Prioritization</h3>
            <p className="text-xs text-slate-500 mt-1">
              Mitigates alert storm overload. Translates raw telemetry faults into causes and direct remediation suggestions.
            </p>
          </div>
        </div>

        <div className="bg-white/70 border border-slate-200/40 rounded-2xl p-5 flex gap-4 items-start shadow-sm">
          <div className="p-3 bg-cyan-50 rounded-xl text-cyan-600">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800 text-sm">Adaptive Dashboard</h3>
            <p className="text-xs text-slate-500 mt-1">
              UI structures automatically reorganize during crisis. Highlights critical telemetry, hides non-essential data.
            </p>
          </div>
        </div>

        <div className="bg-white/70 border border-slate-200/40 rounded-2xl p-5 flex gap-4 items-start shadow-sm">
          <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600">
            <Server className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800 text-sm">AI-Generated HMI Screens</h3>
            <p className="text-xs text-slate-500 mt-1">
              Provide sensor parameters, and the built-in Gemini engine constructs customized layout screens in real-time.
            </p>
          </div>
        </div>
      </section>

      {/* Footer copyright */}
      <footer className="relative w-full max-w-7xl mx-auto text-center mt-12 text-[10px] text-slate-400 font-mono z-10">
        &copy; 2026 NeuroPanel AI // Developed for ABB Accelerator Hackathon // Standard Web Sandbox
      </footer>
    </div>
  );
};

export default LandingPage;
