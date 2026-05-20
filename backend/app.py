import os
import logging
from flask import Flask, jsonify, request
from flask_cors import CORS
from backend.db.mongo_client import db
from backend.simulation import (
    start_simulation,
    stop_simulation,
    trigger_emergency,
    deactivate_emergency,
    MACHINES
)
import backend.simulation as sim
import backend.ai_engine as ai

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("NeuroPanelAPI")

app = Flask(__name__)
# Enable CORS for frontend Vite dev environment
CORS(app, resources={r"/api/*": {"origins": "*"}})

# Initialize simulation on module load/startup
start_simulation()

@app.route('/', methods=['GET'])
def home():
    return """
    <html>
        <head>
            <title>NeuroPanel AI Backend</title>
            <style>
                body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; text-align: center; padding-top: 100px; background-color: #f8fafc; color: #334155; }
                a { color: #2563eb; text-decoration: none; font-weight: bold; }
                a:hover { text-decoration: underline; }
            </style>
        </head>
        <body>
            <h1>NeuroPanel AI REST Server is Online</h1>
            <p>This port (5001) serves the backend JSON API feeds.</p>
            <p>To view the main interactive user interface, please open: 
               <a href="http://localhost:5173">http://localhost:5173</a>
            </p>
        </body>
    </html>
    """

@app.route('/api/status', methods=['GET'])
def get_status():
    return jsonify({
        "status": "online",
        "simulation_running": sim.SIMULATION_RUNNING,
        "emergency_mode": sim.EMERGENCY_MODE,
        "database_connected": db.name is not None
    })

@app.route('/api/machines', methods=['GET'])
def get_machines():
    try:
        machines = db.machines.find()
        return jsonify(machines)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/telemetry/current', methods=['GET'])
def get_current_telemetry():
    """Get the absolute latest telemetry point for all machines."""
    try:
        results = {}
        for m_id in MACHINES.keys():
            # Find newest document by sorting by timestamp descending
            history = db.sensor_data.find({"machine_id": m_id})
            if history:
                sorted_hist = sorted(history, key=lambda x: x.get("timestamp", ""), reverse=True)
                results[m_id] = sorted_hist[0]
            else:
                results[m_id] = None
        return jsonify(results)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/telemetry/history/<machine_id>', methods=['GET'])
def get_historical_telemetry(machine_id):
    """Get the full array of historical points for a specific machine."""
    try:
        history = db.sensor_data.find({"machine_id": machine_id})
        # Sort chronologically
        sorted_hist = sorted(history, key=lambda x: x.get("timestamp", ""))
        return jsonify(sorted_hist)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/alerts', methods=['GET'])
def get_alerts():
    """Get all active (unacknowledged) alerts."""
    try:
        alerts = db.alerts.find({"acknowledged": False})
        sorted_alerts = sorted(alerts, key=lambda x: x.get("timestamp", ""), reverse=True)
        return jsonify(sorted_alerts)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/alerts/history', methods=['GET'])
def get_alerts_history():
    """Get all alerts (including acknowledged ones) for timelines."""
    try:
        alerts = db.alerts.find()
        sorted_alerts = sorted(alerts, key=lambda x: x.get("timestamp", ""), reverse=True)
        return jsonify(sorted_alerts)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/alerts/acknowledge/<alert_id>', methods=['POST'])
def acknowledge_alert(alert_id):
    try:
        res = db.alerts.update_one({"_id": alert_id}, {"$set": {"acknowledged": True}})
        if res:
            return jsonify({"success": True, "message": "Alert acknowledged."})
        return jsonify({"error": "Alert not found"}), 404
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/emergency/status', methods=['GET'])
def get_emergency_status():
    return jsonify({
        "emergency_mode": sim.EMERGENCY_MODE
    })

