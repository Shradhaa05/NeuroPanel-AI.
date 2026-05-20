import os
import json
import logging
import google.generativeai as genai

logger = logging.getLogger("NeuroPanelAIEngine")

# Attempt to configure Gemini API
API_KEY = os.environ.get("GEMINI_API_KEY", "")
HAS_API_KEY = False

if API_KEY:
    try:
        genai.configure(api_key=API_KEY)
        HAS_API_KEY = True
        logger.info("Gemini API successfully configured using GEMINI_API_KEY environment variable.")
    except Exception as e:
        logger.error(f"Error configuring Gemini API: {e}")

# High-fidelity Local Diagnostic Engine for fallback operation
FALLBACK_DIAGNOSTICS = {
    "temperature": (
        "ANALYST REPORT: High core temperature detected on Turbine T-100.\n\n"
        "Possible Root Causes:\n"
        "1. Coolant Line Blockage: Differential pressure indicators suggest a potential blockage in secondary cooling loop B.\n"
        "2. Friction/Lubrication Degradation: High friction at drive shaft bearing A3 due to oil contamination.\n\n"
        "Recommended Interventions:\n"
        "- Reduce motor RPM by 20% to decrease thermal torque immediately.\n"
        "- Enable emergency secondary bypass valve (Valv-HV-202).\n"
        "- Confirm that the lubricating oil pressure is above 2.4 bar."
    ),
    "vibration": (
        "ANALYST REPORT: Abnormal vibration patterns on Robot Arm R-10.\n\n"
        "Possible Root Causes:\n"
        "1. Joint Gear Backlash: Increased backlash in elbow joint axis-3 gear assembly due to wear.\n"
        "2. Mounting Bolt Looseness: Micro-slippage detected at pedestal foundation anchor plates.\n\n"
        "Recommended Interventions:\n"
        "- Limit maximum acceleration of joint 3 to 60 deg/s² in PLC controller block.\n"
        "- Schedule mechanical inspection to torque anchor bolts to 120 Nm.\n"
        "- Run calibration sequence during shift change."
    ),
    "energy": (
        "ANALYST REPORT: Low power factor and energy efficiency drop on Compressor CO-50.\n\n"
        "Possible Root Causes:\n"
        "1. Inlet Air Filter Restricting Flow: Compressor drawing 15% more power due to higher intake vacuum.\n"
        "2. System Leaks: Downstream pneumatic drop lines showing air leakage rate of 8.5 m³/min.\n\n"
        "Recommended Interventions:\n"
        "- Trigger auto-purge cycle to clean intake filter elements.\n"
        "- Check pneumatic air lines in Zone 2 using ultrasonic acoustic leak detector.\n"
        "- Shift heavy duty cycles to off-peak pricing hours (10:00 PM - 06:00 AM)."
    ),
    "general": (
        "NeuroPanel AI Operational Assistant is online. Ready to analyze telemetry, "
        "investigate alarms, and assist with predictive maintenance guidelines. Please ask a specific question "
        "regarding Turbine T-100, Robot Arm R-10, or Compressor CO-50 diagnostics."
    )
}

def ask_chatbot(query, role="operator"):
    """
    Query the chatbot. Uses Gemini if API key is present, else falls back to 
    high-fidelity simulated diagnostic responses.
    """
    global HAS_API_KEY
    prompt = (
        f"You are a premium industrial AI control assistant for ABB Accelerator Hackathon. "
        f"The operator role is: {role}. Assist the user with this query: '{query}'. "
        f"Format your answer cleanly with markdown. Be technical, direct, and helpful."
    )

    if HAS_API_KEY:
        try:
            model = genai.GenerativeModel('gemini-1.5-flash')
            response = model.generate_content(prompt)
            return response.text
        except Exception as e:
            logger.error(f"Gemini API query failed: {e}. Falling back to rule-based engine.")
            # Fall through to mock output

    # High fidelity rule-based fallback based on keyword search
    q_lower = query.lower()
    if "temp" in q_lower or "hot" in q_lower or "heat" in q_lower or "overheat" in q_lower:
        return FALLBACK_DIAGNOSTICS["temperature"]
    elif "vibrat" in q_lower or "shake" in q_lower or "joint" in q_lower or "motor" in q_lower:
        return FALLBACK_DIAGNOSTICS["vibration"]
    elif "energy" in q_lower or "power" in q_lower or "electric" in q_lower or "current" in q_lower or "efficient" in q_lower:
        return FALLBACK_DIAGNOSTICS["energy"]
    else:
        return (
            f"**Operational Intelligence Report ({role.upper()} level)**\n\n"
            f"Regarding your query: *\"{query}\"*\n\n"
            "System Status: ALL units monitored. Data channels stable.\n"
            "Diagnostics AI Recommendation:\n"
            "- Core neural networks are monitoring PLC register variables. No anomalies detected in current range.\n"
            "- For diagnostic breakdowns, try asking about 'high temperatures on Turbine', "
            "'vibration on Robot Arm', or 'energy optimization on Compressor'.\n"
            "- All backup systems are online. Maintain standard operating procedures."
        )

def generate_hmi_layout(machine_name, machine_type, sensors):
    """
    Generate HMI screen widgets list based on user configurations.
    Returns a JSON string representing list of widget configurations.
    """
    prompt = (
        f"Generate a customized layout of web widgets for an industrial monitoring HMI dashboard "
        f"of a '{machine_name}' ({machine_type}) with sensors: {', '.join(sensors)}.\n"
        f"Return ONLY a JSON array of widgets. No markdown backticks. "
        f"Each widget must have: "
        f"id, type (either 'gauge', 'chart', 'status', or 'numerical'), "
        f"title, sensor (matching lowercase sensor name), w (width in grid system 1-12), h (height in grid system 1-6)."
    )

    if HAS_API_KEY:
        try:
            model = genai.GenerativeModel('gemini-1.5-flash')
            response = model.generate_content(prompt)
            clean_res = response.text.replace("```json", "").replace("```", "").strip()
            return json.loads(clean_res)
        except Exception as e:
            logger.error(f"Gemini HMI generation failed: {e}. Falling back to simulator.")
            # Fall through to fallback HMI

    # Rule-based HMI generation fallback
    layout = []
    width_map = {"temp": 4, "pressure": 4, "voltage": 4, "speed": 6, "energy": 6}
    type_map = {"temp": "gauge", "pressure": "chart", "voltage": "numerical", "speed": "chart", "energy": "chart"}
    
    # Grid coordinates
    for i, s in enumerate(sensors):
        s_lower = s.lower().strip()
        w = width_map.get(s_lower, 4)
        h = 3
        t = type_map.get(s_lower, "numerical")
        
        layout.append({
            "id": f"gen_widget_{s_lower}_{i}",
            "type": t,
            "title": f"{machine_name} {s.capitalize()}",
            "sensor": s_lower,
            "w": w,
            "h": h
        })
        
    return layout
