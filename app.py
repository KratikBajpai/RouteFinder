from flask import Flask, render_template, request, jsonify
import heapq
import os # Added to handle the server port
from google import genai 

app = Flask(__name__)

# --- GEMINI AI SETUP ---
client = genai.Client(api_key="AIzaSyCQE_sw00fMyuC_6RaFp1q1l3rtG2_AI4E")

# Safety configuration to ensure weather/traffic tips aren't blocked
safety_config = [
    {"category": "HARM_CATEGORY_HARASSMENT", "threshold": "BLOCK_NONE"},
    {"category": "HARM_CATEGORY_HATE_SPEECH", "threshold": "BLOCK_NONE"},
    {"category": "HARM_CATEGORY_SEXUALLY_EXPLICIT", "threshold": "BLOCK_NONE"},
    {"category": "HARM_CATEGORY_DANGEROUS_CONTENT", "threshold": "BLOCK_NONE"},
]

# YOUR ORIGINAL GRAPH (STRICTLY PRESERVED)
graph = {
    'GTNR_RAIL': {'LKO_RAIL': 45}, 'LKO_RAIL': {'GTNR_RAIL': 45, 'ASH_RAIL': 40, 'LKO_ALM_BUS': 55, 'LKO_KSB_BUS': 45, 'ON_RAIL': 65, 'LKO_M_CHB': 35}, 
    'ASH_RAIL': {'LKO_RAIL': 40, 'ON_RAIL': 60}, 'LKO_ALM_BUS': {'LKO_RAIL': 55, 'LKO_KSB_BUS': 50, 'ON_BUS': 85, 'LKO_M_ALMBUS': 35}, 
    'LKO_KSB_BUS': {'LKO_RAIL': 45, 'LKO_ALM_BUS': 50}, 'ON_RAIL': {'LKO_RAIL': 65, 'ASH_RAIL': 60, 'MGW_RAIL': 40, 'CNB_RAIL': 50, 'ON_BUS': 40},
    'MGW_RAIL': {'ON_RAIL': 40, 'CNB_RAIL': 45}, 'ON_BUS': {'LKO_ALM_BUS': 85, 'ON_RAIL': 40, 'CNB_JHK_BUS': 65},
    'CNB_RAIL': {'ON_RAIL': 50, 'MGW_RAIL': 45, 'GOY_RAIL': 40, 'CNB_JHK_BUS': 45, 'CNB_M_CEN': 35}, 'GOY_RAIL': {'CNB_RAIL': 40}, 
    'CNB_JHK_BUS': {'ON_BUS': 65, 'CNB_RAIL': 45, 'CNB_CHN_BUS': 45, 'CNB_M_JHK': 35}, 'CNB_CHN_BUS': {'CNB_JHK_BUS': 45, 'CNB_M_CHU': 35}, 
    'LKO_M_MUN': {'LKO_M_IND': 40}, 'LKO_M_IND': {'LKO_M_MUN': 40, 'LKO_M_BHO': 40}, 'LKO_M_BHO': {'LKO_M_IND': 40, 'LKO_M_LEK': 40}, 
    'LKO_M_LEK': {'LKO_M_BHO': 40, 'LKO_M_BAD': 40}, 'LKO_M_BAD': {'LKO_M_LEK': 40, 'LKO_M_ITC': 40}, 'LKO_M_ITC': {'LKO_M_BAD': 40, 'LKO_M_LU': 40},
    'LKO_M_LU': {'LKO_M_ITC': 40, 'LKO_M_KDS': 40}, 'LKO_M_KDS': {'LKO_M_LU': 40, 'LKO_M_HAZ': 40}, 'LKO_M_HAZ': {'LKO_M_KDS': 40, 'LKO_M_SAC': 40}, 
    'LKO_M_SAC': {'LKO_M_HAZ': 40, 'LKO_M_HUS': 40}, 'LKO_M_HUS': {'LKO_M_SAC': 40, 'LKO_M_CHB': 40}, 'LKO_M_CHB': {'LKO_M_HUS': 40, 'LKO_M_DUR': 40, 'LKO_RAIL': 35}, 
    'LKO_M_DUR': {'LKO_M_CHB': 40, 'LKO_M_MAW': 40}, 'LKO_M_MAW': {'LKO_M_DUR': 40, 'LKO_M_ALM': 40}, 'LKO_M_ALM': {'LKO_M_MAW': 40, 'LKO_M_ALMBUS': 40}, 
    'LKO_M_ALMBUS': {'LKO_M_ALM': 40, 'LKO_M_SIN': 40, 'LKO_ALM_BUS': 35}, 'LKO_M_SIN': {'LKO_M_ALMBUS': 40, 'LKO_M_KRI': 40}, 'LKO_M_KRI': {'LKO_M_SIN': 40, 'LKO_M_TRA': 40},
    'LKO_M_TRA': {'LKO_M_KRI': 40, 'LKO_M_AMA': 40}, 'LKO_M_AMA': {'LKO_M_TRA': 40, 'LKO_M_CCS': 40}, 'LKO_M_CCS': {'LKO_M_AMA': 40}, 
    'CNB_M_IIT': {'CNB_M_KAL': 40}, 'CNB_M_KAL': {'CNB_M_IIT': 40, 'CNB_M_SPM': 40}, 'CNB_M_SPM': {'CNB_M_KAL': 40, 'CNB_M_CSJ': 40}, 
    'CNB_M_CSJ': {'CNB_M_SPM': 40, 'CNB_M_GUR': 40}, 'CNB_M_GUR': {'CNB_M_CSJ': 40, 'CNB_M_GEE': 40}, 'CNB_M_GEE': {'CNB_M_GUR': 40, 'CNB_M_RAW': 40},
    'CNB_M_RAW': {'CNB_M_GEE': 40, 'CNB_M_LLR': 40}, 'CNB_M_LLR': {'CNB_M_RAW': 40, 'CNB_M_MOT': 40}, 'CNB_M_MOT': {'CNB_M_LLR': 40, 'CNB_M_CHU': 40}, 
    'CNB_M_CHU': {'CNB_M_MOT': 40, 'CNB_M_NAV': 40, 'CNB_CHN_BUS': 35}, 'CNB_M_NAV': {'CNB_M_CHU': 40, 'CNB_M_BAD': 40}, 'CNB_M_BAD': {'CNB_M_NAV': 40, 'CNB_M_NAY': 40},
    'CNB_M_NAY': {'CNB_M_BAD': 40, 'CNB_M_CEN': 40}, 'CNB_M_CEN': {'CNB_M_NAY': 40, 'CNB_M_JHK': 40, 'CNB_RAIL': 35}, 
    'CNB_M_JHK': {'CNB_M_CEN': 40, 'CNB_M_TRA': 40, 'CNB_JHK_BUS': 35}, 'CNB_M_TRA': {'CNB_M_JHK': 40}
}

