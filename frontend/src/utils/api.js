// API Client with automatic browser-side high-fidelity simulation fallback

const API_BASE = 'http://localhost:5001/api';

// In-memory states for offline fallback simulation
let fallbackEmergencyMode = false;
let acknowledgedAlerts = new Set();

// Mock machine configurations
const MACHINES = {
  turbine_t100: { name: 'Turbine T-100', type: 'Power System', baseTemp: 78, basePress: 4.8, baseEnergy: 13.5, baseSpeed: 3000 },
  pump_p12: { name: 'Water Feed Pump P-12', type: 'Pump Subsystem', baseTemp: 44, basePress: 6.2, baseEnergy: 4.1, baseSpeed: 1700 },
  cooling_c5: { name: 'Cooling Line C-5', type: 'Cooling Unit', baseTemp: 18, basePress: 3.1, baseEnergy: 9.8, baseSpeed: 0 },
  compressor_co50: { name: 'Compressor CO-50', type: 'Pneumatic Motor', baseTemp: 82, basePress: 8.5, baseEnergy: 22.0, baseSpeed: 1450 },
  robot_r10: { name: 'Robot Arm R-10', type: 'Sensor Zone', baseTemp: 32, basePress: 0.0, baseEnergy: 2.8, baseSpeed: 45 }
};

// Generate simulated live telemetry point
const generateMockTelemetry = (isEmergency) => {
  const data = {};
  const jitter = (range) => (Math.random() - 0.5) * range;

  Object.entries(MACHINES).forEach(([id, m]) => {
    let temp = m.baseTemp + jitter(1.5);
    let press = m.basePress + jitter(0.2);
    let energy = m.baseEnergy + jitter(0.5);
    let speed = m.baseSpeed + Math.round(jitter(15));
    let vibration = 1.2 + Math.random() * 0.8;

    // Simulate emergency anomalies
    if (isEmergency) {
      if (id === 'turbine_t100') {
        temp = 98.4 + jitter(0.8); // Critical thermal overload
        energy = 16.8 + jitter(0.3);
      } else if (id === 'cooling_c5') {
        press = 1.1 + jitter(0.1); // Pressure drop
        temp = 32.4 + jitter(0.5);
      }
    } else {
      // Normal minor warning anomalies
      if (id === 'compressor_co50') {
        press = 9.8 + jitter(0.1); // Warning pressure threshold
      } else if (id === 'robot_r10') {
        vibration = 4.8 + Math.random() * 0.4; // Warning vibration threshold
      }
    }

    data[id] = {
      timestamp: new Date().toISOString(),
      machine_id: id,
      temp: parseFloat(temp.toFixed(1)),
      temperature: parseFloat(temp.toFixed(1)),
      pressure: parseFloat(Math.max(0, press).toFixed(2)),
      energy: parseFloat(energy.toFixed(1)),
      speed: Math.max(0, speed),
      vibration: parseFloat(vibration.toFixed(2))
    };
  });

  return data;
};

// Generate mock telemetry historical series (20 points)
const generateMockHistory = (machineId, isEmergency) => {
  const history = [];
  const base = MACHINES[machineId] || MACHINES.turbine_t100;
  const time = Date.now();

  for (let i = 19; i >= 0; i--) {
    const ts = new Date(time - i * 10000).toISOString();
    const jitter = (range) => (Math.random() - 0.5) * range;

    let temp = base.baseTemp + jitter(3.0);
    let press = base.basePress + jitter(0.4);
    let energy = base.baseEnergy + jitter(1.0);
    let speed = base.baseSpeed + Math.round(jitter(40));

    if (isEmergency) {
      if (machineId === 'turbine_t100') {
        temp = 85 + (i * 0.7) + jitter(0.5); // Rising temp
      } else if (machineId === 'cooling_c5') {
        press = 3.0 - (i * 0.1) + jitter(0.1); // Falling press
      }
    }

    history.push({
      timestamp: ts,
      temp: parseFloat(temp.toFixed(1)),
      temperature: parseFloat(temp.toFixed(1)),
      pressure: parseFloat(Math.max(0, press).toFixed(2)),
      energy: parseFloat(energy.toFixed(1)),
      speed: Math.max(0, speed)
    });
  }
  return history;
};

