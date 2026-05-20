import time
import threading
import random
import datetime
import logging
from backend.db.mongo_client import db

logger = logging.getLogger("NeuroPanelSimulation")

# Global simulation state
SIMULATION_RUNNING = False
EMERGENCY_MODE = False
SIMULATION_THREAD = None

# Machines and initial states
MACHINES = {
    "turbine_t100": {
        "id": "turbine_t100",
        "name": "Turbine T-100",
        "type": "Turbine",
        "location": "Power Sector A",
        "status": "Operational",
        "thresholds": {"temp": 95.0, "pressure": 6.0, "voltage_min": 380.0, "voltage_max": 420.0}
    },
    "robot_r10": {
        "id": "robot_r10",
        "name": "Robot Arm R-10",
        "type": "Articulated Arm",
        "location": "Assembly Line B",
        "status": "Operational",
        "thresholds": {"temp": 55.0, "pressure": 2.5, "voltage_min": 210.0, "voltage_max": 250.0}
    },
    "compressor_co50": {
        "id": "compressor_co50",
        "name": "Compressor CO-50",
        "type": "Air Compressor",
        "location": "Utility Block C",
        "status": "Operational",
        "thresholds": {"temp": 85.0, "pressure": 10.0, "voltage_min": 380.0, "voltage_max": 420.0}
    }
}

# Seed database with machines if empty
def seed_db():
    try:
        # Seed machines
        if db.machines.count_documents() == 0:
            for m_id, m_data in MACHINES.items():
                db.machines.insert_one(m_data)
            logger.info("Database seeded with default machines.")
        
        # Seed user profiles for demo roles
        if db.users.count_documents() == 0:
            db.users.insert_one({"username": "operator_demo", "role": "operator", "name": "Alex Mercer (Operator)"})
            db.users.insert_one({"username": "engineer_demo", "role": "engineer", "name": "Elena Rostova (Engineer)"})
            db.users.insert_one({"username": "manager_demo", "role": "manager", "name": "Marcus Vance (Manager)"})
            logger.info("Database seeded with default user roles.")

        # Seed custom generated HMI dashboard list
        if db.dashboards.count_documents() == 0:
            db.dashboards.insert_one({
                "machine_id": "turbine_t100",
                "layout": [
                    {"id": "widget_temp", "type": "gauge", "title": "Turbine Core Temp", "sensor": "temp", "w": 4, "h": 3},
                    {"id": "widget_pressure", "type": "chart", "title": "Inlet Pressure", "sensor": "pressure", "w": 8, "h": 3}
                ]
            })
    except Exception as e:
        logger.error(f"Error seeding database: {e}")

seed_db()

def generate_telemetry_point(m_id):
    """Generate telemetry for a machine based on normal vs emergency status."""
    now = datetime.datetime.now().isoformat()
    
    # Base telemetry behavior
    if m_id == "turbine_t100":
        if EMERGENCY_MODE:
            # Emergency: Temp climbs, pressure spikes, voltage fluctuates
            temp = 92.0 + random.uniform(3.0, 15.0)  # Exceeds threshold of 95.0
            pressure = 5.8 + random.uniform(0.3, 1.2)
            voltage = 370.0 - random.uniform(5.0, 20.0)  # Drops below min 380
            speed = 3200 + random.randint(50, 400)
            energy = 16.5 + random.uniform(1.0, 5.0)
        else:
            temp = 72.0 + random.uniform(-2.0, 2.0)
            pressure = 4.8 + random.uniform(-0.2, 0.2)
            voltage = 400.0 + random.uniform(-5.0, 5.0)
            speed = 3000 + random.randint(-50, 50)
            energy = 13.5 + random.uniform(-0.5, 0.5)

    elif m_id == "robot_r10":
        # Mild increase in warning values during emergency
        if EMERGENCY_MODE:
            temp = 51.0 + random.uniform(0.0, 6.0) # warning levels
            pressure = 1.3 + random.uniform(-0.1, 0.1)
            voltage = 230.0 + random.uniform(-10.0, 10.0)
            speed = 145 + random.randint(-15, 15)
            energy = 3.8 + random.uniform(0.0, 1.0)
        else:
            temp = 42.0 + random.uniform(-1.0, 1.0)
            pressure = 1.1 + random.uniform(-0.05, 0.05)
            voltage = 238.0 + random.uniform(-3.0, 3.0)
            speed = 130 + random.randint(-5, 5)
            energy = 2.8 + random.uniform(-0.2, 0.2)

    elif m_id == "compressor_co50":
        if EMERGENCY_MODE:
            temp = 75.0 + random.uniform(2.0, 12.0)
            pressure = 9.8 + random.uniform(0.2, 1.5)  # Exceeds threshold of 10.0
            voltage = 398.0 + random.uniform(-15.0, 15.0)
            speed = 1600 + random.randint(100, 300)
            energy = 28.0 + random.uniform(1.0, 6.0)
        else:
            temp = 68.0 + random.uniform(-1.5, 1.5)
            pressure = 7.5 + random.uniform(-0.3, 0.3)
            voltage = 402.0 + random.uniform(-4.0, 4.0)
            speed = 1450 + random.randint(-30, 30)
            energy = 22.0 + random.uniform(-1.0, 1.0)
            
    else:
        # Generic machine generator
        temp = 50.0 + random.uniform(-5.0, 5.0)
        pressure = 5.0 + random.uniform(-0.5, 0.5)
        voltage = 220.0 + random.uniform(-5.0, 5.0)
        speed = 1000 + random.randint(-100, 100)
        energy = 10.0 + random.uniform(-1.0, 1.0)

    # Ensure format and clean floats
    return {
        "timestamp": now,
        "temp": round(temp, 2),
        "pressure": round(pressure, 2),
        "voltage": round(voltage, 2),
        "speed": int(speed),
        "energy": round(energy, 2)
    }

