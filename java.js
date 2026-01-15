// HOME koordinatasi
const HOME = [41.311081, 69.240562];
let target = null;

// Heading va mission interval
let headingValue = 0;
let headingInterval = null;
let missionInterval = null;

// Leaflet xarita
const map = L.map("map").setView(HOME, 12);
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19
}).addTo(map);

// ===== DRON RASMLARI =====
const droneImages = [
  "Aircraft-Military-Drone-PNG-High-Quality-Image.png",
  "OIP (1).webp",
  "OIP.webp",
  "black-silver-airplane-flight_742252-28407.jpg",
  "black-helicopter-with-word-t-it_911060-118754.jpg",
  "imgbin-attack-aircraft-fighter-aircraft-air-force-airplane-military-aircraft-airplane-FA3NGkvnjrp9PYFDAwiW1z4k5.jpg"
];

// ===== DRON ICON =====
function droneIcon(num, state = "") {
  const imgUrl = droneImages[num-1]; // har dron uchun alohida rasm
  return L.divIcon({
    className: "",
    html: `
      <div class="drone-logo ${state}">
        <div class="radar-ring"></div>
        <div class="drone-image" style="background-image:url('${imgUrl}')"></div>
      </div>
    `,
    iconSize: [50,50],
    iconAnchor: [25,25]
  });
}

// ===== DRON BOSHLANGICHI =====
let currentDrone = 1;
let drone = L.marker(HOME, { icon: droneIcon(currentDrone) }).addTo(map);
let path = L.polyline([HOME], { color: "red" }).addTo(map);

// ===== DRON TANLASH =====
document.getElementById("droneSelect").addEventListener("change", e => {
  currentDrone = Number(e.target.value); // 1-6
  drone.setIcon(droneIcon(currentDrone));
});

// ===== HEADING =====
const headingInput = document.getElementById("heading");
const deg = document.getElementById("deg");

headingInput.addEventListener("input", e => {
  headingValue = Number(e.target.value);
  deg.innerText = headingValue;
});

// Headingni boshlash
function startHeading() {
  if (headingInterval) return;
  drone.setIcon(droneIcon(currentDrone, "mission"));
  headingInterval = setInterval(() => {
    const pos = drone.getLatLng();
    const rad = headingValue * Math.PI / 180;
    const step = 0.0015;
    const lat = pos.lat + Math.cos(rad)*step;
    const lng = pos.lng + Math.sin(rad)*step;
    drone.setLatLng([lat,lng]);
    path.addLatLng([lat,lng]);
  }, 300);
}

// Headingni to‘xtatish
function stopHeading() {
  clearInterval(headingInterval);
  headingInterval = null;
  drone.setIcon(droneIcon(currentDrone));
}

// ===== TARGET =====
function setTarget(lat,lng){
  target = [lat,lng];
  map.setView(target,15);
}

// ===== MISSION =====
function startMission(){
  if(!target){ notify("Avval lokatsiya tanlang"); return; }
  clearInterval(headingInterval);
  clearInterval(missionInterval);

  const mode = document.getElementById("modeSelect").value;
  if(mode==="attack" && currentDrone<5){ notify("Bu rejim faqat 5–6 dronlar uchun!"); return; }

  drone.setIcon(droneIcon(currentDrone, mode==="attack"?"attack":"mission"));

  missionInterval = setInterval(()=>{
    const pos = drone.getLatLng();
    const dx = target[0]-pos.lat;
    const dy = target[1]-pos.lng;
    const dist = Math.sqrt(dx*dx + dy*dy);
    if(dist<0.0008){
      clearInterval(missionInterval);
      drone.setIcon(droneIcon(currentDrone));
      notify("Missiya muvaffaqiyatli yakunlandi!");
      return;
    }
    const step = 0.001;
    drone.setLatLng([ pos.lat + (dx/dist)*step, pos.lng + (dy/dist)*step ]);
    path.addLatLng(drone.getLatLng());
  },300);
}

// ===== ORTGA QAYTISH =====
function returnHome(){
  clearInterval(headingInterval);
  clearInterval(missionInterval);
  drone.setLatLng(HOME);
  path.addLatLng(HOME);
  map.setView(HOME,12);
  drone.setIcon(droneIcon(currentDrone));
}

// ===== NOTIFICATION =====
function notify(text){
  const n = document.getElementById("notification");
  n.innerText = text;
  n.style.display = "block";
  setTimeout(()=>n.style.display="none",3000);
}

// PORTLASH FUNKSIYASI
function showExplosion(lat, lng){
  const boom = L.marker([lat, lng], {
    icon: L.divIcon({
      className: "explosion",
      html: `<div class="boom"></div>`,
      iconSize: [60, 60],
      iconAnchor: [30, 30]
    })
  }).addTo(map);

  // 1 soniyadan keyin olib tashlash
  setTimeout(() => map.removeLayer(boom), 1000);
}

// MISSION FUNKSIYASI
function startMission(){
  if(!target){ notify("Avval lokatsiya tanlang"); return; }
  clearInterval(headingInterval);
  clearInterval(missionInterval);

  const mode = document.getElementById("modeSelect").value;
  if(mode==="attack" && currentDrone<5){ notify("Bu rejim faqat 5–6 dronlar uchun!"); return; }

  drone.setIcon(droneIcon(currentDrone, mode==="attack"?"attack":"mission"));

  missionInterval = setInterval(()=>{
    const pos = drone.getLatLng();
    const dx = target[0]-pos.lat;
    const dy = target[1]-pos.lng;
    const dist = Math.sqrt(dx*dx + dy*dy);

    if(dist < 0.0008){
      clearInterval(missionInterval);
      drone.setIcon(droneIcon(currentDrone));

      // 5–6 dron attack rejimida portlash
      if(mode==="attack" && (currentDrone===5 || currentDrone===6)){
        showExplosion(target[0], target[1]);
      }

      notify("Missiya muvaffaqiyatli yakunlandi!");
      return;
    }

    const step = 0.001;
    drone.setLatLng([pos.lat + (dx/dist)*step, pos.lng + (dy/dist)*step]);
    path.addLatLng(drone.getLatLng());
  },300);
}
