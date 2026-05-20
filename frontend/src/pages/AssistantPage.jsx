import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, Sparkles, Brain, RefreshCw, ChevronRight, MicOff, MessageSquare } from 'lucide-react';
import GlassCard from '../components/GlassCard';

const AssistantPage = ({ role = 'operator' }) => {
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      text: "NeuroPanel Industrial Intelligence system online. How can I assist with your telemetry checks, alerts analysis, or predictive maintenance logs today?",
      timestamp: new Date()
    }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [listeningText, setListeningText] = useState('');
  
  const chatEndRef = useRef(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = async (textToSend) => {
    const text = textToSend || query;
    if (!text.trim()) return;

    // Add user message
    const userMsg = { sender: 'user', text, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setQuery('');
    setIsTyping(true);

    try {
      const res = await fetch('http://localhost:5001/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: text, role })
      });
      const data = await res.json();
      
      // AI response
      setMessages(prev => [...prev, {
        sender: 'ai',
        text: data.reply,
        timestamp: new Date()
      }]);
    } catch (err) {
      console.error("Error communicating with AI assistant:", err);
      setMessages(prev => [...prev, {
        sender: 'ai',
        text: "System offline. Unable to connect to diagnostic server. Please verify Flask backend service is active.",
        timestamp: new Date()
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  // Simulating Voice UI command interface
  const handleVoiceClick = () => {
    if (isListening) {
      setIsListening(false);
      return;
    }
    
    setIsListening(true);
    setListeningText("Listening...");
    
    // Simulate speech-to-text input after 3 seconds
    const simulatedCommands = [
      "Check Turbine T-100 temperature anomaly checklist",
      "Optimize Compressor energy efficiency load scheduling",
      "Analyze current alert levels"
    ];
    const chosenCommand = simulatedCommands[Math.floor(Math.random() * simulatedCommands.length)];
    
    setTimeout(() => {
      setListeningText(`" ${chosenCommand} "`);
    }, 1500);

    setTimeout(() => {
      setIsListening(false);
      handleSend(chosenCommand);
    }, 3500);
  };

  const quickPrompts = [
    { label: "Turbine Temperature Check", text: "Explain high temperature on Turbine T-100 and give actions" },
    { label: "Robot Arm Vibration Analysis", text: "Troubleshoot abnormal vibration levels on Robot Arm R-10" },
    { label: "Compressor Energy Optimization", text: "Provide energy saving recommendations for Compressor CO-50" }
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      
      {/* LEFT: Assistant Chat Window (8 cols) */}
      <div className="lg:col-span-8 space-y-4">
        <GlassCard className="p-0 overflow-hidden flex flex-col h-[550px] bg-white/95" hoverEffect={false}>
          {/* Header */}
          <div className="border-b border-slate-200/50 p-4 flex items-center justify-between bg-slate-50/50">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-blue-50 border border-blue-100 text-blue-600 rounded-xl">
                <Brain className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-800">Operational AI Diagnostics</h3>
                <span className="text-[9px] font-mono text-slate-400">GEMINI INDUSTRIAL NEURAL MODEL // ACTIVE</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-mono text-slate-500 uppercase">{role} access</span>
            </div>
          </div>

          {/* Messages area */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.map((msg, idx) => (
              <div 
                key={idx}
                className={`flex gap-3 max-w-[85%] ${msg.sender === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
              >
                <div className={`p-2.5 h-10 w-10 shrink-0 rounded-xl flex items-center justify-center border font-bold text-xs ${
                  msg.sender === 'user' 
                    ? 'bg-blue-600 border-blue-600 text-white shadow-md' 
                    : 'bg-white border-slate-200/60 text-slate-700 shadow-sm'
                }`}>
                  {msg.sender === 'user' ? 'OP' : 'AI'}
                </div>
                <div className={`rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                  msg.sender === 'user' 
                    ? 'bg-blue-50/60 border border-blue-100/50 text-slate-800' 
                    : 'bg-white border border-slate-200/50 text-slate-700 shadow-sm font-light'
                }`}>
                  {msg.sender === 'ai' ? (
                    <div className="prose prose-xs text-slate-700 whitespace-pre-wrap">
                      {msg.text}
                    </div>
                  ) : (
                    <p className="font-medium">{msg.text}</p>
                  )}
                  <span className="text-[8px] text-slate-400 block mt-2 text-right">
                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </span>
                </div>
              </div>
            ))}
            
            {isTyping && (
              <div className="flex gap-3 max-w-[85%] mr-auto">
                <div className="p-2.5 h-10 w-10 shrink-0 rounded-xl flex items-center justify-center border bg-white border-slate-200/60 text-slate-400">
                  <RefreshCw className="w-4 h-4 animate-spin" />
                </div>
                <div className="bg-slate-100 border border-slate-200/20 rounded-2xl px-4 py-3 text-xs flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Voice active listening banner */}
          {isListening && (
            <div className="bg-blue-50/80 border-t border-blue-100 p-3 text-center flex items-center justify-center gap-4 transition-all duration-300">
              <div className="flex gap-1 items-center">
                <span className="w-1 h-3 bg-blue-500 rounded animate-pulse" style={{ animationDelay: '0ms' }} />
                <span className="w-1 h-5 bg-blue-600 rounded animate-pulse" style={{ animationDelay: '200ms' }} />
                <span className="w-1 h-2 bg-blue-500 rounded animate-pulse" style={{ animationDelay: '400ms' }} />
                <span className="w-1 h-4 bg-blue-600 rounded animate-pulse" style={{ animationDelay: '600ms' }} />
              </div>
              <span className="text-xs font-semibold text-blue-800 font-mono">{listeningText}</span>
            </div>
          )}

          {/* Input form */}
          <div className="border-t border-slate-200/50 p-4 flex items-center gap-3 bg-white">
            <button
              onClick={handleVoiceClick}
              className={`p-3 rounded-xl border transition-all ${
                isListening 
                  ? 'bg-red-50 text-red-500 border-red-200 animate-pulse' 
                  : 'bg-slate-50 text-slate-500 border-slate-200/60 hover:bg-slate-100'
              }`}
              title="Voice Command Mode"
            >
              <Mic className="w-4 h-4" />
            </button>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask Diagnostic AI (e.g. 'Troubleshoot cooling line on Turbine T-100')..."
              className="flex-1 bg-slate-50 border border-slate-200/60 rounded-xl px-4 py-3 text-xs focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 transition-colors"
            />
            <button
              onClick={() => handleSend()}
              className="p-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-md hover:shadow-lg transition-all"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </GlassCard>
      </div>

      {/* RIGHT: Quick Preset Prompts & Instructions (4 cols) */}
      <div className="lg:col-span-4 space-y-6">
        <GlassCard className="bg-white/95" hoverEffect={false}>
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4.5 h-4.5 text-blue-600" />
            <h4 className="text-sm font-semibold text-slate-800">Quick Diagnostic Presets</h4>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed mb-4">
            Click any telemetry troubleshooting preset below to automatically generate AI diagnostic steps:
          </p>
          <div className="space-y-2">
            {quickPrompts.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(prompt.text)}
                className="w-full text-left p-3 bg-slate-50 hover:bg-blue-50/50 border border-slate-200/50 rounded-xl text-xs text-slate-600 hover:text-blue-800 transition-colors flex items-center justify-between group"
              >
                <span>{prompt.label}</span>
                <ChevronRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            ))}
          </div>
        </GlassCard>

        <GlassCard className="bg-gradient-to-tr from-cyan-50/20 to-blue-50/20 border-blue-100" hoverEffect={false}>
          <div className="flex items-center gap-2 mb-2 text-blue-700">
            <MessageSquare className="w-4 h-4" />
            <h4 className="text-xs font-bold uppercase tracking-wider">Voice Control Sandbox</h4>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Clicking the <span className="font-bold">Mic</span> button simulates operator speech-to-text commands. You can instruct the neural agent to:
          </p>
          <ul className="text-[11px] text-slate-500 space-y-1 list-disc list-inside mt-3">
            <li>Check Turbine T-100 temperature</li>
            <li>Analyze Compressor efficiency levels</li>
            <li>Investigate active alerts</li>
          </ul>
        </GlassCard>
      </div>

    </div>
  );
};

export default AssistantPage;