// Generate active alerts
const generateMockAlerts = (isEmergency) => {
  const list = [];
  
  if (isEmergency) {
    if (!acknowledgedAlerts.has('alert_turbine_overload')) {
      list.push({
        _id: 'alert_turbine_overload',
        severity: 'critical',
        machine_id: 'turbine_t100',
        machine_name: 'Turbine T-100',
        type: 'Thermal Overload Anomaly',
        message: 'Critical stator temperature detected: 98.4°C exceeding maximum bounds.',
        ai_explanation: 'Active cooling loops have breached, leading to rapid heat expansion inside the turbine bearing casing.',
        ai_recommendation: 'Open secondary coolant feed line P-12, decouple primary bus grid load by 40% immediately.',
        timestamp: new Date(Date.now() - 45000).toISOString(),
        acknowledged: false
      });
    }
    if (!acknowledgedAlerts.has('alert_cooling_breach')) {
      list.push({
        _id: 'alert_cooling_breach',
        severity: 'critical',
        machine_id: 'cooling_c5',
        machine_name: 'Cooling Line C-5',
        type: 'Flow Anomaly',
        message: 'Coolant line pressure drop detected: 1.1 bar.',
        ai_explanation: 'Primary feed pump motor cavitation has blocked backflow valves, reducing loop replenishment rates.',
        ai_recommendation: 'Initiate emergency coolant line flushing to displace trapped air pockets.',
        timestamp: new Date(Date.now() - 30000).toISOString(),
        acknowledged: false
      });
    }
  } else {
    // Standard warnings
    if (!acknowledgedAlerts.has('alert_compressor_pressure')) {
      list.push({
        _id: 'alert_compressor_pressure',
        severity: 'warning',
        machine_id: 'compressor_co50',
        machine_name: 'Compressor CO-50',
        type: 'High Discharge Pressure',
        message: 'Intake filter obstruction risk detected. Current pressure: 9.8 bar.',
        ai_explanation: 'Differential pressure sensors show slight particle loading in intake screens.',
        ai_recommendation: 'Plan filter replacement during next scheduled weekend maintenance window.',
        timestamp: new Date(Date.now() - 120000).toISOString(),
        acknowledged: false
      });
    }
    if (!acknowledgedAlerts.has('alert_robot_vibration')) {
      list.push({
        _id: 'alert_robot_vibration',
        severity: 'warning',
        machine_id: 'robot_r10',
        machine_name: 'Robot Arm R-10',
        type: 'Predictive Joint wear',
        message: 'Axis-3 vibration velocity elevated: 4.8 mm/s.',
        ai_explanation: 'Harmonic vibrations have increased by 6.2% over 30 operating hours, suggesting slight bearing wear.',
        ai_recommendation: 'Schedule axis joint grease replenishment within 72 operating hours.',
        timestamp: new Date(Date.now() - 600000).toISOString(),
        acknowledged: false
      });
    }
  }

  return list;
};

