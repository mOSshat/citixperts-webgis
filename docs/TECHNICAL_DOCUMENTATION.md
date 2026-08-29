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
| Local persistence | `localStorage` (sidebar collapse state only) |
| Version control | Git / GitHub |
| Hosting | GitHub Pages |

No build tools, package managers, or frameworks are required to run this project — it is entirely static HTML/CSS/JS, loaded via CDN links for Leaflet.

## 3. Project Structure

```
citixperts-webgis/
├── index.html          # Page structure: top bar, sidebar, map, floating controls
├── css/
│   └── style.css       # Styling, responsive rules, mobile bottom-sheet layout
├── js/
│   └── app.js           # All application logic
├── data/
│   └── pois.geojson     # 26 points of interest across Morocco
└── docs/
    ├── TECHNICAL_DOCUMENTATION.md
    └── USER_MANUAL.md
```

## 4. Architecture

The application is fully client-side — there is no backend or database:

1. **`index.html`** defines the DOM: a full-screen map container, a top bar (title + search), a sidebar (place list + filters — a docked panel on desktop, a swipeable bottom-sheet on mobile), and floating controls (zoom, satellite/street toggle, locate button).
2. **`app.js`** initializes the Leaflet map, fetches `pois.geojson` once, and wires up every interactive behavior from that single in-memory dataset.
3. **`style.css`** handles presentation, including a responsive breakpoint (769px) that switches the sidebar between a desktop side panel and a mobile bottom-sheet.

Data flows one direction: GeoJSON is fetched once on page load into `allFeatures`, and every feature (search, filtering, the sidebar list) reads from that same array rather than re-fetching or duplicating state.

## 5. Core Modules

### 5.1 Map Module
- Initializes a Leaflet map centered on Morocco (`[31.7917, -7.0926]`, zoom 6)
- Two tile layers, toggled via a custom button: OpenStreetMap (default) and Esri satellite imagery
- Custom zoom control: default Leaflet +/- glyphs are replaced with SVG icons, and the locate + satellite-toggle buttons are moved into Leaflet's own bottom-right control container so all three stay aligned and evenly spaced without manual pixel positioning
- Live coordinate readout, throttled to once per animation frame via `requestAnimationFrame` (mousemove fires far more often than the screen repaints, so this avoids redundant layout work)
- Map attribution repositioned to bottom-left to stay clear of the control cluster

### 5.2 POI Module
- POIs live in `data/pois.geojson`, a standard `FeatureCollection` with `properties: { name, category, description }` per feature
- Rendered using `L.divIcon` markers rather than `L.circleMarker`. This is a deliberate choice: `circleMarker` is a vector layer that Leaflet CSS-scales during zoom animations, which caused markers to balloon to many times their size mid-`flyTo` before snapping back. `divIcon` markers are repositioned, never scaled, avoiding that artifact.
- Marker color is looked up per category from a `categoryColors` object
- Each marker binds a popup with name, category, and description

### 5.3 Search Module
Two sources run in parallel from a single input:

1. **Local POI search** — fuzzy-matches against `allFeatures` using a custom Levenshtein-distance scoring function (`fuzzyScore`). Exact substring matches score best; otherwise each word in a POI's name is compared for edit distance, tolerating roughly one typo per three characters typed. Runs synchronously on every keystroke — no network involved.
2. **Global geocoding search** — queries the free Nominatim API for any place name worldwide. Debounced 400ms after the last keystroke, and any previous in-flight request is explicitly cancelled via `AbortController` when a new one fires, so an abandoned search doesn't finish downloading a response that's about to be discarded.

Clicking any result calls `focusFeature()`, which flies the map to that location and opens its popup only once the flight animation lands (queued via `map.once('moveend', ...)`), so the popup never appears dangling mid-flight. Nominatim results additionally use the place's actual bounding box (`flyToBounds`) so a city search frames like a city and a single landmark frames like a landmark, instead of one fixed zoom level for both.

On mobile, where the sidebar is a bottom-sheet that covers part of the map, `focusFeature()` also shifts the target point north so the selected POI lands in the visible strip above the sheet rather than underneath it (`coveredMapHeight()` calculates how many pixels are currently obscured).

### 5.4 Filter Module
- Categories are derived dynamically from the loaded GeoJSON (no hardcoded list)
- Rendered as toggleable chip buttons inside a collapsible "Filters" section of the sidebar
- `activeCategories` (a `Set`) tracks which categories are visible; toggling a chip calls `applyFilters()`, which adds/removes each POI's Leaflet layer and re-renders the sidebar list to match
- "Clear all" resets every category back to active

### 5.5 Geolocation Module
- Uses the browser's native `navigator.geolocation.getCurrentPosition()`
- On success, drops a custom pulsing `divIcon` marker at the user's coordinates and centers the map there at zoom 13
- Handles permission-denied and timeout errors with a user-facing alert rather than failing silently

### 5.6 Sidebar Module
- Lists every POI matching the active filters, with a live "N places found" count
- Desktop: a docked side panel, collapsed/expanded via a toggle button, with the preference persisted in `localStorage` so it's remembered on return visits
- Mobile: a swipeable bottom-sheet, always starting open regardless of the stored desktop preference; a "Places" pill reopens it once dismissed
- Clicking any row calls `focusFeature()`, the same fly-and-pop-up path used by search

### 5.7 Satellite / Street Toggle
- Preview thumbnails for both view modes are real Esri imagery of Morocco, not generic icons
- Both are lazy-loaded: the image URLs are only assigned via JavaScript on the button's first hover, keyboard focus, or touch — a visitor who never opens this toggle never downloads either preview image
- A `satellite-on` class controls which thumbnail is visible and swaps the tile layer itself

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

Current dataset: 26 features across 5 categories — `Landmark` (11), `Nature` (9), `Religious` (2), `Museum` (2), `Market` (2).

## 7. Performance Notes

- **Coordinate readout** is frame-throttled rather than updated on every raw `mousemove` event
- **Markers use `divIcon`**, not `circleMarker`, specifically to avoid Leaflet's zoom-animation scaling artifact described in §5.2
- **Search requests are cancellable**: superseded Nominatim requests are aborted via `AbortController` rather than left to complete and be discarded
- **Satellite/street thumbnails are lazy-loaded** on first user interaction with that button, not fetched on page load
- **`<link rel="preconnect">`** hints in `<head>` open early connections to the tile servers, Nominatim, and unpkg (Leaflet's CDN), reducing latency on the first real request to each
- Marker clustering is intentionally not implemented; at ~26 POIs it isn't yet needed, and would be worth revisiting if the dataset grows substantially

## 8. Known Limitations

- No backend/database — all data is static and edited by hand in the GeoJSON file
- Nominatim is rate-limited and intended for light usage; not suitable for high-traffic production use
- No persistent storage beyond the sidebar's collapsed/expanded preference — no saved searches or favorites
- The ToR's "search by category" requirement is satisfied via the Filter module's category chips rather than a category field within the Search module itself; functionally equivalent, but worth noting as a deliberate implementation choice

## 9. Development Workflow

This project was developed using a **Vibe Coding** methodology: AI tools (Claude) were used to accelerate development, with each generated change reviewed, tested locally (via VS Code's Live Server extension), and understood before being committed. Version control followed a standard Git workflow — feature-by-feature commits pushed to the `main` branch on GitHub, deployed automatically via GitHub Pages.
