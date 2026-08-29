// Initialize the map, centered on Morocco
// zoomControl is disabled here so we can re-add it in a position
// that doesn't overlap the search bar (top-left)
const map = L.map('map', { zoomControl: false }).setView([31.7917, -7.0926], 6);

// Add zoom controls to the bottom-right, well clear of the top search bar
L.control.zoom({ position: 'bottomright' }).addTo(map);

// Swap the default +/- text glyphs for softer, rounded SVG icons,
// and move the locate button into the same Leaflet control container
// as the zoom buttons so they stay perfectly aligned and evenly spaced
// (instead of positioning both separately with guessed pixel values)
setTimeout(() => {
  const zoomInBtn = document.querySelector('.leaflet-control-zoom-in');
  const zoomOutBtn = document.querySelector('.leaflet-control-zoom-out');

  if (zoomInBtn) {
    zoomInBtn.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="M8 2.5V13.5M2.5 8H13.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
      </svg>`;
  }

  if (zoomOutBtn) {
    zoomOutBtn.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="M2.5 8H13.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
      </svg>`;
  }

  // Leaflet already manages a bottom-right container for its own controls.
  // Moving our locate button and map-type toggle into it means all
  // controls share the same right edge and consistent spacing.
  const bottomRightContainer = document.querySelector('.leaflet-bottom.leaflet-right');
  const locateBtn = document.getElementById('locate-btn');
  const mapTypeBtn = document.getElementById('map-type-btn');

  if (bottomRightContainer && locateBtn) {
    bottomRightContainer.appendChild(locateBtn);
  }
  if (bottomRightContainer && mapTypeBtn) {
    bottomRightContainer.appendChild(mapTypeBtn);
  }
}, 0);

// Move the attribution text to bottom-left so it doesn't sit
// under the zoom/locate buttons in the bottom-right corner
map.attributionControl.setPosition('bottomleft');

// Add OpenStreetMap tile layer (standard street view)
const streetLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '&copy; OpenStreetMap contributors',
  maxZoom: 19,
});

// Satellite imagery layer, provided free by Esri (no API key required)
const satelliteLayer = L.tileLayer(
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
  {
    attribution: 'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics',
    maxZoom: 19,
  }
);

// Street view is the default
streetLayer.addTo(map);
let isSatelliteView = false;

// Show live coordinates as the mouse moves over the map.
// mousemove fires far more often than the screen refreshes, so the latest
// position is stashed and written out once per frame instead of once per
// event — same readout, a fraction of the layout work.
const coordsDisplay = document.getElementById('coords');
let pendingLatLng = null;
let coordsFrame = null;

map.on('mousemove', (e) => {
  pendingLatLng = e.latlng;
  if (coordsFrame !== null) return;

  coordsFrame = requestAnimationFrame(() => {
    coordsFrame = null;
    const lat = pendingLatLng.lat.toFixed(5);
    const lng = pendingLatLng.lng.toFixed(5);
    coordsDisplay.textContent = `Lat: ${lat}, Lng: ${lng}`;
  });
});

// Keep a reference to all POI layers so we can search through them later
let poiLayer;
let allFeatures = [];

// Color assigned to each POI category (used for markers and, later, filters)
const categoryColors = {
  Landmark: '#d9534f',
  Nature: '#2e8b57',
  Religious: '#8e5fd9',
  Museum: '#e6a817',
  Market: '#3b82c4',
};

// Load POIs from GeoJSON and add them to the map
fetch('data/pois.geojson')
  .then((response) => response.json())
  .then((data) => {
    allFeatures = data.features;

    poiLayer = L.geoJSON(data, {
      // divIcon markers rather than circleMarkers. Vector layers live on a
      // renderer that Leaflet CSS-scales during a zoom animation, so a long
      // flyTo blew the circles up to several hundred times their size before
      // snapping back on arrival. Markers get repositioned, never scaled.
      pointToLayer: (feature, latlng) => {
        const color = categoryColors[feature.properties.category] || '#777';

        return L.marker(latlng, {
          title: feature.properties.name,
          icon: L.divIcon({
            className: 'poi-marker-wrap',
            html: `<span class="poi-marker" style="background:${color}"></span>`,
            iconSize: [16, 16],
            iconAnchor: [8, 8],
          }),
        });
      },
      onEachFeature: (feature, layer) => {
        const { name, category, description } = feature.properties;
        layer.bindPopup(`
          <strong>${name}</strong><br>
          <em>${category}</em><br>
          ${description}
        `);
        feature._layer = layer;
      },
    }).addTo(map);

    buildFilterPanel();
    buildSidebar();
  })
  .catch((error) => {
    console.error('Error loading POI data:', error);
  });

