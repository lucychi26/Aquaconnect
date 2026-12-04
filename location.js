// Default location: Lekki, Lagos
const DEFAULT = [6.4474, 3.4720];
const $ = (id) => document.getElementById(id);
const gps = $("gpsBadge"), gpsText = $("gpsText"), pin = $("pin"), toast = $("toast");

// ---------- Map ----------
const map = L.map("map", { zoomControl: false, attributionControl: false }).setView(DEFAULT, 14);

const layers = [
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19 }),
  L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", { maxZoom: 19 }),
];
let layerIdx = 0;
layers[0].addTo(map);
L.control.attribution({ prefix: false, position: "bottomleft" })
  .addAttribution("© OpenStreetMap · Esri").addTo(map);

$("layersBtn").addEventListener("click", () => {
  map.removeLayer(layers[layerIdx]);
  layerIdx = (layerIdx + 1) % layers.length;
  layers[layerIdx].addTo(map);
  showToast(layerIdx ? "Satellite view" : "Map view");
});

// The pin stays fixed in the middle; the map moves underneath it.
map.on("movestart", () => pin.classList.add("lift"));
map.on("moveend", () => {
  pin.classList.remove("lift");
  setStatus("ok", "Delivery pin set");
});

function setStatus(state, text) {
  gps.className = "gps " + (state === "ok" ? "" : state);
  gpsText.textContent = text;
}

// ---------- GPS ----------
function locate() {
  if (!navigator.geolocation) { setStatus("error", "GPS not supported"); return; }
  setStatus("searching", "Locating you…");
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      map.flyTo([pos.coords.latitude, pos.coords.longitude], 17, { duration: 1 });
      setTimeout(() => setStatus("ok", "GPS Accurately Locked"), 1100);
    },
    () => setStatus("error", "GPS unavailable – drag the map"),
    { enableHighAccuracy: true, timeout: 10000 }
  );
}
$("recenter").addEventListener("click", locate);
locate();

// ---------- Label chips ----------
const chips = [...document.querySelectorAll(".chip")];
chips.forEach((c) =>
  c.addEventListener("click", () => {
    chips.forEach((x) => { x.classList.toggle("active", x === c); x.setAttribute("aria-checked", x === c); });
    c.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  })
);

// ---------- Form ----------
function check(input, msg) {
  const field = input.closest(".field");
  const bad = input.value.trim().length < 2;
  field.classList.toggle("invalid", bad);
  field.querySelector(".error").textContent = bad ? msg : "";
  return !bad;
}
$("house").addEventListener("blur", () => check($("house"), "Enter your house, flat or block number."));
$("street").addEventListener("blur", () => check($("street"), "Enter your street or estate name."));
["house", "street"].forEach((id) =>
  $(id).addEventListener("input", () => {
    if ($(id).closest(".field").classList.contains("invalid")) check($(id), "This field is required.");
  })
);

$("addrForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const ok = [check($("house"), "Enter your house, flat or block number."),
              check($("street"), "Enter your street or estate name.")].every(Boolean);
  if (!ok) { showToast("Please complete the required fields.", true); return; }

  const c = map.getCenter();
  const address = {
    id: Date.now(),
    label: document.querySelector(".chip.active").dataset.label,
    house: $("house").value.trim(),
    street: $("street").value.trim(),
    notes: $("notes").value.trim(),
    lat: +c.lat.toFixed(6),
    lng: +c.lng.toFixed(6),
  };
  try {
    const list = JSON.parse(localStorage.getItem("aqua_addresses") || "[]");
    list.push(address);
    localStorage.setItem("aqua_addresses", JSON.stringify(list));
  } catch (_) { /* storage unavailable; demo continues */ }
  console.log("Saved address", address); // send to your API here
  showToast(`${address.label} address saved`);
  e.target.reset();
});

let tt;
function showToast(msg, err) {
  toast.textContent = msg;
  toast.classList.toggle("err", !!err);
  toast.classList.add("show");
  clearTimeout(tt);
  tt = setTimeout(() => toast.classList.remove("show"), 2400);
}