def check_alarms(m_id, telecom):
    """Compare telemetry with thresholds and register alarms."""
    m_info = MACHINES[m_id]
    thresh = m_info["thresholds"]
    now = datetime.datetime.now().isoformat()
    
    # 1. Temperature check
    if telecom["temp"] > thresh["temp"]:
        # Check if already active temp alert exists for this machine
        existing = db.alerts.find_one({"machine_id": m_id, "type": "High Temperature", "acknowledged": False})
        if not existing:
            alert = {
                "machine_id": m_id,
                "machine_name": m_info["name"],
                "timestamp": now,
                "severity": "critical",
                "type": "High Temperature",
                "message": f"Critical core temperature threshold exceeded! Value: {telecom['temp']}°C (Limit: {thresh['temp']}°C)",
                "acknowledged": False,
                "ai_explanation": "Critical overheating in main chamber. Likely caused by a sudden failure of the auxiliary coolant valve or bearing friction buildup under extreme torque.",
                "ai_recommendation": "IMMEDIATE ACTION: 1. Direct auxiliary bypass pump to engage. 2. Decreasing motor RPM to 1200 or trigger Emergency Stop if temp exceeds 110°C. 3. Dispatch engineer to Assembly Zone 4."
            }
            db.alerts.insert_one(alert)
            log_ai_event("Critical Alert Triggered", f"AI diagnosed High Temp for {m_info['name']}.")

    # 2. Voltage check
    if telecom["voltage"] < thresh["voltage_min"] or telecom["voltage"] > thresh["voltage_max"]:
        existing = db.alerts.find_one({"machine_id": m_id, "type": "Voltage Anomaly", "acknowledged": False})
        if not existing:
            severity = "warning" if not EMERGENCY_MODE else "critical"
            alert = {
                "machine_id": m_id,
                "machine_name": m_info["name"],
                "timestamp": now,
                "severity": severity,
                "type": "Voltage Anomaly",
                "message": f"Voltage fluctuations detected outside safety limits: {telecom['voltage']} V",
                "acknowledged": False,
                "ai_explanation": f"Input line voltage fluctuations. This can cause electrical winding fatigue and motor coils degradation on {m_info['name']}.",
                "ai_recommendation": "Switch power feed to secondary backup transformer. Inspect local surge capacitor C-24."
            }
            db.alerts.insert_one(alert)

    # 3. Pressure check (Compressor specific)
    if telecom["pressure"] > thresh["pressure"]:
        existing = db.alerts.find_one({"machine_id": m_id, "type": "High Pressure", "acknowledged": False})
        if not existing:
            alert = {
                "machine_id": m_id,
                "machine_name": m_info["name"],
                "timestamp": now,
                "severity": "critical",
                "type": "High Pressure",
                "message": f"Overpressure event in air receiver tank: {telecom['pressure']} bar",
                "acknowledged": False,
                "ai_explanation": "Discharge flow throttling or pressure relief valve failing to actuate.",
                "ai_recommendation": "1. Bleed release valve V-9 manually. 2. Turn off primary stage motor."
            }
            db.alerts.insert_one(alert)