// ---- Filtering ----

// Which categories are currently visible. Starts with everything checked.
let activeCategories = new Set();

function buildFilterPanel() {
  const categories = [...new Set(allFeatures.map((f) => f.properties.category))].sort();
  activeCategories = new Set(categories);

  const filterChips = document.getElementById('filter-chips');
  filterChips.innerHTML = '';

  categories.forEach((category) => {
    const chip = document.createElement('div');
    chip.className = 'filter-chip active';
    chip.style.color = categoryColors[category] || '#777';

    const dot = document.createElement('span');
    dot.className = 'filter-chip-dot';
    dot.style.background = categoryColors[category] || '#777';

    const label = document.createElement('span');
    label.textContent = category;
    label.style.color = '#222';

    chip.appendChild(dot);
    chip.appendChild(label);

    chip.addEventListener('click', () => {
      const isActive = chip.classList.toggle('active');

      if (isActive) {
        activeCategories.add(category);
      } else {
        activeCategories.delete(category);
      }
      applyFilters();
    });

    filterChips.appendChild(chip);
  });
}

// Collapsible filter section: tapping the "Filters" label + chevron
// toggles the chip list, keeping "Clear all" as its own click target.
const sidebarFilters = document.getElementById('sidebar-filters');
const filterToggle = document.getElementById('filter-toggle');

filterToggle.addEventListener('click', () => {
  sidebarFilters.classList.toggle('collapsed');
});

document.getElementById('filter-clear-btn').addEventListener('click', () => {
  const categories = [...new Set(allFeatures.map((f) => f.properties.category))];
  activeCategories = new Set(categories);

  document.querySelectorAll('.filter-chip').forEach((chip) => {
    chip.classList.add('active');
  });

  applyFilters();
});

function applyFilters() {
  allFeatures.forEach((feature) => {
    const layer = feature._layer;
    if (!layer) return;

    const shouldShow = activeCategories.has(feature.properties.category);

    if (shouldShow) {
      if (!map.hasLayer(layer)) poiLayer.addLayer(layer);
    } else {
      if (map.hasLayer(layer)) poiLayer.removeLayer(layer);
    }
  });

  // Keep the sidebar list in sync with whatever categories are active
  renderSidebarList();
}

// ---- Focusing a single POI ----

// Close enough to read the streets around a landmark, rather than the
// country-scale view you'd get from the default zoom.
const POI_FOCUS_ZOOM = 15;

// Only one popup should be waiting on a flight at a time. Clicking a
// second place mid-flight otherwise pops the first one open on the way past.
let pendingPopup = null;

// On mobile the sidebar is a bottom sheet covering the lower ~two thirds of
// the map, so a POI centred normally lands underneath it. Returns how many
// pixels of the map are hidden, or 0 when nothing is in the way.
function coveredMapHeight() {
  if (isDesktop() || sidebar.classList.contains('collapsed')) return 0;
  return sidebar.getBoundingClientRect().height;
}

// Queue a popup to open once the current flight lands, replacing whatever
// was already waiting. Opening it up front would leave it dangling
// off-screen for the whole animation.
function popupOnArrival(open) {
  if (pendingPopup) map.off('moveend', pendingPopup);
  pendingPopup = () => {
    pendingPopup = null;
    open();
  };
  map.once('moveend', pendingPopup);
}

// Fly to a place and open its popup once we've actually arrived.
function focusFeature(feature, zoom = POI_FOCUS_ZOOM) {
  const [lng, lat] = feature.geometry.coordinates;
  let target = L.latLng(lat, lng);

  // Shift the centre south so the POI itself sits in the visible strip
  const covered = coveredMapHeight();
  if (covered > 0) {
    target = map.unproject(map.project(target, zoom).add([0, covered / 2]), zoom);
  }

  popupOnArrival(() => feature._layer.openPopup());
  map.flyTo(target, zoom, { duration: 1.1 });
}