@app.route('/api/emergency/toggle', methods=['POST'])
def toggle_emergency():
    try:
        data = request.json or {}
        enable = data.get("enable", not sim.EMERGENCY_MODE)
        if enable:
            trigger_emergency()
        else:
            deactivate_emergency()
        return jsonify({
            "success": True,
            "emergency_mode": sim.EMERGENCY_MODE
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/chat', methods=['POST'])
def chat():
    try:
        data = request.json or {}
        query = data.get("query", "")
        role = data.get("role", "operator")
        
        if not query:
            return jsonify({"error": "Query parameter is required"}), 400
            
        reply = ai.ask_chatbot(query, role)
        
        # Log chatbot query to DB
        db.ai_logs.insert_one({
            "timestamp": sim.datetime.datetime.now().isoformat(),
            "event_type": "Chat Query",
            "details": f"Role: {role} | Query: {query[:50]}"
        })
        
        return jsonify({"reply": reply})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/hmi/generate', methods=['POST'])
def generate_hmi():
    try:
        data = request.json or {}
        machine_name = data.get("machine_name", "")
        machine_type = data.get("machine_type", "")
        sensors = data.get("sensors", [])
        
        if not machine_name or not sensors:
            return jsonify({"error": "machine_name and sensors list are required"}), 400
            
        layout = ai.generate_hmi_layout(machine_name, machine_type, sensors)
        
        # Save layout to dashboards collection
        machine_id = machine_name.lower().replace(" ", "_").replace("-", "_")
        db.dashboards.update_one(
            {"machine_id": machine_id},
            {"$set": {
                "machine_name": machine_name,
                "machine_type": machine_type,
                "layout": layout
            }},
            upsert=True
        )
        
        return jsonify({
            "success": True,
            "machine_id": machine_id,
            "layout": layout
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/hmi/layout/<machine_id>', methods=['GET'])
def get_hmi_layout(machine_id):
    try:
        dash = db.dashboards.find_one({"machine_id": machine_id})
        if dash:
            return jsonify(dash)
        return jsonify({"error": "Dashboard not found"}), 404
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/analytics/summary', methods=['GET'])
def get_analytics_summary():
    """Get aggregated metrics and recommendations for the analytics dashboard."""
    try:
        # Get count of historical alerts by severity
        all_alerts = db.alerts.find()
        critical_count = len([a for a in all_alerts if a.get("severity") == "critical"])
        warning_count = len([a for a in all_alerts if a.get("severity") == "warning"])
        info_count = len([a for a in all_alerts if a.get("severity") == "info"])
        
        # Calculate mock overall performance index
        perf_index = 94.2 if not sim.EMERGENCY_MODE else 68.5
        
        # Downtime forecasting
        downtime_forecast = "0.5 hrs forecasted for next 48 hrs" if not sim.EMERGENCY_MODE else "IMMEDIATE DOWNTIME HAZARD DETECTED"
        
        # Energy metrics
        total_energy = 0
        for m_id in MACHINES.keys():
            history = db.sensor_data.find({"machine_id": m_id})
            if history:
                # Sum the last energy reading
                sorted_hist = sorted(history, key=lambda x: x.get("timestamp", ""), reverse=True)
                total_energy += sorted_hist[0].get("energy", 0)
        
        return jsonify({
            "critical_alarms": critical_count,
            "warning_alarms": warning_count,
            "info_alarms": info_count,
            "performance_index": perf_index,
            "downtime_forecast": downtime_forecast,
            "total_power_kw": round(total_energy, 1),
            "ai_insights": [
                {
                    "title": "Energy Optimization Opportunity",
                    "description": "Compactor intake load scheduling can reduce peak demand cost by 8%.",
                    "impact": "High Savings"
                },
                {
                    "title": "Predictive Failure Analysis",
                    "description": "Turbine shaft bearing friction indicates maintenance window required in 45 days.",
                    "impact": "Medium Prevention"
                }
            ]
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/settings/update-key', methods=['POST'])
def update_key():
    try:
        data = request.json or {}
        new_key = data.get("api_key", "")
        if new_key:
            os.environ["GEMINI_API_KEY"] = new_key
            ai.API_KEY = new_key
            ai.genai.configure(api_key=new_key)
            ai.HAS_API_KEY = True
            return jsonify({"success": True, "message": "Gemini API key updated."})
        return jsonify({"error": "Empty API key provided"}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    # Start Flask development server
    port = int(os.environ.get("PORT", 5001))
    app.run(host='0.0.0.0', port=port, debug=True)

