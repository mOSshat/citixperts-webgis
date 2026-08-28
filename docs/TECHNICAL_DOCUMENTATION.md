# Technical Documentation — CitiXperts Web GIS

## 1. Overview

CitiXperts Web GIS is an interactive web-based geographic information system built as part of a software development internship. It displays points of interest (POIs) across Morocco on an interactive map, with search, filtering, geolocation, and satellite imagery support.

**Live application:** https://mosshat.github.io/citixperts-webgis/
**Repository:** https://github.com/mOSshat/citixperts-webgis

## 2. Technology Stack

| Layer | Technology |
|---|---|
| Markup | HTML5 |
| Styling | CSS3 (custom, no framework) |
| Logic | JavaScript (ES6, vanilla — no build step) |
| Mapping engine | [Leaflet.js](https://leafletjs.com) v1.9.4 |
| Base map tiles | OpenStreetMap |
| Satellite tiles | Esri World Imagery |
| Geocoding (global search) | OpenStreetMap Nominatim API |
| Data format | GeoJSON |
| Version control | Git / GitHub |
| Hosting | GitHub Pages |

No build tools, package managers, or frameworks are required to run this project — it is entirely static HTML/CSS/JS, loaded via CDN links for Leaflet.

## 3. Project Structure

```
citixperts-webgis/
├── index.html          # Page structure: top bar, sidebar, map container, controls
├── css/
│   └── style.css       # All styling, including responsive rules and theme variables
├── js/
│   └── app.js           # All application logic
├── data/
│   └── pois.geojson     # Points of interest dataset
└── docs/
    ├── TECHNICAL_DOCUMENTATION.md
    └── USER_MANUAL.md
```

## 4. Architecture

The application follows a simple client-side architecture with no backend:

1. **`index.html`** defines the DOM structure: a full-screen map container, a top bar (title + search), a collapsible sidebar (place list + filters), and floating controls (zoom, satellite toggle, locate button).
2. **`app.js`** initializes the Leaflet map, fetches `pois.geojson`, and wires up all interactive behavior.
3. **`style.css`** handles all visual presentation, including a CSS custom-property system for consistent theming and a responsive breakpoint for mobile screens.

Data flows one direction: GeoJSON is fetched once on page load into an in-memory array (`allFeatures`), and all features (search, filtering, sidebar list) read from that same array rather than re-fetching.

## 5. Core Modules

### 5.1 Map Module
- Initializes a Leaflet map centered on Morocco (`[31.7917, -7.0926]`, zoom 6)
- Two tile layers: OpenStreetMap (default) and Esri satellite imagery, toggled via a custom button
- Custom-styled zoom control (SVG icons instead of default text glyphs)
- Live coordinate readout that updates on `mousemove`

### 5.2 POI Module
- POIs are stored in `data/pois.geojson`, a standard `FeatureCollection`
- Each feature has `properties: { name, category, description }` and a `Point` geometry
- Loaded via `fetch()` and rendered with `L.geoJSON()`, using `L.circleMarker` for custom styling
- Marker color is determined by category via a `categoryColors` lookup object
- Each marker binds a popup showing name, category, and description

### 5.3 Search Module
Two search sources run in parallel:
1. **Local POI search** — fuzzy-matches against `allFeatures` using a custom Levenshtein-distance-based scoring function (`fuzzyScore`), tolerant of typos and partial input. Runs instantly on keystroke.
2. **Global geocoding search** — queries the free OpenStreetMap Nominatim API for any place name worldwide. Debounced (400ms) to avoid excessive API calls.

Results from both sources appear in a single dropdown, tagged "POI" or "Place" respectively. Clicking a result flies the map to that location.

### 5.4 Filter Module
- Categories are derived dynamically from the loaded GeoJSON data (no hardcoded list)
- Rendered as toggleable chip buttons inside the sidebar
- `activeCategories` (a `Set`) tracks which categories are currently visible
- Toggling a chip calls `applyFilters()`, which adds/removes each POI's Leaflet layer from the map and re-renders the sidebar list to match

### 5.5 Geolocation Module
- Uses the browser's native `navigator.geolocation.getCurrentPosition()` API
- On success, drops a custom pulsing marker (`L.divIcon`) at the user's coordinates and centers the map there
- Handles permission-denied and timeout errors with a user-facing alert

### 5.6 Sidebar Module
- Lists all POIs matching the active filters
- Each row shows a category-colored dot, name, and category label
- Clicking a row flies the map to that POI and opens its popup
- Collapsible via a close button; a "Places" pill reopens it

## 6. Data Schema

`data/pois.geojson` follows the standard GeoJSON `FeatureCollection` schema:

```json
{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "properties": {
        "name": "string",
        "category": "string",
        "description": "string"
      },
      "geometry": {
        "type": "Point",
        "coordinates": [longitude, latitude]
      }
    }
  ]
}
```

Current categories: `Landmark`, `Nature`, `Religious`, `Museum`, `Market`.

## 7. Known Limitations

- No backend/database — all data is static and edited by hand in the GeoJSON file
- Nominatim (global search) is rate-limited and intended for light usage; not suitable for high-traffic production use
- No persistent storage (favorites, saved searches) — out of scope for this internship
- Marker clustering is not implemented; not currently needed at this dataset size (~26 POIs), but would be worth adding if the dataset grows significantly

## 8. Development Workflow

This project was developed using a **Vibe Coding** methodology: AI tools (Claude) were used to accelerate development, with each generated change reviewed, tested locally (via VS Code Live Server), and understood before being committed. Version control followed a standard Git workflow — feature-by-feature commits pushed to the `main` branch on GitHub, deployed automatically via GitHub Pages.