// ---- Sidebar: full list of places ----

const sidebar = document.getElementById('sidebar');
const sidebarList = document.getElementById('sidebar-list');
const sidebarCount = document.getElementById('sidebar-count');
const sidebarOpenBtn = document.getElementById('sidebar-open-btn');

function buildSidebar() {
  renderSidebarList();
}

function renderSidebarList() {
  // Only show places that match the currently active filters,
  // so the sidebar always reflects what's actually visible on the map
  const visibleFeatures = allFeatures.filter((f) =>
    activeCategories.has(f.properties.category)
  );

  sidebarCount.textContent = `${visibleFeatures.length} place${visibleFeatures.length === 1 ? '' : 's'} found`;
  sidebarList.innerHTML = '';

  visibleFeatures.forEach((feature) => {
    const item = document.createElement('div');
    item.className = 'sidebar-item';

    const dot = document.createElement('span');
    dot.className = 'sidebar-item-dot';
    dot.style.background = categoryColors[feature.properties.category] || '#777';

    const text = document.createElement('div');
    text.className = 'sidebar-item-text';
    text.innerHTML = `
      <div class="sidebar-item-name">${feature.properties.name}</div>
      <div class="sidebar-item-category">${feature.properties.category}</div>
    `;

    item.appendChild(dot);
    item.appendChild(text);

    item.addEventListener('click', () => {
      focusFeature(feature);

      // Highlight the selected item
      document.querySelectorAll('.sidebar-item.active').forEach((el) =>
        el.classList.remove('active')
      );
      item.classList.add('active');
    });

    sidebarList.appendChild(item);
  });
}

// ---- Sidebar collapse/expand: docked panel on desktop, bottom-sheet on mobile ----

const sidebarToggleBtn = document.getElementById('sidebar-toggle-btn');

const SIDEBAR_STORAGE_KEY = 'citixperts-sidebar-collapsed';
const isDesktop = () => window.matchMedia('(min-width: 769px)').matches;

function setSidebarCollapsed(collapsed) {
  sidebar.classList.toggle('collapsed', collapsed);
  document.body.classList.toggle('sidebar-collapsed', collapsed);

  sidebarToggleBtn.setAttribute(
    'data-tooltip',
    collapsed ? 'Expand sidebar' : 'Collapse sidebar'
  );

  // The mobile reopen pill only makes sense when the sheet has
  // been swiped away; on desktop the toggle itself is always visible.
  if (!isDesktop()) {
    sidebarOpenBtn.classList.toggle('visible', collapsed);
  } else {
    sidebarOpenBtn.classList.remove('visible');
  }

  localStorage.setItem(SIDEBAR_STORAGE_KEY, collapsed ? '1' : '0');
}

function toggleSidebar() {
  setSidebarCollapsed(!sidebar.classList.contains('collapsed'));
}

// Restore the user's last preference (desktop panel state only —
// mobile always starts with the sheet open)
const storedCollapsed = localStorage.getItem(SIDEBAR_STORAGE_KEY) === '1';
setSidebarCollapsed(isDesktop() ? storedCollapsed : false);

sidebarToggleBtn.addEventListener('click', toggleSidebar);
sidebarOpenBtn.addEventListener('click', () => setSidebarCollapsed(false));

// ---- Satellite / street view toggle ----

const mapTypeToggleBtn = document.getElementById('map-type-btn');
const mapTypeLabel = document.getElementById('map-type-label');

// Both preview thumbnails are only fetched the first time someone actually
// pays attention to this button (hover, keyboard focus, or touch) — a
// visitor who never opens satellite view never downloads either image.
let thumbsLoaded = false;
function loadMapTypeThumbnails() {
  if (thumbsLoaded) return;
  thumbsLoaded = true;

  const satUrl = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=-12,29,-2,37&bboxSR=4326&imageSR=3857&size=256,256&format=jpg&f=image';
  const streetUrl = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/export?bbox=-12,29,-2,37&bboxSR=4326&imageSR=3857&size=256,256&format=jpg&f=image';

  document.getElementById('thumb-satellite').style.backgroundImage = `url("${satUrl}")`;
  document.getElementById('thumb-street').style.backgroundImage = `url("${streetUrl}")`;
}

