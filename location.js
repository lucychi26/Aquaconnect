const API_BASE_URL = "https://aquaconnect-backend-cy49.onrender.com";


// Default location: Lekki, Lagos
const DEFAULT = [6.4474, 3.4720];
const $ = (id) => document.getElementById(id);
const gps = $("gpsBadge"), gpsText = $("gpsText"), pin = $("pin"), toast = $("toast");

// ---------- Map ----------
const map = L.map("map", { zoomControl: false, attributionControl: false }).setView(DEFAULT, 14);

const layers = [
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19 }),
  L.tileLayer("https://arcgisonline.com{z}/{y}/{x}", { maxZoom: 19 }),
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

$("addrForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const ok = [
    check($("house"), "Enter your house, flat or block number."),
    check($("street"), "Enter your street or estate name.")
  ].every(Boolean);

  if (!ok) {
    showToast("Please complete the required fields.", true);
    return;
  }

  const token = localStorage.getItem("token");
  if (!token) {
    showToast("Please log in first to save your address.", true);
    setTimeout(() => { window.location.href = "login.html"; }, 1200);
    return;
  }

  const c = map.getCenter();
  const activeChip = document.querySelector(".chip.active");
  const label = activeChip ? activeChip.dataset.label : "Home";
  const house = $("house").value.trim();
  const street = $("street").value.trim();
  const notes = $("notes").value.trim();

  const addressLine = `${house}, ${street}${notes ? " (" + notes + ")" : ""}`;
  const city = "Lagos";
  const state = "Lagos";

  const submitBtn = $("addrForm").querySelector('button[type="submit"], .primary, .save-btn');
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = "Saving Address...";
  }

  try {
    const res = await fetch(`${API_BASE_URL}/api/customers/addresses`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify({
        address_line: addressLine,
        city: city,
        state: state,
        latitude: +c.lat.toFixed(6),
        longitude: +c.lng.toFixed(6),
        is_default: true
      })
    });

    const data = await res.json();

    if (res.status === 401) {
      showToast("Session expired. Please log in again.", true);
      setTimeout(() => { window.location.href = "login.html"; }, 1200);
      return;
    }

    if (!res.ok) {
      showToast(data.message || "Could not save address.", true);
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Save Address";
      }
      return;
    }

    // Save address details so selectwater.html, review.html, and order checkout use them automatically
    const savedAddressObj = data.address || {};
    const formattedDisplay = `${addressLine}, ${city}`;
    localStorage.setItem("deliveryAddress", formattedDisplay);
    if (savedAddressObj.id) {
      localStorage.setItem("deliveryAddressId", savedAddressObj.id);
    }

    showToast(`${label} address saved!`);

    setTimeout(() => {
      window.location.href = "selectwater.html";
    }, 900);
  } catch (err) {
    console.error("Address save error:", err);
    showToast("Network error while saving address.", true);
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = "Save Address";
    }
  }
});

let tt;
function showToast(msg, err) {
  toast.textContent = msg;
  toast.classList.toggle("err", !!err);
  toast.classList.add("show");
  clearTimeout(tt);
  tt = setTimeout(() => toast.classList.remove("show"), 2400);
}
