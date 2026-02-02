// frontend/app.js
const BACKEND = "http://127.0.0.1:5000";

document.addEventListener("DOMContentLoaded", ()=> {
  document.getElementById("backendUrl").innerText = BACKEND;
  loadPatients();
  loadAlerts();

  document.getElementById("patientForm").addEventListener("submit", async (e)=>{
    e.preventDefault();
    const bed_key = document.getElementById("bed_key").value.trim();
    const name = document.getElementById("name").value.trim();
    const doctor = document.getElementById("doctor").value.trim();
    const nurse = document.getElementById("nurse").value.trim();
    const family = document.getElementById("family").value.trim();
    if(!bed_key || !name) { alert("bed_key and name required"); return; }
    const res = await fetch(BACKEND + "/patients", {method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({bed_key,name,doctor,nurse,family})});
    const j = await res.json();
    if(j.error) { alert(j.error); }
    else { loadPatients(); }
  });

  document.getElementById("refreshAlerts").addEventListener("click", loadAlerts);
});

async function loadPatients() {
  const res = await fetch(BACKEND + "/patients");
  const data = await res.json();
  const ul = document.getElementById("patientsList");
  ul.innerHTML = "";
  data.forEach(p=>{
    const li = document.createElement("li");
    li.className = "list-group-item d-flex justify-content-between align-items-center";
    li.innerHTML = `<div>
      <b>${p.bed_key}</b> - ${p.name}<br/><small>Dr:${p.doctor || '-'} Nurse:${p.nurse || '-'} Family:${p.family || '-'}</small>
    </div>
    <div>
      <button class="btn btn-sm btn-danger" onclick="removePatient('${p.bed_key}')">Remove</button>
    </div>`;
    ul.appendChild(li);
  });
}

async function removePatient(bed_key) {
  if(!confirm("Remove patient "+bed_key+"?")) return;
  const res = await fetch(BACKEND + "/patients/" + encodeURIComponent(bed_key), {method:"DELETE"});
  const j = await res.json();
  if(j.error) alert(j.error); else loadPatients();
}

async function loadAlerts() {
  const res = await fetch(BACKEND + "/alerts/last24");
  const data = await res.json();
  const tbody = document.querySelector("#alertsTable tbody");
  tbody.innerHTML = "";
  data.forEach(a=>{
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${new Date(a.timestamp).toLocaleString()}</td><td>${a.bed_key}</td><td>${a.patient_name || '-'}</td><td>${a.gesture}</td><td>${a.contact || '-'}</td>`;
    tbody.appendChild(tr);
  });
}
