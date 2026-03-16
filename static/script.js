let map;
let routingControl = null;

const stops = {
    "LKO_RAIL": { name: "Charbagh Station", coords: [26.8322, 80.9200] },
    "GTNR_RAIL": { name: "Gomti Nagar Station", coords: [26.8650, 81.0000] },
    "ASH_RAIL": { name: "Aishbagh Station", coords: [26.8380, 80.9060] },
    "LKO_ALM_BUS": { name: "Alambagh Bus Stand", coords: [26.7900, 80.8900] },
    "LKO_KSB_BUS": { name: "Kaiserbagh Bus Stand", coords: [26.8480, 80.9250] },
    "ON_RAIL": { name: "Unnao Junction", coords: [26.5490, 80.4850] },
    "MGW_RAIL": { name: "Magarwara Station", coords: [26.5160, 80.4350] },
    "ON_BUS": { name: "Unnao Bus Stand", coords: [26.5440, 80.4890] },
    "CNB_RAIL": { name: "Kanpur Central", coords: [26.4540, 80.3500] },
    "GOY_RAIL": { name: "Govindpuri Station", coords: [26.4420, 80.3150] },
    "CNB_JHK_BUS": { name: "Jhakarkati Bus Stand", coords: [26.4460, 80.3440] },
    "CNB_CHN_BUS": { name: "Chuniganj Bus Stand", coords: [26.4700, 80.3400] },
    "LKO_M_MUN": { name: "Munshipulia Metro", coords: [26.8840, 80.9930] },
    "LKO_M_IND": { name: "Indira Nagar Metro", coords: [26.8780, 80.9880] },
    "LKO_M_BHO": { name: "Bhootnath Market Metro", coords: [26.8730, 80.9820] },
    "LKO_M_LEK": { name: "Lekhraj Market Metro", coords: [26.8680, 80.9750] },
    "LKO_M_BAD": { name: "Badshahnagar Metro", coords: [26.8650, 80.9630] },
    "LKO_M_ITC": { name: "IT College Metro", coords: [26.8620, 80.9450] },
    "LKO_M_LU": { name: "Vishwavidyalaya Metro", coords: [26.8580, 80.9400] },
    "LKO_M_KDS": { name: "KD Singh Stadium Metro", coords: [26.8520, 80.9350] },
    "LKO_M_HAZ": { name: "Hazratganj Metro", coords: [26.8480, 80.9380] },
    "LKO_M_SAC": { name: "Sachivalaya Metro", coords: [26.8430, 80.9350] },
    "LKO_M_HUS": { name: "Hussainganj Metro", coords: [26.8390, 80.9310] },
    "LKO_M_CHB": { name: "Charbagh Metro", coords: [26.8330, 80.9205] },
    "LKO_M_DUR": { name: "Durgapuri Metro", coords: [26.8280, 80.9160] },
    "LKO_M_MAW": { name: "Mawaiya Metro", coords: [26.8220, 80.9100] },
    "LKO_M_ALM": { name: "Alambagh Metro", coords: [26.7950, 80.8950] },
    "LKO_M_ALMBUS": { name: "Alambagh Bus Station Metro", coords: [26.7905, 80.8905] },
    "LKO_M_SIN": { name: "Singar Nagar Metro", coords: [26.7820, 80.8850] },
    "LKO_M_KRI": { name: "Krishna Nagar Metro", coords: [26.7750, 80.8800] },
    "LKO_M_TRA": { name: "Transport Nagar Metro", coords: [26.7650, 80.8750] },
    "LKO_M_AMA": { name: "Amausi Metro", coords: [26.7550, 80.8700] },
    "LKO_M_CCS": { name: "CCS Airport Metro", coords: [26.7600, 80.8800] },
    "CNB_M_IIT": { name: "IIT Kanpur Metro", coords: [26.5120, 80.2350] },
    "CNB_M_KAL": { name: "Kalyanpur Metro", coords: [26.4950, 80.2500] },
    "CNB_M_SPM": { name: "SPM Hospital Metro", coords: [26.4850, 80.2600] },
    "CNB_M_CSJ": { name: "CSJM University Metro", coords: [26.4780, 80.2680] },
    "CNB_M_GUR": { name: "Gurudev Chauraha Metro", coords: [26.4700, 80.2780] },
    "CNB_M_GEE": { name: "Geeta Nagar Metro", coords: [26.4650, 80.2850] },
    "CNB_M_RAW": { name: "Rawatpur Metro", coords: [26.4600, 80.2950] },
    "CNB_M_LLR": { name: "LLR Hospital Metro", coords: [26.4550, 80.3050] },
    "CNB_M_MOT": { name: "Moti Jheel Metro", coords: [26.4500, 80.3150] },
    "CNB_M_CHU": { name: "Chunniganj Metro", coords: [26.4705, 80.3405] },
    "CNB_M_NAV": { name: "Naveen Market Metro", coords: [26.4650, 80.3450] },
    "CNB_M_BAD": { name: "Bada Chauraha Metro", coords: [26.4600, 80.3500] },
    "CNB_M_NAY": { name: "Nayaganj Metro", coords: [26.4560, 80.3530] },
    "CNB_M_CEN": { name: "Kanpur Central Metro", coords: [26.4530, 80.3510] },
    "CNB_M_JHK": { name: "Jhakarkati Metro", coords: [26.4465, 80.3445] },
    "CNB_M_TRA": { name: "Transport Nagar Metro", coords: [26.4400, 80.3350] }
};