// Generic safe fetch handler
const safeFetch = async (url, options = {}, mockFallback) => {
  try {
    const res = await fetch(url, options);
    if (!res.ok) throw new Error(`HTTP Error ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn(`API Connection failed for ${url}. Fallback to simulated offline data.`);
    return mockFallback();
  }
};

export const api = {
  // 1. Get current emergency state
  getEmergencyStatus: () => {
    return safeFetch(
      `${API_BASE}/emergency/status`,
      {},
      () => ({ emergency_mode: fallbackEmergencyMode })
    );
  },

  // 2. Toggle emergency state
  toggleEmergency: (enable) => {
    fallbackEmergencyMode = enable;
    return safeFetch(
      `${API_BASE}/emergency/toggle`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enable })
      },
      () => ({ emergency_mode: fallbackEmergencyMode })
    );
  },

  // 3. Get current telemetry points
  getTelemetryCurrent: () => {
    return safeFetch(
      `${API_BASE}/telemetry/current`,
      {},
      () => generateMockTelemetry(fallbackEmergencyMode)
    );
  },

  // 4. Get historical telemetry for a machine
  getTelemetryHistory: (machineId) => {
    return safeFetch(
      `${API_BASE}/telemetry/history/${machineId}`,
      {},
      () => generateMockHistory(machineId, fallbackEmergencyMode)
    );
  },

  // 5. Get active alerts list
  getAlerts: () => {
    return safeFetch(
      `${API_BASE}/alerts`,
      {},
      () => generateMockAlerts(fallbackEmergencyMode)
    );
  },

  // 6. Acknowledge an alert
  acknowledgeAlert: (alertId) => {
    acknowledgedAlerts.add(alertId);
    return safeFetch(
      `${API_BASE}/alerts/acknowledge/${alertId}`,
      { method: 'POST' },
      () => ({ success: true, acknowledged: alertId })
    );
  },

  // 7. Get plant analytics summary
  getAnalyticsSummary: () => {
    return safeFetch(
      `${API_BASE}/analytics/summary`,
      {},
      () => ({
        overall_oee: fallbackEmergencyMode ? 62.4 : 94.2,
        energy_draw: fallbackEmergencyMode ? 46.8 : 38.3,
        total_alarms: generateMockAlerts(fallbackEmergencyMode).length,
        anomalies_logged: fallbackEmergencyMode ? 82 : 24,
        historical_oee: [
          { date: 'Mon', OEE: 93 },
          { date: 'Tue', OEE: 94 },
          { date: 'Wed', OEE: 94 },
          { date: 'Thu', OEE: 93 },
          { date: 'Fri', OEE: 95 },
          { date: 'Sat', OEE: 96 },
          { date: 'Sun', OEE: fallbackEmergencyMode ? 62 : 94 }
        ],
        energy_by_zone: [
          { zone: 'Zone A', power: 12.4 },
          { zone: 'Zone B', power: fallbackEmergencyMode ? 24.6 : 14.8 },
          { zone: 'Zone C', power: 11.1 }
        ]
      })
    );
  },

  // 8. Send chat message
  sendChat: (message, apiKey) => {
    return safeFetch(
      `${API_BASE}/chat`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, api_key: apiKey })
      },
      () => {
        const msg = message.toLowerCase();
        let reply = "NeuroPanel AI diagnostic neural networks have evaluated your inquiry. Operational fields are within limits.";
        
        if (msg.includes('cool') || msg.includes('temp') || msg.includes('turbine')) {
          reply = `### 🔍 Thermal Loop Analysis
- **Turbine T-100 Bearing temperature**: Current rating ${fallbackEmergencyMode ? '98.4°C (CRITICAL OVERLOAD)' : '78.2°C (Optimal)'}.
- **Cooling Line C-5 Pressure**: Current rating ${fallbackEmergencyMode ? '1.1 bar (CRITICAL VACUUM BREACH)' : '3.1 bar (Nominal)'}.

**AI Troubleshooting Guide:**
${fallbackEmergencyMode 
  ? '1. Immediately engage standby loop Water Feed Pump P-12.\n2. Command HMI panel to throttle turbine generator speed down to 1200 RPM.\n3. Issue warning clear signal on physical HMI button once bearing temp falls below 85°C.' 
  : '1. No active corrective action required. Monitor stator temperature margins weekly.'}`;
        } else if (msg.includes('vibrat') || msg.includes('robot')) {
          reply = `### 🤖 Robotics Axis-3 Health Insight
- **Robot Arm R-10 Vibration velocity**: Current load is 4.8 mm/s.
- **Root Cause**: Axis-3 harmonic gear mesh lubrication decay (estimated grease lifetime remaining: 72 hours).

**AI Maintenance Recommendation**:
1. Schedule a grease flushing event on Axis-3 within 3 operating days.
2. Monitor joint temperature (currently stable at 32°C).`;
        } else if (msg.includes('emergency') || msg.includes('accident') || msg.includes('alarm')) {
          reply = `### ⚠️ Plant Alarm Matrix Status
Currently tracking **${generateMockAlerts(fallbackEmergencyMode).length} active anomalies**.
- **Priority 1 (Critical)**: ${fallbackEmergencyMode ? 'Turbine Thermal Overload & Coolant Pressure Loss.' : 'None.'}
- **Priority 2 (Warning)**: ${fallbackEmergencyMode ? 'None.' : 'Compressor Discharge Pressure Warning & Robot Arm Axis Vibration.'}

${fallbackEmergencyMode 
  ? '**RECOMMENDED EMERGENCY ACTION**: Shut down Zone B assembly conveyors immediately and redirect hydraulic feeds to secondary manifolds.' 
  : 'All automated safeguard thresholds are running nominal.'}`;
        }

        return { response: reply };
      }
    );
  },

  // 9. Generate custom HMI screen
  generateHMI: (machineName, sensors, apiKey) => {
    return safeFetch(
      `${API_BASE}/hmi/generate`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ machine_name: machineName, sensors, api_key: apiKey })
      },
      () => {
        // Fallback mockup HMI structure
        const layout = sensors.map((s, idx) => {
          let label = s.toUpperCase();
          let unit = 'N/A';
          let min = 0;
          let max = 100;
          let severity = 'normal';

          if (s.includes('temp')) {
            label = 'TEMPERATURE';
            unit = '°C';
            max = 120;
          } else if (s.includes('pres')) {
            label = 'PRESSURE';
            unit = 'bar';
            max = 16;
          } else if (s.includes('speed') || s.includes('rpm')) {
            label = 'MOTOR SPEED';
            unit = 'RPM';
            max = 4000;
          } else if (s.includes('vibrat')) {
            label = 'VIBRATION PROFILE';
            unit = 'mm/s';
            max = 10;
          } else if (s.includes('volt')) {
            label = 'FEED VOLTAGE';
            unit = 'V';
            max = 480;
          }

          return {
            id: `widget_${s}_${idx}`,
            sensor_key: s,
            label,
            widget_type: 'gauge',
            unit,
            min_value: min,
            max_value: max,
            warning_threshold: max * 0.75,
            critical_threshold: max * 0.90,
            column_span: 1,
            row_span: 1
          };
        });

        return {
          machine_name: machineName,
          layout
        };
      }
    );
  },

  // 10. Update API Key
  updateApiKey: (apiKey) => {
    return safeFetch(
      `${API_BASE}/settings/update-key`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ api_key: apiKey })
      },
      () => ({ success: true, api_key_stored: true })
    );
  }
};