mapTypeToggleBtn.addEventListener('mouseenter', loadMapTypeThumbnails, { once: true });
mapTypeToggleBtn.addEventListener('focus', loadMapTypeThumbnails, { once: true });
mapTypeToggleBtn.addEventListener('touchstart', loadMapTypeThumbnails, { once: true, passive: true });

mapTypeToggleBtn.addEventListener('click', () => {
  loadMapTypeThumbnails(); // safety net in case click fires without a prior hover/focus (e.g. some assistive tech)
  isSatelliteView = !isSatelliteView;

  if (isSatelliteView) {
    map.removeLayer(streetLayer);
    map.addLayer(satelliteLayer);
  } else {
    map.removeLayer(satelliteLayer);
    map.addLayer(streetLayer);
  }

  // CSS swaps which inline thumbnail is visible off this one class
  mapTypeToggleBtn.classList.toggle('satellite-on', isSatelliteView);

  mapTypeLabel.textContent = isSatelliteView ? 'Map' : 'Satellite';
  mapTypeToggleBtn.title = isSatelliteView
    ? 'Switch to street view'
    : 'Switch to satellite view';
});

// ---- Geolocation ----

const locateBtn = document.getElementById('locate-btn');
let userLocationMarker = null;

locateBtn.addEventListener('click', () => {
  if (!navigator.geolocation) {
    alert('Geolocation is not supported by your browser.');
    return;
  }

  locateBtn.classList.add('locating');

  navigator.geolocation.getCurrentPosition(
    (position) => {
      locateBtn.classList.remove('locating');

      const { latitude, longitude } = position.coords;

      // Remove any previous "you are here" marker before adding a new one
      if (userLocationMarker) {
        map.removeLayer(userLocationMarker);
      }

      // Custom marker: a pulsing halo with a solid dot in the center
      const userIcon = L.divIcon({
        className: '',
        html: `
          <div style="position: relative; width: 18px; height: 18px;">
            <div class="user-location-pulse"></div>
            <div class="user-location-dot"></div>
          </div>`,
        iconSize: [18, 18],
        iconAnchor: [9, 9],
      });

      userLocationMarker = L.marker([latitude, longitude], { icon: userIcon })
        .addTo(map)
        .bindPopup('You are here')
        .openPopup();

      map.setView([latitude, longitude], 13);
    },
    (error) => {
      locateBtn.classList.remove('locating');

      let message = 'Unable to retrieve your location.';
      if (error.code === error.PERMISSION_DENIED) {
        message = 'Location access was denied. Please enable it in your browser settings.';
      }
      alert(message);
    },
    { enableHighAccuracy: true, timeout: 10000 }
  );
});

// ---- Fuzzy search helpers ----

// Levenshtein distance: counts how many single-character edits
// (insert/delete/replace) it takes to turn one string into another.
// Lower distance = more similar. Used to catch typos.
function levenshteinDistance(a, b) {
  const matrix = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 0; j <= b.length; j++) matrix[0][j] = j;

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      if (a[i - 1] === b[j - 1]) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = 1 + Math.min(
          matrix[i - 1][j],     // deletion
          matrix[i][j - 1],     // insertion
          matrix[i - 1][j - 1]  // substitution
        );
      }
    }
  }
  return matrix[a.length][b.length];
}

// Score how well a query matches a target string.
// Returns a number where LOWER is a better match, or null if it's not a match at all.
function fuzzyScore(query, target) {
  const q = query.toLowerCase().trim();
  const t = target.toLowerCase();

  if (q.length === 0) return null;

  // Best case: exact substring match (handles partial typing normally)
  if (t.includes(q)) return 0;

  // Otherwise, check each word in the target and see if the query is
  // "close enough" to it (catches typos, e.g. "marakesh" -> "Marrakech")
  const words = t.split(/\s+/);
  let bestDistance = Infinity;

  for (const word of words) {
    const dist = levenshteinDistance(q, word.slice(0, q.length + 2));
    if (dist < bestDistance) bestDistance = dist;
  }

  // Allow roughly 1 typo per 3 characters typed
  const threshold = Math.max(1, Math.floor(q.length / 3));

  return bestDistance <= threshold ? bestDistance + 1 : null;
}

