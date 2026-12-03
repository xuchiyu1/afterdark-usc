const LOCAL_DATA_URL = "data/reports.json";
const LOCAL_MAP_BOUNDS = [
  [34.009, -118.302],
  [34.036, -118.266],
];

const FIELD = Object.freeze({
  name: "place_name",
  type: "untitled_question_2",
  food: "untitled_question_3",
  lighting: "untitled_question_6",
  comfort: "walk_comfort_1_very_uncomfortab",
  practical: "untitled_question_11",
  created: "CreationDate",
});

const map = L.map("map", {
  scrollWheelZoom: false,
  zoomControl: true,
  minZoom: 13,
  maxZoom: 18,
}).setView([34.0225, -118.284], 15);

L.imageOverlay("assets/usc-schematic.svg", LOCAL_MAP_BOUNDS, {
  attribution: "Local schematic map · not for navigation",
  interactive: false,
}).addTo(map);
map.setMaxBounds(LOCAL_MAP_BOUNDS);

const markerLayer = L.featureGroup().addTo(map);

const foodFilter = document.querySelector("#food-filter");
const typeFilter = document.querySelector("#type-filter");
const comfortFilter = document.querySelector("#comfort-filter");
const comfortValue = document.querySelector("#comfort-value");
const resetButton = document.querySelector("#reset-filters");
const statusMessage = document.querySelector("#status-message");
const updatedAt = document.querySelector("#updated-at");

let reports = [];

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function getAvailabilityClass(value) {
  if (value === "Yes") return "yes";
  if (value === "No") return "no";
  return "unsure";
}

function getVisibleReports() {
  const food = foodFilter.value;
  const type = typeFilter.value;
  const minimumComfort = Number(comfortFilter.value);

  return reports.filter((report) => {
    const attributes = report.properties ?? {};
    const comfort = Number(attributes[FIELD.comfort] ?? 0);
    return (
      (food === "all" || attributes[FIELD.food] === food) &&
      (type === "all" || attributes[FIELD.type] === type) &&
      comfort >= minimumComfort
    );
  });
}

function buildPopup(attributes) {
  const comfort = attributes[FIELD.comfort] ? `${attributes[FIELD.comfort]}/5` : "Not reported";
  return `
    <article class="popup">
      <h3>${escapeHtml(attributes[FIELD.name] || "Unnamed place")}</h3>
      <dl>
        <dt>Type</dt><dd>${escapeHtml(attributes[FIELD.type] || "Not reported")}</dd>
        <dt>Food after 10</dt><dd>${escapeHtml(attributes[FIELD.food] || "Not reported")}</dd>
        <dt>Entrance lighting</dt><dd>${escapeHtml(attributes[FIELD.lighting] || "Not reported")}</dd>
        <dt>Walk comfort</dt><dd>${escapeHtml(comfort)}</dd>
        <dt>Practical option</dt><dd>${escapeHtml(attributes[FIELD.practical] || "Not reported")}</dd>
      </dl>
    </article>
  `;
}

function markerIcon(foodAvailability) {
  const modifier = getAvailabilityClass(foodAvailability);
  const label = foodAvailability === "Yes" ? "Y" : foodAvailability === "No" ? "N" : "?";
  return L.divIcon({
    className: "",
    html: `<span class="report-marker report-marker--${modifier}" aria-hidden="true">${label}</span>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -16],
  });
}

function updateStats(visibleReports) {
  const available = visibleReports.filter(
    (report) => report.properties?.[FIELD.food] === "Yes",
  ).length;
  const comfortScores = visibleReports
    .map((report) => Number(report.properties?.[FIELD.comfort]))
    .filter((score) => Number.isFinite(score) && score > 0);
  const average = comfortScores.length
    ? (comfortScores.reduce((sum, score) => sum + score, 0) / comfortScores.length).toFixed(1)
    : "—";

  document.querySelector("#visible-count").textContent = visibleReports.length;
  document.querySelector("#available-count").textContent = available;
  document.querySelector("#average-comfort").textContent = average === "—" ? average : `${average}/5`;
}

function renderReports({ fitBounds = false } = {}) {
  markerLayer.clearLayers();
  const visibleReports = getVisibleReports();

  visibleReports.forEach((report) => {
    const [longitude, latitude] = report.geometry?.coordinates ?? [];
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return;

    const attributes = report.properties ?? {};
    L.marker([latitude, longitude], {
      icon: markerIcon(attributes[FIELD.food]),
      title: attributes[FIELD.name] || "Community report",
    })
      .bindPopup(buildPopup(attributes))
      .addTo(markerLayer);
  });

  updateStats(visibleReports);

  if (fitBounds && markerLayer.getLayers().length > 0) {
    map.fitBounds(markerLayer.getBounds().pad(0.18), { maxZoom: 16 });
  }
}

async function loadReports() {
  statusMessage.hidden = true;

  try {
    const response = await fetch(LOCAL_DATA_URL, { cache: "no-store" });
    if (!response.ok) throw new Error(`Local data request failed (${response.status})`);

    const data = await response.json();
    if (!Array.isArray(data.features)) throw new Error("reports.json is not a GeoJSON FeatureCollection");

    reports = data.features;
    renderReports({ fitBounds: true });

    const newestTimestamp = Math.max(
      ...reports
        .map((report) => Number(report.properties?.[FIELD.created]))
        .filter(Number.isFinite),
    );
    updatedAt.textContent = Number.isFinite(newestTimestamp)
      ? `Local snapshot · latest report: ${new Date(newestTimestamp).toLocaleDateString()}`
      : `Local snapshot · ${reports.length} community reports loaded`;

    if (reports.length === 0) {
      statusMessage.hidden = false;
      statusMessage.textContent =
        "The offline map is ready, but reports.json is empty. Export the six Survey123 records and convert them before the summit demo.";
    }
  } catch (error) {
    console.error(error);
    reports = [];
    renderReports();
    updatedAt.textContent = "Local reports could not be loaded";
    statusMessage.hidden = false;
    statusMessage.textContent =
      "The local reports.json file could not be read. Keep the data folder beside index.html and open the site through a local web server.";
  }
}

[foodFilter, typeFilter, comfortFilter].forEach((control) => {
  control.addEventListener("input", () => {
    comfortValue.textContent = comfortFilter.value;
    renderReports();
  });
});

resetButton.addEventListener("click", () => {
  foodFilter.value = "all";
  typeFilter.value = "all";
  comfortFilter.value = "1";
  comfortValue.textContent = "1";
  renderReports({ fitBounds: true });
});

loadReports();