def dijkstra(graph, start, end):
    pq = [(0, start, [])]
    visited = set()
    while pq:
        cost, node, path = heapq.heappop(pq)
        if node in visited: continue
        path = path + [node]
        visited.add(node)
        if node == end: return cost, path
        if node in graph:
            for neighbor, weight in graph[node].items():
                if neighbor not in visited:
                    heapq.heappush(pq, (cost + weight, neighbor, path))
    return None, None

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/route", methods=["POST"])
def route():
    data = request.get_json()
    cost, route = dijkstra(graph, data["start"], data["end"])
    if route is None: return jsonify({"error": "No route found"}), 404
    return jsonify({"route": route, "cost": cost})

@app.route("/ai-summary", methods=["POST"])
def ai_summary():
    data = request.get_json()
    prompt = f"Give a energetic 1-sentence travel tip for a trip in UP passing through: {', '.join(data.get('route_names', []))}. No markdown."
    try:
        response = client.models.generate_content(model="gemini-1.5-flash", contents=prompt)
        return jsonify({"summary": response.text})
    except:
        return jsonify({"summary": "Safe travels across Uttar Pradesh!"})

@app.route("/ai-ask", methods=["POST"])
def ai_ask():
    data = request.get_json()
    user_q = data.get("question")
    context = data.get("context")
    prompt = f"The user is on this route: {context}. They asked: {user_q}. Provide a direct 2-sentence energetic answer for UP transit. No markdown."
    try:
        response = client.models.generate_content(model="gemini-1.5-flash", contents=prompt)
        return jsonify({"answer": response.text})
    except Exception as e:
        print(f"!!! AI ERROR: {e}") 
        return jsonify({"answer": "I'm here! Ask me about the best time to leave or the weather."})

# --- FIXED DEPLOYMENT BOTTOM ---
if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host='0.0.0.0', port=port)