// ---- Search functionality ----
// Searches two sources at once:
// 1. Your local POIs (fast, fuzzy/typo-tolerant match)
// 2. OpenStreetMap's Nominatim geocoder (finds ANY place in the world)

const searchInput = document.getElementById('search-input');
const searchResults = document.getElementById('search-results');

let searchDebounceTimer = null;
let currentSearchToken = 0; // used to ignore stale/late API responses
let currentSearchController = null; // cancels the in-flight request itself, not just its result

searchInput.addEventListener('input', () => {
  const query = searchInput.value.trim();

  clearTimeout(searchDebounceTimer);

  if (query.length === 0) {
    searchResults.style.display = 'none';
    searchResults.innerHTML = '';
    return;
  }

  // Show local POI matches immediately (no need to wait on the network)
  renderLocalMatches(query);

  // Debounce the network geocoding call so we don't hit the API on every keystroke
  searchDebounceTimer = setTimeout(() => {
    searchAnyLocation(query);
  }, 400);
});

function renderLocalMatches(query) {
  const scored = allFeatures
    .map((feature) => ({
      feature,
      score: fuzzyScore(query, feature.properties.name),
    }))
    .filter((entry) => entry.score !== null)
    .sort((a, b) => a.score - b.score);

  searchResults.innerHTML = '';

  scored.forEach(({ feature }) => {
    const item = document.createElement('div');
    item.className = 'search-result-item';
    item.innerHTML = `${feature.properties.name} <span class="result-tag">POI</span>`;

    item.addEventListener('click', () => {
      focusFeature(feature);
      closeSearchResults(feature.properties.name);
    });

    searchResults.appendChild(item);
  });

  searchResults.style.display = searchResults.children.length > 0 ? 'block' : 'none';
}

function searchAnyLocation(query) {
  const token = ++currentSearchToken;

  // Cancel whatever the previous keystroke kicked off — no point letting
  // it finish downloading a response we're just going to throw away
  if (currentSearchController) currentSearchController.abort();
  currentSearchController = new AbortController();

  // Nominatim: OpenStreetMap's free geocoding service, finds any named place
  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5`;

  fetch(url, {
    headers: { 'Accept-Language': 'en' },
    signal: currentSearchController.signal,
  })
    .then((response) => response.json())
    .then((results) => {
      // If the user kept typing after this request was sent, ignore the result
      if (token !== currentSearchToken) return;

      results.forEach((place) => {
        const item = document.createElement('div');
        item.className = 'search-result-item';
        item.innerHTML = `${place.display_name} <span class="result-tag result-tag-place">Place</span>`;

        item.addEventListener('click', () => {
          const lat = parseFloat(place.lat);
          const lng = parseFloat(place.lon);

          popupOnArrival(() => {
            L.popup()
              .setLatLng([lat, lng])
              .setContent(`<strong>${place.display_name}</strong>`)
              .openOn(map);
          });

          // Nominatim hands back a bounding box, so a city can frame as a
          // city and a single building as a building, rather than forcing
          // one fixed zoom onto both
          const bounds = place.boundingbox;
          if (bounds && bounds.length === 4) {
            map.flyToBounds(
              [
                [parseFloat(bounds[0]), parseFloat(bounds[2])],
                [parseFloat(bounds[1]), parseFloat(bounds[3])],
              ],
              {
                maxZoom: POI_FOCUS_ZOOM,
                duration: 1.1,
                paddingBottomRight: [0, coveredMapHeight()],
              }
            );
          } else {
            map.flyTo([lat, lng], POI_FOCUS_ZOOM, { duration: 1.1 });
          }

          closeSearchResults(place.display_name);
        });

        searchResults.appendChild(item);
      });

      searchResults.style.display = searchResults.children.length > 0 ? 'block' : 'none';
    })
    .catch((error) => {
      // AbortError just means a newer keystroke cancelled this request —
      // that's expected behavior, not a real failure
      if (error.name === 'AbortError') return;
      console.error('Geocoding error:', error);
    });
}

function closeSearchResults(selectedName) {
  searchResults.style.display = 'none';
  searchInput.value = selectedName;
}

// Hide results dropdown when clicking elsewhere on the page
document.addEventListener('click', (e) => {
  if (!e.target.closest('#search-container')) {
    searchResults.style.display = 'none';
  }
});