function initMap() {
    map = L.map('map').setView([26.6500, 80.6500], 10);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '© OpenStreetMap'
    }).addTo(map);

    for (let key in stops) {
        L.marker(stops[key].coords).addTo(map).bindPopup(stops[key].name);
    }
}

window.onload = initMap;

function findRoute() {
    let start = document.getElementById("start").value;
    let end = document.getElementById("end").value;

    if (!start || !end || start === end) {
        alert("Please select a valid start and destination.");
        return;
    }

    document.getElementById("route").innerHTML = "Calculating route...";
    document.getElementById("fare").innerHTML = "";
    document.getElementById("time").innerHTML = "";
    
    const aiBox = document.getElementById("ai-box");
    const aiText = document.getElementById("ai-text");
    if (aiBox) aiBox.style.display = "none";

    fetch("/route", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ start: start, end: end })
    })
    .then(res => res.json())
    .then(data => {
        if (!data.route) {
            alert("No valid route found!");
            return;
        }

        let readableRoute = data.route.map(code => stops[code].name);
        document.getElementById("route").innerHTML = "Route: " + readableRoute.join(" ➔ ");
        document.getElementById("fare").innerHTML = "Total Est. Fare: ₹" + data.cost;

        let waypoints = data.route.map(code => L.latLng(stops[code].coords[0], stops[code].coords[1]));

        if (routingControl) { map.removeControl(routingControl); }

        routingControl = L.Routing.control({
            waypoints: waypoints,
            router: L.Routing.osrmv1({ serviceUrl: 'https://router.project-osrm.org/route/v1' }),
            lineOptions: { styles: [{color: '#ff7b00', weight: 5, opacity: 0.9}] },
            show: false,
            addWaypoints: false,
            createMarker: function() { return null; } 
        }).addTo(map);

        routingControl.on('routesfound', function(e) {
            let totalDistanceKm = e.routes[0].summary.totalDistance / 1000;
            let totalMinutes = (totalDistanceKm > 40) ? Math.round((totalDistanceKm / 32) * 60) + 15 : Math.round((totalDistanceKm / 25) * 60) + 5;
            
            let timeText = (totalMinutes >= 60) ? Math.floor(totalMinutes / 60) + " hr " + (totalMinutes % 60) + " min" : totalMinutes + " min";
            document.getElementById("time").innerHTML = "⏳ Est. Travel Time: " + timeText;

            if (aiBox && aiText) {
                aiBox.style.display = "block";
                aiText.innerHTML = "✨ Gemini is crafting travel tips...";

                fetch("/ai-summary", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ 
                        route_names: readableRoute, 
                        cost: data.cost, 
                        time: timeText 
                    })
                })
                .then(res => res.json())
                .then(aiData => {
                    aiText.innerHTML = aiData.summary;
                })
                .catch(err => {
                    aiText.innerHTML = "Safe travels! Enjoy your journey.";
                });
            }
        });

        document.getElementById("map").scrollIntoView({ behavior: 'smooth' });
    })
    .catch(err => {
        console.error("Error:", err);
    });
}

function askGemini() {
    const inputField = document.getElementById("user-question");
    const question = inputField.value;
    const aiText = document.getElementById("ai-text");
    const routeInfo = document.getElementById("route").innerText;

    if (!question.trim()) return;

    aiText.innerHTML = "✨ Gemini is thinking...";
    
    fetch("/ai-ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
            question: question,
            context: routeInfo
        })
    })
    .then(res => res.json())
    .then(data => {
        aiText.innerHTML = data.answer;
        inputField.value = ""; 
    })
    .catch(err => {
        console.error("Fetch error:", err);
        aiText.innerHTML = "Oops! Something went wrong. Try again.";
    });
}