def log_ai_event(event_type, details):
    db.ai_logs.insert_one({
        "timestamp": datetime.datetime.now().isoformat(),
        "event_type": event_type,
        "details": details
    })

def simulation_loop():
    """Background simulator execution loop."""
    global SIMULATION_RUNNING, EMERGENCY_MODE
    logger.info("Telemetry simulator thread started.")
    
    while SIMULATION_RUNNING:
        try:
            for m_id in MACHINES.keys():
                telecom = generate_telemetry_point(m_id)
                
                # Retrieve existing history
                history = db.sensor_data.find({"machine_id": m_id})
                
                # Keep history capped at 40 readings to avoid bloat and support clean scrolling graphs
                if len(history) >= 40:
                    # Delete the oldest records
                    sorted_hist = sorted(history, key=lambda x: x.get("timestamp", ""))
                    to_delete = len(history) - 39
                    for i in range(to_delete):
                        db.sensor_data.delete_many({"_id": sorted_hist[i]["_id"]})
                
                # Save new telemetry point
                data_doc = {
                    "machine_id": m_id,
                    **telecom
                }
                db.sensor_data.insert_one(data_doc)
                
                # Check alarm conditions
                check_alarms(m_id, telecom)
                
            # Simulate general info logs/predictive reports occasionally
            if random.random() < 0.1 and not EMERGENCY_MODE:
                # Insert informational alert
                m_choice = random.choice(list(MACHINES.values()))
                info_alert = {
                    "machine_id": m_choice["id"],
                    "machine_name": m_choice["name"],
                    "timestamp": datetime.datetime.now().isoformat(),
                    "severity": "info",
                    "type": "Predictive Maintenance Advice",
                    "message": f"Routine calibration is recommended for {m_choice['name']} in 72 operating hours.",
                    "acknowledged": False,
                    "ai_explanation": "Vibration levels have increased by 4.2% over the last 30 days, indicating slight shaft misalignment.",
                    "ai_recommendation": "Plan standard laser shaft alignment check during next scheduled weekend shutdown."
                }
                db.alerts.insert_one(info_alert)

        except Exception as e:
            logger.error(f"Error in simulation loop: {e}")
            
        time.sleep(2)  # Update every 2 seconds

def start_simulation():
    global SIMULATION_RUNNING, SIMULATION_THREAD
    if not SIMULATION_RUNNING:
        SIMULATION_RUNNING = True
        SIMULATION_THREAD = threading.Thread(target=simulation_loop, daemon=True)
        SIMULATION_THREAD.start()
        logger.info("Simulation engine initiated.")

def stop_simulation():
    global SIMULATION_RUNNING
    SIMULATION_RUNNING = False
    logger.info("Simulation engine stopped.")

def trigger_emergency():
    global EMERGENCY_MODE
    EMERGENCY_MODE = True
    logger.warning("EMERGENCY MODE ACTIVATED in Simulator.")
    
    # Inject immediate critical alarm to demonstrate adaptive UI focus mode instantly
    now = datetime.datetime.now().isoformat()
    alert = {
        "machine_id": "turbine_t100",
        "machine_name": "Turbine T-100",
        "timestamp": now,
        "severity": "critical",
        "type": "Thermal Runaway Emergency",
        "message": "EMERGENCY: Thermal runaway detected! Turbine core temperatures rising out of control (>108°C)",
        "acknowledged": False,
        "ai_explanation": "Cooling lines pressure drop has caused immediate vapor lock. Liquid helium coolant is flow-restricted.",
        "ai_recommendation": "1. Deploy emergency helium reservoir valves. 2. Shut down main turbine load grid feed. 3. Sound physical facility alarm."
    }
    db.alerts.insert_one(alert)
    log_ai_event("Emergency Mode Triggered", "Operator triggered system-wide Emergency Mode.")

def deactivate_emergency():
    global EMERGENCY_MODE
    EMERGENCY_MODE = False
    logger.info("Emergency mode deactivated. Returning to normal telemetry limits.")
    
    # Clear critical alarms from emergency to reset demo
    db.alerts.delete_many({"type": "Thermal Runaway Emergency"})
    log_ai_event("Emergency Mode Reset", "System returned to normal operational limits.")
