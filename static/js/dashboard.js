// ===============================
// Dashboard Logic
// ===============================

const data = JSON.parse(localStorage.getItem("result"));

if (!data) {
    window.location.href = "/analyze";
}


// ===============================
// Stats
// ===============================

document.getElementById("total").innerText = data.total_records;

document.getElementById("types").innerText =
    Object.keys(data.detected_attacks).length;


// ===============================
// Threat Level
// ===============================

let benign = data.percentages["BENIGN"] || 0;
let attackPercent = 100 - benign;

let threat = "Low";

if (attackPercent > 20) threat = "Medium";
if (attackPercent > 50) threat = "High";

document.getElementById("threat").innerText = threat;


// ===============================
// Table
// ===============================

const tbody = document.querySelector("#resultTable tbody");

for (let key in data.detected_attacks) {

    const row = tbody.insertRow();

    let status = key === "BENIGN" ? "Safe" : "Threat";

    row.insertCell(0).innerText = key;

    row.insertCell(1).innerText = data.detected_attacks[key];

    row.insertCell(2).innerText =
        data.percentages[key] + "%";

    const statusCell = row.insertCell(3);

    statusCell.innerHTML =
        status === "Safe"
            ? `<span class="status safe">Safe</span>`
            : `<span class="status danger">Threat</span>`;
}



// ===============================
// Chart
// ===============================

const labels = Object.keys(data.detected_attacks);
const values = Object.values(data.detected_attacks);

new Chart(document.getElementById("pieChart"), {

    type: "doughnut",

    data: {

        labels: labels,

        datasets: [{
            data: values,

            backgroundColor: [
                "#0ea5e9",
                "#f97316",
                "#ef4444",
                "#22c55e",
                "#a855f7"
            ]
        }]
    },

    options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: "bottom"
            }
        }
    }

});



// ===============================
// AI Summary
// ===============================

document.getElementById("ai-status").innerText =
    threat === "Low" ? "Low Risk Network" : "Attention Required";

document.getElementById("ai-benign").innerText =
    benign.toFixed(2);

document.getElementById("ai-attack").innerText =
    attackPercent.toFixed(2);

document.getElementById("ai-threat").innerText =
    threat;


// Recommendation Logic
let recommend = "";

if (threat === "Low") {
    recommend =
        "Maintain firewall policies and continue monitoring.";
}
else if (threat === "Medium") {
    recommend =
        "Investigate suspicious activity and apply security patches.";
}
else {
    recommend =
        "Immediate action required. Block malicious sources and audit systems.";
}

document.getElementById("ai-recommend").innerText = recommend;
